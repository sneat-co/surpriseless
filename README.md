# surpriseless

**Surpriseless** — prevent financial surprises. A living timeline of a family's
future financial commitments plus a forward balance projection, so money stops
being a surprise. The forward-looking, financial-intelligence layer of the
[Sneat](https://github.com/sneat-co) ecosystem and the counterpart to
[ReQuoter](https://github.com/sneat-co/requoter).

Product vision and the SpecScore Idea live in
[`backstage`](https://github.com/sneat-co/backstage):
`docs/idea-sources/surpriseless-product-vision.md` and
`spec/ideas/surpriseless.md`.

## `landings/` — the marketing site (surpriseless.com)

A static **Astro** landing site, deployed to **Cloudflare** (Workers static
assets) at the `surpriseless.com` root. This follows the Sneat
**site-hosting-pattern**: a fast, crawlable Astro landing owns the root (`/`),
and the signed-in Angular app will later mount under a path prefix (`/app/`).

```sh
cd landings
pnpm install
pnpm dev       # local dev server
pnpm build     # static build -> landings/dist
```

### Deploy

`landings/wrangler.jsonc` declares the worker (`surpriseless`) and attaches
`surpriseless.com` + `www.surpriseless.com` as Cloudflare **Custom Domains**.
Deploy is manual via the **Deploy landings (Cloudflare)** GitHub Action
(`workflow_dispatch`), which requires the `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets. Once those exist, the trigger can be
switched to `push` on `landings/**` for auto-deploy.

## Standards

This is a **Sneat extension** — build it against the shared platform standards:

- **[Sneat extension standards](https://github.com/sneat-co/sneat-libs/blob/main/docs/extension-standards/README.md)**
- **[Frontend UX standards](https://github.com/sneat-co/sneat-specs/blob/main/standards/frontend-ux/README.md)**
- **[Screen flows & the UI component checklist](https://github.com/sneat-co/sneat-specs/blob/main/standards/frontend-ux/flows.md)**
