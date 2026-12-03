# Gallery Mohamad Al Zarif — website

Static storefront (no build step), Arabic-first with an English toggle, black & gold.
Pages: `#home`, `#shop`, `#shop-<category>`, `#p-<product>`, `#offers` (weekly offers), `#visit`.
Customers build an order list and send it on WhatsApp (70 081 511).

## Admin (products + weekly offers)
Open **/admin** on the live site (e.g. https://mohamadzarif-furniture.vercel.app/admin/).

- **Products:** add, edit, delete, photos (resized in the browser), Arabic + English names, category, code, optional price
  (empty = "Ask for the price"), colours per photo, "Most wanted" / "New in" flags, hide as draft.
- **Weekly offers:** Arabic + English title and details, offer price + old price, own photo or a linked product, pause, reorder.
  With no active offers the site shows "ما في عروض هالأسبوع بعد".

Each save is a commit to this repo (`Admin: …`), and Vercel redeploys in about a minute.

### One-time setup in Vercel (Project → Settings → Environment Variables), then redeploy
| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | a **one-time setup code**. The first login with it asks the owner to create his real password |
| `GITHUB_TOKEN` | GitHub fine-grained token: *Only select repositories* → `mohamadzarif_furniture`, permission **Contents: Read and write** |

Optional: `GITHUB_REPO` (default `mostafasaadcell-93/mohamadzarif_furniture`), `GITHUB_BRANCH` (default `main`), `COMMIT_NAME` / `COMMIT_EMAIL`.

- The password is stored only as a scrypt hash in `admin/auth.json` (kept off the website by `.vercelignore`).
- **Forgot it?** Delete `admin/auth.json` in the repo: the setup code works again.

**From now on the admin owns `assets/js/data.js`.** Pull before editing the site code locally, or admin changes will be lost.

## Files
- `assets/js/data.js` — categories, products, weekly offers (`window.MZ_DATA`), edited by the admin
- `assets/products/` — product and offer photos (`name.webp` + `name-s.webp`)
- `admin/index.html` — admin page · `api/admin.js` — the Vercel function behind it

**Demo content:** product photos and names are placeholders. Replace them with the gallery's own products from the admin.
