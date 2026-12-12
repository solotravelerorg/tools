# tools.solotraveler.org

Jekyll static site for **Solo Traveler Tools** (`tools.solotraveler.org`), matching the visual identity of `www.solotraveler.org` and `trips.solotraveler.org`.

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

## Included Tools

1. **Single Supplement & Solo Value Calculator (`/calculators/single-supplement/`):** Computes supplement percentage, daily solo cost, savings vs. 40% industry average, benchmark gauge against Solo Traveler's ≤15% cap, and shareable quote URLs.
2. **Solo Trip Daily & Total Budget Estimator (`/calculators/trip-budget/`):** Models realistic solo trip totals with 100% single-occupancy accommodation weighting and solo contingency buffer.
3. **Interactive Solo Packing Checklist Builder (`/tools/packing-checklist/`):** Climate & trip-style presets, custom items, `localStorage` persistence, and print view.
4. **Solo Safety & Wallet ICE Card Generator (`/tools/safety-readiness/`):** 100% client-side printable wallet emergency card and pre-departure safety audit.
5. **Quick Currency & Tipping Reference Card (`/tools/currency-tip-card/`):** Pocket exchange-rate conversion table and local tipping guide.
6. **JSON Tools Metadata Feed (`/api/v1/tools.json`):** Structured feed for cross-subdomain integration.
