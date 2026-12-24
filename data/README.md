# Price data

This folder holds the offers that **AI Price Finder** displays. A daily Grok Bot routine (outside this repository’s code) refreshes the files from official sources and commits them.

## Files

| File | Purpose |
| --- | --- |
| `prices.json` | Array of live offers. Starts as `[]` until the first successful check. |
| `demo-prices.json` | Fictional offers used only when `prices.json` is empty, so the site can be previewed without inventing real prices. |
| `status.json` | Last check time and how many offers were written on that run. |

## Offer schema

Each item in `prices.json` is one offer: one model from one provider.

```json
{
  "id": "model-slug__provider-slug",
  "model": "Display name",
  "model_family": "DeepSeek",
  "category": "Text",
  "provider": "Provider name",
  "provider_type": "Official",
  "pricing": {
    "unit": "per 1M tokens",
    "input_usd": 0.0,
    "output_usd": 0.0,
    "cached_input_usd": null,
    "flat_usd": null,
    "notes": null
  },
  "context_window_tokens": null,
  "max_output_tokens": null,
  "quantisation": null,
  "pricing_url": "https://example.com/pricing",
  "checked": "YYYY-MM-DD"
}
```

### Fields

| Field | Rules |
| --- | --- |
| `id` | Stable key: lowercase model slug, two underscores, lowercase provider slug. |
| `model` | Display name as the provider lists it. |
| `model_family` | Grouping label, for example `DeepSeek`, `Kimi`, `GLM`, `Qwen`, `Llama`, `FLUX`, `Whisper`, `Kling`. |
| `category` | One of: `Text`, `Speech-to-text`, `Text-to-speech`, `Image`, `Video`. |
| `provider` | Provider or gateway name. |
| `provider_type` | `Official` (the model maker’s own API), `Gateway` (routes to several hosts), or `Inference host`. |
| `pricing.unit` | One of: `per 1M tokens`, `per image`, `per megapixel`, `per second of video`, `per minute of audio`, `per 1M characters`. |
| `pricing.input_usd` | USD input price for the unit, or `null` if not published. |
| `pricing.output_usd` | USD output price for the unit, or `null` if not published. |
| `pricing.cached_input_usd` | USD cached-input price, or `null`. |
| `pricing.flat_usd` | USD price for per-image, per-megapixel, per-second, per-minute, or per-character units. `null` for token pricing. |
| `pricing.notes` | Resolution, discount hours, batch vs realtime, quantisation caveats, or other comparison notes. `null` if none. |
| `context_window_tokens` | Published context window, or `null`. |
| `max_output_tokens` | Published max output, or `null`. |
| `quantisation` | For example `FP8` or `BF16`, or `null` if not stated. |
| `pricing_url` | The provider’s own pricing page or official docs for this offer. |
| `checked` | Date the price was last confirmed, `YYYY-MM-DD`. |

Unknown values **must** be `null`. Never guess a missing price, limit, or quantisation.

## Status schema

```json
{
  "last_checked": null,
  "offers_updated": 0
}
```

- `last_checked`: ISO-8601 timestamp of the last routine run, or `null` before the first run.
- `offers_updated`: number of offers written or refreshed on that run.

## Rules

1. **Prices only from the provider’s own pricing page or official docs.** Third-party round-ups, blogs, and screenshots are not sources of truth.
2. **`null` when not published.** Do not interpolate, convert from another currency without listing the USD figure the provider shows, or copy a price from a different SKU.
3. **Note quantisation and limits** because they affect comparisons. An FP8 host and an FP16 official API are not the same product even when the model name matches.
4. **Prices in USD as listed.** Record the number the provider publishes.
5. **Never compare across units.** A per-image price is not ranked against a per-megapixel price.
6. **Corrections via issues.** If a figure is wrong or stale, open a GitHub issue with the provider pricing URL and the date you checked it.

## Demo data

`demo-prices.json` uses model names that start with `Example`, providers named `Example Cloud A/B/C`, and URLs on `example.com`. Those figures are invented for layout only and must never be copied into `prices.json`.
