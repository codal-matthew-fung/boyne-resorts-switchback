# Legacy integration POC

**Branch `poc/legacy-integration` only. Not for `main`.**

This POC shows that the existing brochure site and the new Account + Ecomm front end can share one
domain and feel like one site to the customer. It matches the "Future State" on the Boyne Site
FigJam board: one `site.com`, fed by Auth0 (Boyne), Sanity and the ecommerce platform.

## What it proves

| Question from Boyne                                      | What the POC shows                                                                                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| How does routing work on one domain?                     | A reverse proxy (Front Door in production) sends `/shop/*` and `/account/*` to the new app and everything else to the brochure site.     |
| Will the header and footer match?                        | The new app reads the same Sanity `navigation`, `footer` and `siteSettings` documents, so content editors change one menu for both apps. |
| Will customers have to sign in twice?                    | No. One Auth0 session, read by both apps through the same `/api/auth/session` endpoint on the shared domain.                             |
| What happens to links in Sanity that point at Aspenware? | They become relative `/shop/...` links. The POC rewrites them on the fly to preview that content change, without editing Sanity.         |
| What about old `shop.` and `account.` links?             | Permanent redirects (301) to `/shop/...` and `/account/...`, with Aspenware product paths mapped to the matching product.                |

A visual walkthrough of the flow (routing diagram, demo steps and seams) is in
[`docs/poc-flow.html`](docs/poc-flow.html). Open it in a browser alongside the demo.

## Run it

1. Start the brochure site from its own repo on `http://localhost:3000` (Gatlinburg, `RESORT=ga`).
2. In this repo: `nvm use && npm install`, then `npm run poc`.
3. Open `http://localhost:8080`. Always use this address: it is the shared domain. Opening the new
   app's own port (3100) redirects here, because brochure links only work through the proxy.

`npm run poc` builds the Gatlinburg theme, starts the new app on port 3100 and the proxy on port 8080.
`npm run poc:test` runs the proxy's unit tests.

The "Served by" ribbon is hidden by default. Turn it on with Shift+R or `?ribbon=1`.

### Hand-off toggle

The edge routing follows the proposal's per-environment hand-off toggle, set when the POC starts:

- `npm run poc` (or `HANDOFF=new`): the hand-off is on. Brochure links go to `/shop/...`, and
  `/shop` and `/account` are served by the new app.
- `HANDOFF=aspenware npm run poc`: the hand-off is off, which is today's behaviour and the
  rollback state. Brochure links stay on Aspenware, `/shop/...` redirects to the matching
  Aspenware page, and `/account` redirects to the brochure site's `/myaccount`.

The ribbon shows which state is active. Details are in `poc-proxy/README.md`.

## Demo script (about 5 minutes)

1. **Brochure home** (`/`). "This is today's site, unchanged, served by the existing app."
2. **Tickets** (`/tickets`). Point at a "Buy" link: it now goes to `/shop/...` on the same domain.
3. **Click SkyLift + Ripley's Combo.** You land on the new product page. Same header, menus and footer, same address bar domain.
4. **Add to cart**, then open the cart. The header cart count updates. Checkout is stubbed: "Checkout happens here in R1 (Axess)".
5. **Sign in** from the header. The sign-in screen stands in for Auth0 Universal Login. You return to the cart, signed in.
6. **My Account** (`/account`). Name from the Auth0 session; orders and passes are sample data.
7. **Click a brochure menu link** (for example "Plan Your Visit" > Parking). You are back on the brochure site and still signed in.
8. **Turn on the ribbon (Shift+R)** and repeat a couple of clicks. "Two systems the whole time; the customer never sees the seam."
9. **Old links.** Open `http://shop.localhost:8080/l/skylift-tickets/p/family-bundle`. It redirects to `/shop/family-bundle`.
10. **Flip the hand-off off.** Restart with `HANDOFF=aspenware npm run poc`. Buy links go to Aspenware again and My Account opens `/myaccount`. "Rolling back is one switch per environment, with no code or content change."

Say up front: moving between the two apps is a full page load. Inside each app, navigation is instant.

## How this maps to production

| POC                                                   | Production                                                                                                        |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `poc-proxy/` on port 8080                             | Azure Front Door (or App Gateway) routing rules on the resort domain                                              |
| Link rewriting in the proxy                           | A one-time content change in Sanity: Aspenware URLs become relative `/shop/...` paths                             |
| Auth.js stand-in in the proxy                         | The brochure site's real Auth.js + Auth0 (Boyne tenant). Each app may become its own Auth0 client with SSO later. |
| `poc_cart` cookie, fixture products                   | The Axess-backed cart and catalogue through the Boyne API                                                         |
| Cross-app navigation rule (see `poc-proxy/README.md`) | The same rule at the edge, or plain `<a>` links for every cross-app link                                          |
| `assetPrefix: "/switchback-assets"`                   | Same, so the two apps' `/_next` files never collide                                                               |
| `shop.localhost` / `account.localhost` redirects      | One redirect rule per retired hostname                                                                            |
| `HANDOFF` at proxy start-up                           | The per-environment hand-off toggle: one edge routing rule per environment, flipped to roll out or roll back      |

## Not covered

- Analytics and consent continuity (GTM and Osano on both apps, one visitor session).
- Search across both apps.
- Sitemaps and canonical URLs for the new pages.
- The move from Aspenware's Auth0 tenant to Boyne's.
- A live cart count in the brochure header (left out on purpose; the brochure repo is untouched).

## What is fake

All prices, products, orders and passes are sample data and are labelled as such. No Axess, Boyne API or Auth0 calls are made.
