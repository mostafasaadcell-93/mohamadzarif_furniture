// Gallery Mohamad Al Zarif admin API (Vercel serverless function at /api/admin).
// Every save is one commit to the GitHub repo, and Vercel redeploys the site from it.
//
// Passwords are never stored in plain text. The owner's password is kept only as a
// scrypt hash in admin/auth.json in the repo; .vercelignore keeps that file off the website.
//
// Vercel environment variables:
//   ADMIN_PASSWORD  one-time setup code. It only works while no password has been created;
//                   the first login with it must create the real password.
//   GITHUB_TOKEN    fine-grained token with "Contents: read and write" on this repo only
//   GITHUB_REPO     optional, default mostafasaadcell-93/mohamadzarif_furniture
//   GITHUB_BRANCH   optional, default main
//   COMMIT_NAME / COMMIT_EMAIL  optional, who admin saves are signed as in the repo history
//
// Forgot the password? Delete admin/auth.json in the repo: the setup code works again.
const crypto = require("crypto");

const API = process.env.GITHUB_API || "https://api.github.com";
const REPO = process.env.GITHUB_REPO || "mostafasaadcell-93/mohamadzarif_furniture";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const CATALOG = "assets/js/data.js";
const AUTH = "admin/auth.json";
const AUTHOR = {
  name: process.env.COMMIT_NAME || "mostafasaadcell-93",
  email: process.env.COMMIT_EMAIL || "329645241+mostafasaadcell-93@users.noreply.github.com"
};
const IMG_NAME = /^[a-z0-9][a-z0-9-]*\.(webp|jpg)$/;
const IMG_PATH = /^assets\/products\/[A-Za-z0-9][A-Za-z0-9._-]*$/;
// videos uploaded from the admin: assets/media/v-<name>.mp4 with a poster v-<name>.jpg ("v-" keeps them apart from the site's own videos)
const MEDIA_NAME = /^v-[a-z0-9][a-z0-9-]{0,60}\.(mp4|jpg)$/;
const MEDIA_PATH = /^assets\/media\/v-[a-z0-9][a-z0-9-]{0,60}\.(mp4|jpg)$/;
const PART_MAX = 3500000;                 // base64 characters per request (Vercel's body limit is 4.5 MB)
const VIDEO_MAX = 60 * 1024 * 1024;       // whole video, bytes
const SESSION_HOURS = 12;
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }

/* ---------------- GitHub ---------------- */
async function gh(path, opts = {}) {
  const r = await fetch(`${API}/repos/${REPO}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "alzarif-admin",
      ...(opts.body ? { "Content-Type": "application/json" } : {})
    }
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch (_) { data = text; }
  if (!r.ok) {
    const e = new HttpError(r.status === 401 || r.status === 403 ? 502 : r.status, `GitHub: ${(data && data.message) || r.statusText}`);
    e.github = r.status;
    throw e;
  }
  return data;
}
async function head() {
  const ref = await gh(`/git/ref/heads/${BRANCH}`);
  const commit = await gh(`/git/commits/${ref.object.sha}`);
  return { head: ref.object.sha, tree: commit.tree.sha };
}
async function readFile(path, ref) {
  let f;
  try { f = await gh(`/contents/${path}?ref=${ref}`); }
  catch (e) { if (e.github === 404) return null; throw e; }
  let b64 = f.encoding === "base64" ? f.content : "";
  if (!b64) b64 = (await gh(`/git/blobs/${f.sha}`)).content;   // files over 1 MB
  return { sha: f.sha, text: Buffer.from(b64, "base64").toString("utf8") };
}
// one commit with any number of changed (text or blob sha) and deleted files
async function commitFiles(h, files, dels, message) {
  const entries = [];
  for (const f of files) {
    const sha = f.sha || (await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: f.text, encoding: "utf-8" }) })).sha;
    entries.push({ path: f.path, mode: "100644", type: "blob", sha });
  }
  const del = dels.map(p => ({ path: p, mode: "100644", type: "blob", sha: null }));
  let tree;
  try { tree = await gh(`/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: h.tree, tree: entries.concat(del) }) }); }
  catch (e) { if (!del.length) throw e; tree = await gh(`/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: h.tree, tree: entries }) }); }
  const commit = await gh(`/git/commits`, { method: "POST", body: JSON.stringify({ message: ("Admin: " + message).slice(0, 200), tree: tree.sha, parents: [h.head], author: { ...AUTHOR, date: new Date().toISOString() } }) });
  try { await gh(`/git/refs/heads/${BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) }); }
  catch (e) { throw new HttpError(409, "The site was updated at the same moment. Reload the admin page and try again."); }
  return { commit: commit.sha, shas: Object.fromEntries(entries.map(e => [e.path, e.sha])) };
}

