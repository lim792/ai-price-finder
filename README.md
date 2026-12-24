# AI Price Finder

AI Price Finder shows which inference provider or API gateway serves a given model at the lowest published price. The first focus is DeepSeek (V3.x, R1), Moonshot Kimi (K2 family) and Z.ai GLM (4.x family), compared across official APIs, gateways and inference hosts. The same board covers speech-to-text, text-to-speech, image and video models.

Live site: [https://lim792.github.io/ai-price-finder/](https://lim792.github.io/ai-price-finder/)

The site is plain HTML, CSS and JavaScript. There is no build step, no backend and no API keys. GitHub Pages serves the `main` branch root.

The interface follows the shared light-mode design system in [`docs/DESIGN.md`](docs/DESIGN.md): Inter, hairline white cards, and a footer linking the five sibling sites.

Until the first daily check writes real offers, `data/prices.json` is empty and the page shows clearly labelled example data.

## How Grok is used

| Piece | Role |
| --- | --- |
| Grok Bot daily routine | Uses live X search and web research to read official pricing pages, then updates `data/prices.json` and `data/status.json`. |
| Site | Built with Grok Build as a static GitHub Pages app that ranks those offers in the browser. |

The routine prompt lives in [`prompts/price-finder-routine.md`](prompts/price-finder-routine.md). It is not executed by this repository.

## Architecture

```mermaid
flowchart LR
  pages[Official pricing pages]
  x[Live X posts]
  routine[Grok Bot daily routine]
  prices[data/prices.json]
  status[data/status.json]
  site[Static site on GitHub Pages]
  visitor[Visitor browser]

  pages --> routine
  x --> routine
  routine --> prices
  routine --> status
  prices --> site
  status --> site
  site --> visitor
```

## Data fields

Each offer in `data/prices.json` is one model from one provider.

| Field | Meaning |
| --- | --- |
| `id` | Stable key, `model-slug__provider-slug`. |
| `model` | Display name. |
| `model_family` | Family label such as DeepSeek, Kimi, GLM, FLUX, Whisper or Kling. |
| `category` | `Text`, `Speech-to-text`, `Text-to-speech`, `Image` or `Video`. |
| `provider` | Provider or gateway name. |
| `provider_type` | `Official`, `Gateway` or `Inference host`. |
| `pricing.unit` | Billing unit, for example `per 1M tokens` or `per image`. |
| `pricing.input_usd` / `output_usd` / `cached_input_usd` | Token prices in USD, or `null` if unpublished. |
| `pricing.flat_usd` | Flat price for non-token units, or `null`. |
| `pricing.notes` | Resolution, discount hours, quantisation caveats, or `null`. |
| `context_window_tokens` / `max_output_tokens` | Published limits, or `null`. |
| `quantisation` | For example FP8, or `null` if not stated. |
| `pricing_url` | Official pricing page for that provider. |
| `checked` | Date the figure was last confirmed. |

Unknown values are `null`. Full rules are in [`data/README.md`](data/README.md).

## Methodology

**Blended text price.** Text offers are ranked per 1M tokens. With input price `I`, output price `O`, and an input:output mix of `a:b`:

`blended = (a × I + b × O) / (a + b)`

The default mix is 3:1. The page also offers 1:1, 10:1 and input-only. Cached-input prices are shown but not folded into the blend.

**No cross-unit comparison.** Speech, image and video offers are ranked by flat price only against other offers that share the same unit. A per-image price is never ranked against a per-megapixel price.

**Quantisation caveat.** A cheaper host may serve FP8 or a shorter context window. Those details are listed beside the price because they change what you are buying.

**Stale offers.** An offer checked more than seven days ago is marked as possibly stale.

**Cost calculator.** Each model card estimates a monthly bill from the usage you enter: tokens in and out, images, megapixels, seconds of video, minutes of audio, or characters.

## Disclaimer

Prices change, sometimes more than once a day. This site is a comparison aid. The provider’s own pricing page is the source of truth. Confirm the figure, the unit, the quantisation and any rate limits before you send traffic or pay a bill.

## Corrections

If a price, limit or link is wrong, [open an issue](https://github.com/lim792/ai-price-finder/issues) with the provider pricing URL and the date you checked it. Please do not paste secrets.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). A local server is required because the page loads JSON with `fetch`.

## Reuse the routine prompt

1. Open [`prompts/price-finder-routine.md`](prompts/price-finder-routine.md).
2. Copy the routine text into a Grok Bot daily routine.
3. Point the routine at this repository so it can commit `data/prices.json` and `data/status.json`.
4. Keep the hard rules: official pages only, `null` when unpublished, and a commit every day even when nothing changed.

## Licence

MIT. See [LICENSE](LICENSE). Copyright lim792.
