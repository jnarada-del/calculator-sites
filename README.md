# Calculator sites

Three independent, browser-based calculators for US measurements and prices in USD. Each directory contains a self-contained index.html with no build step or third-party scripts.

| Site | Directory | What it estimates |
| --- | --- | --- |
| [Yard Ledger](https://yardledger-materials-7w3.sound-toad-6090.chatgpt.site) | yard-ledger | Cheapest combination of bags and whole cubic yards, including bulk delivery |
| [Plank Plan](https://plankplan-flooring-7w3.sound-toad-6090.chatgpt.site) | plank-plan | Flooring boxes for multiple rooms, including waste and spare boxes |
| [Margin Bench](https://marginbench-pricing-7w3.sound-toad-6090.chatgpt.site) | margin-bench | List price after a discount, percentage fee and fixed costs |

## Run locally

Open any index.html in a browser. The example prices and fees can be changed. Calculations run on the device.

## Test

Run `node test.cjs` from the repository root. The test reads the calculator code from each page and checks 3,000 deterministic input combinations and three error cases.

## Deploy

Publish each directory separately as the static root of its own site. No account credentials or environment variables are required by the pages. The links above are hosted separately. Changes on GitHub require a new deployment to update them.

## Guides (articles)

Articles arrive through the site-hub inbox and are stored as Markdown in `content/<site>/src/content/blog/en/YYYY-MM-DD-slug.md`, images in `content/<site>/public/images/`. `node tools/build.mjs` turns every article whose `pubDate` has passed into `<site>/guides/<slug>/` and refreshes the guide list, sitemap.xml, robots.txt, rss.xml and 404.html. The `publish-guides` workflow runs it at 09:02 and 18:02 KST and whenever `content/` changes. Do not edit the generated files by hand.

Required frontmatter: `title`, `description`, `pubDate`. Optional: `heroImage` (`/images/slug-1.jpg`), `heroAlt`, `updatedDate`. HTML inside articles is shown as text.

Live sites: https://yard-ledger.pages.dev, https://plank-plan.pages.dev, https://margin-bench-3qx.pages.dev