/* ---------------- passwords and sessions ---------------- */
const eq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const sha = s => crypto.createHash("sha256").update(s).digest();
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, SCRYPT.keylen, SCRYPT).toString("hex");
  return { alg: "scrypt", N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, salt, hash, updated: new Date().toISOString() };
}
function checkPassword(pw, rec) {
  if (!rec || rec.alg !== "scrypt" || typeof pw !== "string" || !pw) return false;
  const got = crypto.scryptSync(pw, rec.salt, Buffer.from(rec.hash, "hex").length, { N: rec.N, r: rec.r, p: rec.p });
  return crypto.timingSafeEqual(got, Buffer.from(rec.hash, "hex"));
}
const setupOk = pw => !!process.env.ADMIN_PASSWORD && eq(sha(String(pw || "")), sha(process.env.ADMIN_PASSWORD));
// a session pass is signed with a key tied to the current password hash, so changing the password logs out every device
function sessionKey(rec) { return sha(`${process.env.GITHUB_TOKEN}|${rec ? rec.salt + rec.hash : "setup|" + process.env.ADMIN_PASSWORD}`); }
function makeToken(rec) {
  const exp = Date.now() + SESSION_HOURS * 3600e3, kind = rec ? "a" : "s";
  const sig = crypto.createHmac("sha256", sessionKey(rec)).update(`${kind}.${exp}`).digest("hex");
  return `${kind}.${exp}.${sig}`;
}
function tokenOk(tok, rec) {
  const [kind, exp, sig] = String(tok || "").split(".");
  if (!sig || +exp < Date.now() || kind !== (rec ? "a" : "s")) return false;
  return eq(sig, crypto.createHmac("sha256", sessionKey(rec)).update(`${kind}.${exp}`).digest("hex"));
}
async function readAuth(ref) {
  const f = await readFile(AUTH, ref);
  if (!f) return null;
  try { return JSON.parse(f.text); } catch (_) { return null; }
}
function newPasswordOk(pw) {
  if (typeof pw !== "string" || pw.length < 8) throw new HttpError(400, "Use at least 8 characters.");
  if (pw.length > 200) throw new HttpError(400, "That password is too long.");
  if (setupOk(pw)) throw new HttpError(400, "Choose a password different from the setup code.");
}
const slow = () => new Promise(r => setTimeout(r, 800));   // slows down guessing

/* ---------------- catalog ---------------- */
function parseCatalog(js) { return JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1)); }
const ID = /^[a-z0-9][a-z0-9-]*$/;
const txt = (v, max) => typeof v === "string" && v.length <= max;
function checkData(d) {
  if (!d || !Array.isArray(d.cats) || !Array.isArray(d.products) || !Array.isArray(d.offers)) throw new HttpError(400, "Data is missing categories, products or offers");
  const cats = new Set(d.cats.map(c => c.id));
  const ids = new Set();
  for (const p of d.products) {
    if (!p || typeof p.id !== "string" || !ID.test(p.id)) throw new HttpError(400, "A product has an invalid id");
    if (ids.has(p.id)) throw new HttpError(400, `Two products share the id ${p.id}`);
    ids.add(p.id);
    if (!txt(p.ar, 160) || !txt(p.en, 160) || !(p.ar.trim() || p.en.trim())) throw new HttpError(400, `Product ${p.id} needs a name`);
    if (!cats.has(p.cat)) throw new HttpError(400, `Product ${p.en || p.ar} has an unknown category`);
    if (!Array.isArray(p.imgs) || !p.imgs.length) throw new HttpError(400, `Product ${p.en || p.ar} needs at least one photo`);
    if (p.vid !== undefined && !(typeof p.vid === "string" && ID.test(p.vid))) throw new HttpError(400, `Product ${p.en || p.ar} has an invalid video`);
  }
  const oids = new Set();
  for (const o of d.offers) {
    if (!o || typeof o.id !== "string" || !ID.test(o.id) || oids.has(o.id)) throw new HttpError(400, "An offer has an invalid id");
    oids.add(o.id);
    if (!txt(o.ar, 160) || !txt(o.en, 160) || !(o.ar.trim() || o.en.trim())) throw new HttpError(400, "Every offer needs a title");
    if (o.pid && !ids.has(o.pid)) throw new HttpError(400, `Offer ${o.en || o.ar} points to a product that no longer exists`);
    if (o.vid !== undefined && !(typeof o.vid === "string" && ID.test(o.vid))) throw new HttpError(400, `Offer ${o.en || o.ar} has an invalid video`);
  }
  if (d.social !== undefined) {
    const s = d.social;
    if (!s || typeof s !== "object" || Array.isArray(s)) throw new HttpError(400, "Invalid social links");
    for (const k of Object.keys(s)) {
      if (k !== "tiktok") throw new HttpError(400, "Unknown social link");
      if (s[k] && !/^https:\/\/((www|vm|vt)\.)?tiktok\.com\/[^\s"'<>]{1,200}$/.test(s[k])) throw new HttpError(400, "The TikTok link must look like https://www.tiktok.com/@yourname");
    }
  }
}

/* ---------------- http ---------------- */
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}
function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") throw new HttpError(405, "Use POST");
    if (!process.env.GITHUB_TOKEN || !process.env.ADMIN_PASSWORD) throw new HttpError(500, "The admin is not set up yet: add ADMIN_PASSWORD and GITHUB_TOKEN in Vercel");
    const body = await readBody(req);
    const action = body.action;
    const h = await head();
    const auth = await readAuth(h.head);          // null until the owner creates a password

    if (action === "login") {
      if (auth) {
        if (!checkPassword(body.password, auth)) { await slow(); throw new HttpError(401, "Wrong password"); }
        return send(res, 200, { ok: true, token: makeToken(auth) });
      }
      if (!setupOk(body.password)) { await slow(); throw new HttpError(401, "Wrong password"); }
      return send(res, 200, { ok: true, setup: true, token: makeToken(null) });
    }

    if (action === "setPassword") {
      // creating the first password needs the setup code; changing it needs the current password
      if (auth ? !checkPassword(body.current, auth) : !setupOk(body.current)) { await slow(); throw new HttpError(401, auth ? "Your current password is wrong" : "Wrong setup code"); }
      newPasswordOk(body.next);
      const rec = hashPassword(body.next);
      await commitFiles(h, [{ path: AUTH, text: JSON.stringify(rec, null, 1) + "\n" }], [], auth ? "Change admin password" : "Create admin password");
      return send(res, 200, { ok: true, token: makeToken(rec) });
    }

    // everything else needs a valid session and a created password
    if (!auth) throw new HttpError(403, "Create your password first.", { setup: true });
    if (!tokenOk(body.token, auth)) throw new HttpError(401, "Your session ended. Please log in again.");

    if (action === "load") {
      const f = await readFile(CATALOG, h.head);
      return send(res, 200, { ok: true, version: f.sha, data: parseCatalog(f.text) });
    }

    if (action === "upload") {
      // one image per request keeps each request well under Vercel's body limit
      const name = String(body.name || "");
      if (!IMG_NAME.test(name)) throw new HttpError(400, "Invalid image name");
      const b64 = String(body.b64 || "");
      if (!b64 || b64.length > 3500000) throw new HttpError(400, "Image is empty or too large");
      const blob = await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: b64, encoding: "base64" }) });
      return send(res, 200, { ok: true, path: "assets/products/" + name, sha: blob.sha });
    }

    if (action === "videoPart") {
      // a video arrives in pieces: each piece becomes a git blob, and "videoJoin" glues them into one file
      const b64 = String(body.b64 || "");
      if (!b64 || b64.length > PART_MAX) throw new HttpError(400, "Video piece is empty or too large");
      const blob = await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: b64, encoding: "base64" }) });
      return send(res, 200, { ok: true, sha: blob.sha });
    }

    if (action === "videoJoin") {
      const name = String(body.name || ""), parts = Array.isArray(body.parts) ? body.parts : [];
      if (!MEDIA_NAME.test(name) || !name.endsWith(".mp4")) throw new HttpError(400, "Invalid video name");
      if (!parts.length || parts.length > 40 || parts.some(x => !/^[0-9a-f]{40}$/.test(x))) throw new HttpError(400, "Invalid video pieces");
      let sha = parts[0];
      if (parts.length > 1) {
        const bufs = []; let total = 0;
        for (const x of parts) {
          const b = Buffer.from((await gh(`/git/blobs/${x}`)).content, "base64");
          total += b.length; if (total > VIDEO_MAX) throw new HttpError(400, "The video is too large");
          bufs.push(b);
        }
        sha = (await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: Buffer.concat(bufs).toString("base64"), encoding: "base64" }) })).sha;
      }
      return send(res, 200, { ok: true, path: "assets/media/" + name, sha });
    }

    if (action === "uploadMedia") {
      // the video's poster picture
      const name = String(body.name || "");
      if (!MEDIA_NAME.test(name) || !name.endsWith(".jpg")) throw new HttpError(400, "Invalid poster name");
      const b64 = String(body.b64 || "");
      if (!b64 || b64.length > PART_MAX) throw new HttpError(400, "Poster is empty or too large");
      const blob = await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: b64, encoding: "base64" }) });
      return send(res, 200, { ok: true, path: "assets/media/" + name, sha: blob.sha });
    }

    if (action === "save") {
      const data = body.data;
      checkData(data);
      const cur = await readFile(CATALOG, h.head);
      if (body.version !== cur.sha) throw new HttpError(409, "The catalog was changed from another device. Reload the admin page and try again.");
      const images = (body.images || []).filter(i => i && (IMG_PATH.test(i.path) || MEDIA_PATH.test(i.path)) && /^[0-9a-f]{40}$/.test(i.sha));
      const remove = (body.remove || []).filter(p => typeof p === "string" && (IMG_PATH.test(p) || MEDIA_PATH.test(p)));   // MEDIA_PATH only matches admin uploads (v-…), never the site's own videos
      const head = "/* Gallery Mohamad Al Zarif: categories, products and weekly offers.\n   Edited by the admin page (/admin): every save rewrites this file. */\n";
      const files = [{ path: CATALOG, text: head + "window.MZ_DATA=" + JSON.stringify(data) + ";\n" }, ...images.map(i => ({ path: i.path, sha: i.sha }))];
      const out = await commitFiles(h, files, remove, String(body.message || "Update products"));
      return send(res, 200, { ok: true, version: out.shas[CATALOG], commit: out.commit });
    }

    throw new HttpError(400, "Unknown action");
  } catch (e) {
    send(res, e.status || 500, { ok: false, error: e.message || "Something went wrong", ...(e.extra || {}) });
  }
};
