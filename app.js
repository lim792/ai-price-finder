(() => {
  const CATEGORIES = ["Text", "Speech-to-text", "Text-to-speech", "Image", "Video"];
  const HEADLINE_FAMILIES = ["DeepSeek", "Kimi", "GLM"];
  const STALE_DAYS = 7;

  const state = {
    offers: [],
    usingDemo: false,
    status: { last_checked: null, offers_updated: 0 },
    category: "All",
    family: "All",
    query: "",
    ratio: "3:1",
  };

  const els = {
    banner: document.getElementById("example-banner"),
    lastChecked: document.getElementById("last-checked"),
    footerLastChecked: document.getElementById("footer-last-checked"),
    offerCount: document.getElementById("offer-count"),
    strip: document.getElementById("cheapest-strip"),
    family: document.getElementById("family-filter"),
    search: document.getElementById("search"),
    searchClear: document.getElementById("search-clear"),
    statusLine: document.getElementById("status-line"),
    results: document.getElementById("results"),
    tabs: [...document.querySelectorAll('[role="tab"]')],
    ratios: [...document.querySelectorAll('input[name="ratio"]')],
    reset: document.getElementById("reset-filters"),
    header: document.getElementById("site-header"),
    projectsToggle: document.getElementById("projects-toggle"),
    projectsMenu: document.getElementById("projects-menu"),
    toolbar: document.querySelector(".toolbar"),
    filtersToggle: document.getElementById("filters-toggle"),
    filtersClose: document.getElementById("filters-close"),
    filterBackdrop: document.getElementById("filter-backdrop"),
    statOffers: document.getElementById("stat-offers"),
    statModels: document.getElementById("stat-models"),
    statProviders: document.getElementById("stat-providers"),
    statFamilies: document.getElementById("stat-families"),
  };

  function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function formatUsd(value, digits) {
    if (!isNumber(value)) return "—";
    if (typeof digits === "number") return `$${value.toFixed(digits)}`;
    const abs = Math.abs(value);
    const places = abs >= 10 ? 2 : abs >= 1 ? 3 : abs >= 0.01 ? 4 : 6;
    return `$${value.toFixed(places)}`;
  }

  function formatInt(value) {
    if (!isNumber(value)) return "—";
    return new Intl.NumberFormat("en-GB").format(value);
  }

  function unpublished(value) {
    if (value === null || value === undefined || value === "") {
      return `<span class="unpublished">Not published</span>`;
    }
    return escapeHtml(value);
  }

  function parseDate(value) {
    if (!value || typeof value !== "string") return null;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function isStale(checked) {
    const date = parseDate(checked);
    if (!date) return false;
    const now = new Date();
    const utcToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const ageDays = (utcToday - date.getTime()) / 86400000;
    return ageDays > STALE_DAYS;
  }

  function blendedPrice(offer, ratio) {
    const input = offer.pricing?.input_usd;
    const output = offer.pricing?.output_usd;
    if (ratio === "input") return isNumber(input) ? input : null;
    const [inWeight, outWeight] = ratio.split(":").map(Number);
    if (!isNumber(input) || !isNumber(output) || !inWeight || !outWeight) return null;
    return (inWeight * input + outWeight * output) / (inWeight + outWeight);
  }

  function comparablePrice(offer, ratio) {
    if (offer.category === "Text") return blendedPrice(offer, ratio);
    return isNumber(offer.pricing?.flat_usd) ? offer.pricing.flat_usd : null;
  }

  function percentAbove(price, lowest) {
    if (!isNumber(price) || !isNumber(lowest) || lowest === 0) return null;
    return ((price - lowest) / lowest) * 100;
  }

  function groupBy(items, keyFn) {
    const map = new Map();
    for (const item of items) {
      const key = keyFn(item);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return map;
  }

  function matchesFilters(offer) {
    if (state.category !== "All" && offer.category !== state.category) return false;
    if (state.family !== "All" && offer.model_family !== state.family) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const hay = [offer.model, offer.model_family, offer.provider, offer.category]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  }

  function filtersActive() {
    return state.category !== "All" || state.family !== "All" || Boolean(state.query.trim());
  }

  function rankOffers(offers, ratio) {
    const priced = [];
    const unpriced = [];
    for (const offer of offers) {
      const price = comparablePrice(offer, ratio);
      if (isNumber(price)) priced.push({ offer, price });
      else unpriced.push({ offer, price: null });
    }
    priced.sort((a, b) => a.price - b.price || a.offer.provider.localeCompare(b.offer.provider));
    unpriced.sort((a, b) => a.offer.provider.localeCompare(b.offer.provider));
    const lowest = priced.length ? priced[0].price : null;
    return { rows: [...priced, ...unpriced], lowest };
  }

  function cheapestForFamily(family) {
    const offers = state.offers.filter(
      (offer) => offer.model_family === family && offer.category === "Text"
    );
    let best = null;
    for (const offer of offers) {
      const price = blendedPrice(offer, state.ratio);
      if (!isNumber(price)) continue;
      if (!best || price < best.price) best = { offer, price };
    }
    return best;
  }

  function monthlyCost(offer, usage) {
    const pricing = offer.pricing || {};
    if (offer.category === "Text") {
      if (!isNumber(pricing.input_usd) || !isNumber(pricing.output_usd)) return null;
      return (usage.inputTokens / 1e6) * pricing.input_usd + (usage.outputTokens / 1e6) * pricing.output_usd;
    }
    if (!isNumber(pricing.flat_usd)) return null;
    if (pricing.unit === "per image") return usage.images * pricing.flat_usd;
    if (pricing.unit === "per megapixel") return usage.megapixels * pricing.flat_usd;
    if (pricing.unit === "per second of video") return usage.videoSeconds * pricing.flat_usd;
    if (pricing.unit === "per minute of audio") return usage.audioMinutes * pricing.flat_usd;
    if (pricing.unit === "per 1M characters") return (usage.characters / 1e6) * pricing.flat_usd;
    return null;
  }

  function defaultUsage(category, unit) {
    return {
      inputTokens: 3_000_000,
      outputTokens: 1_000_000,
      images: 1000,
      megapixels: 1000,
      videoSeconds: 600,
      audioMinutes: 600,
      characters: 1_000_000,
      category,
      unit,
    };
  }

  function usageFields(category, unit) {
    if (category === "Text") {
      return [
        { key: "inputTokens", label: "Input tokens / month", value: 3000000 },
        { key: "outputTokens", label: "Output tokens / month", value: 1000000 },
      ];
    }
    if (unit === "per image") return [{ key: "images", label: "Images / month", value: 1000 }];
    if (unit === "per megapixel") return [{ key: "megapixels", label: "Megapixels / month", value: 1000 }];
    if (unit === "per second of video") return [{ key: "videoSeconds", label: "Seconds of video / month", value: 600 }];
    if (unit === "per minute of audio") return [{ key: "audioMinutes", label: "Minutes of audio / month", value: 600 }];
    if (unit === "per 1M characters") return [{ key: "characters", label: "Characters / month", value: 1000000 }];
    return [];
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function categoryClass(category) {
    if (category === "Text") return "cat-text";
    if (category === "Speech-to-text" || category === "Text-to-speech") return "cat-voice";
    if (category === "Image") return "cat-image";
    if (category === "Video") return "cat-video";
    return "";
  }

  function formatCheckedLabel() {
    if (state.usingDemo) return "Last checked: waiting for the first live run";
    if (!state.status.last_checked) return "Last checked: not yet";
    const date = new Date(state.status.last_checked);
    if (Number.isNaN(date.getTime())) return `Last checked: ${state.status.last_checked}`;
    const label = date.toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    return `Last checked ${label} IST`;
  }

  function renderLastChecked() {
    const label = formatCheckedLabel();
    els.lastChecked.textContent = label;
    els.footerLastChecked.textContent = label;
  }

  function renderStats() {
    const models = new Set(state.offers.map((offer) => offer.model).filter(Boolean));
    const providers = new Set(state.offers.map((offer) => offer.provider).filter(Boolean));
    const families = new Set(state.offers.map((offer) => offer.model_family).filter(Boolean));
    els.statOffers.textContent = formatInt(state.offers.length);
    els.statModels.textContent = formatInt(models.size);
    els.statProviders.textContent = formatInt(providers.size);
    els.statFamilies.textContent = formatInt(families.size);
    els.offerCount.textContent = `${state.offers.length} offer${state.offers.length === 1 ? "" : "s"}`;
  }

  function renderStrip() {
    els.strip.innerHTML = HEADLINE_FAMILIES.map((family) => {
      const best = cheapestForFamily(family);
      if (!best) {
        const reason = state.usingDemo
          ? "No live offers yet. Example data does not stand in for this family."
          : "No comparable text offers in the current data.";
        return `<article class="strip-card">
          <p class="family">${escapeHtml(family)}</p>
          <h3>Awaiting prices</h3>
          <p class="model-name">${reason}</p>
        </article>`;
      }
      return `<article class="strip-card">
        <span class="badge badge-true"><span class="dot"></span>Lowest</span>
        <p class="family">${escapeHtml(family)}</p>
        <h3>${escapeHtml(best.offer.provider)}</h3>
        <p class="price">${formatUsd(best.price)} <span>/ 1M blended</span></p>
        <p class="model-name">${escapeHtml(best.offer.model)}</p>
        <p class="checked">Checked ${escapeHtml(best.offer.checked || "—")}</p>
      </article>`;
    }).join("");
  }

  function renderFamilyOptions() {
    const families = [...new Set(state.offers.map((offer) => offer.model_family).filter(Boolean))].sort();
    const current = state.family;
    els.family.innerHTML =
      `<option value="All">All families</option>` +
      families.map((family) => `<option value="${escapeHtml(family)}">${escapeHtml(family)}</option>`).join("");
    els.family.value = families.includes(current) || current === "All" ? current : "All";
    state.family = els.family.value;
  }

  function priceCell(offer, price, lowest) {
    if (!isNumber(price)) {
      return `<div class="money">Incomplete</div><div class="muted">Cannot rank until the missing figure is published.</div>`;
    }
    const unit = offer.category === "Text" ? "per 1M blended" : offer.pricing.unit;
    const delta = percentAbove(price, lowest);
    const lowestBadge = price === lowest ? `<span class="badge badge-cheapest"><span class="dot"></span>Cheapest</span>` : "";
    const deltaText =
      isNumber(delta) && delta > 0 ? `<div class="delta">${delta.toFixed(1)}% above lowest</div>` : "";
    return `<div class="money">${formatUsd(price)}</div>
      <div class="muted">${escapeHtml(unit)}</div>
      ${lowestBadge}
      ${deltaText}`;
  }

  function detailPrice(offer) {
    const p = offer.pricing || {};
    if (offer.category === "Text") {
      const cached = isNumber(p.cached_input_usd) ? formatUsd(p.cached_input_usd) : "Not published";
      return `In ${formatUsd(p.input_usd)} · Out ${formatUsd(p.output_usd)} · Cached ${cached}`;
    }
    return `${formatUsd(p.flat_usd)} ${escapeHtml(p.unit || "")}`;
  }

  function sourceLink(offer) {
    return offer.pricing_url
      ? `<a class="source-link" href="${escapeHtml(offer.pricing_url)}" rel="noopener noreferrer">Pricing ↗</a>`
      : `<span class="unpublished">Not published</span>`;
  }

  function renderTable(rows, lowest, category) {
    const body = rows
      .map(({ offer, price }, index) => {
        const stale = isStale(offer.checked);
        const isLowest = isNumber(price) && price === lowest;
        return `<tr class="${isLowest ? "lowest" : ""}">
          <td class="rank">${isNumber(price) ? index + 1 : "—"}</td>
          <td>
            <span class="provider-name">${escapeHtml(offer.provider)}</span>
            <span class="provider-type">${escapeHtml(offer.provider_type || "")}</span>
            ${stale ? `<span class="badge badge-stale"><span class="dot"></span>Possibly stale</span>` : ""}
          </td>
          <td class="num">${priceCell(offer, price, lowest)}</td>
          <td class="num"><div class="money listed-price">${detailPrice(offer)}</div></td>
          <td class="num">${category === "Text" ? (isNumber(offer.context_window_tokens) ? formatInt(offer.context_window_tokens) : unpublished(null)) : "—"}</td>
          <td>${unpublished(offer.quantisation)}</td>
          <td class="notes">${unpublished(offer.pricing?.notes)}</td>
          <td class="checked-date">${escapeHtml(offer.checked || "—")}</td>
          <td>${sourceLink(offer)}</td>
        </tr>`;
      })
      .join("");

    const stack = rows
      .map(({ offer, price }, index) => {
        const stale = isStale(offer.checked);
        const isLowest = isNumber(price) && price === lowest;
        return `<article class="offer-tile ${isLowest ? "lowest" : ""}">
          <h3>${escapeHtml(offer.provider)}</h3>
          <p class="provider-type">${escapeHtml(offer.provider_type || "")}${
            isNumber(price) ? ` · Rank ${index + 1}` : " · Unranked"
          }</p>
          ${priceCell(offer, price, lowest)}
          ${stale ? `<span class="badge badge-stale"><span class="dot"></span>Possibly stale</span>` : ""}
          <dl class="offer-meta">
            <div><dt>Listed price</dt><dd class="money">${detailPrice(offer)}</dd></div>
            <div><dt>Context</dt><dd>${category === "Text" ? (isNumber(offer.context_window_tokens) ? formatInt(offer.context_window_tokens) : unpublished(null)) : "—"}</dd></div>
            <div><dt>Quantisation</dt><dd>${unpublished(offer.quantisation)}</dd></div>
            <div><dt>Checked</dt><dd class="checked-date">${escapeHtml(offer.checked || "—")}</dd></div>
            <div><dt>Notes</dt><dd>${unpublished(offer.pricing?.notes)}</dd></div>
            <div><dt>Source</dt><dd>${sourceLink(offer)}</dd></div>
          </dl>
        </article>`;
      })
      .join("");

    return `<div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Provider</th>
            <th scope="col" class="num">Compared price</th>
            <th scope="col" class="num">Listed price</th>
            <th scope="col" class="num">Context</th>
            <th scope="col">Quantisation</th>
            <th scope="col">Notes</th>
            <th scope="col">Checked</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <div class="offer-stack">${stack}</div>`;
  }

  function renderCalculator(modelKey, category, unit, offers) {
    const fields = usageFields(category, unit);
    const inputs = fields
      .map(
        (field) => `<label>
          <span>${escapeHtml(field.label)}</span>
          <input type="number" min="0" step="any" value="${field.value}" data-usage="${field.key}" />
        </label>`
      )
      .join("");

    return `<div class="calc" data-calc="${escapeHtml(modelKey)}" data-unit="${escapeHtml(unit || "")}" data-category="${escapeHtml(category)}">
      <h3>Cost calculator${unit && category !== "Text" ? ` · ${escapeHtml(unit)}` : ""}</h3>
      <div class="calc-grid">${inputs}</div>
      <div class="calc-results" data-calc-results></div>
    </div>`;
  }

  function readUsage(calc) {
    const usage = defaultUsage(calc.dataset.category, calc.dataset.unit);
    for (const input of calc.querySelectorAll("[data-usage]")) {
      const value = Number(input.value);
      usage[input.dataset.usage] = Number.isFinite(value) && value >= 0 ? value : 0;
    }
    return usage;
  }

  function updateCalculator(calc, offers) {
    const usage = readUsage(calc);
    const unit = calc.dataset.unit;
    const relevant = offers.filter((offer) => {
      if (offer.category === "Text") return true;
      return offer.pricing?.unit === unit;
    });
    const rows = relevant
      .map((offer) => ({ offer, cost: monthlyCost(offer, usage) }))
      .sort((a, b) => {
        if (!isNumber(a.cost) && !isNumber(b.cost)) return a.offer.provider.localeCompare(b.offer.provider);
        if (!isNumber(a.cost)) return 1;
        if (!isNumber(b.cost)) return -1;
        return a.cost - b.cost;
      });
    const lowest = rows.find((row) => isNumber(row.cost))?.cost ?? null;
    const highest = rows.reduce((max, row) => (isNumber(row.cost) && row.cost > max ? row.cost : max), 0);
    calc.querySelector("[data-calc-results]").innerHTML = rows
      .map(({ offer, cost }) => {
        const lowestClass = isNumber(cost) && cost === lowest ? "lowest" : "";
        const width = isNumber(cost) && highest > 0 ? Math.max(6, (cost / highest) * 100) : 0;
        return `<div class="calc-row ${lowestClass}">
          <span>${escapeHtml(offer.provider)}</span>
          <strong class="money">${isNumber(cost) ? `${formatUsd(cost, 2)} / month` : "Incomplete pricing"}</strong>
          <div class="calc-bar" aria-hidden="true"><span style="width:${width}%"></span></div>
        </div>`;
      })
      .join("");
  }

  function renderModelCard(model, offers) {
    const category = offers[0].category;
    const family = offers[0].model_family;
    const units = category === "Text" ? ["per 1M tokens"] : [...new Set(offers.map((offer) => offer.pricing?.unit).filter(Boolean))];
    const blocks = units
      .map((unit) => {
        const unitOffers = category === "Text" ? offers : offers.filter((offer) => offer.pricing?.unit === unit);
        const ranked = rankOffers(unitOffers, state.ratio);
        const unitNote =
          category === "Text"
            ? state.ratio === "input"
              ? "Ranked by input price only."
              : `Ranked by blended price at ${state.ratio} input:output.`
            : `Ranked by ${unit}. Offers in other units are listed separately and never mixed.`;
        return `<div class="unit-block">
          <p class="unit-label">${escapeHtml(unitNote)}</p>
          ${renderTable(ranked.rows, ranked.lowest, category)}
          ${renderCalculator(model, category, unit, unitOffers)}
        </div>`;
      })
      .join("");

    return `<article class="model-card" data-model="${escapeHtml(model)}">
      <div class="model-head">
        <div>
          <h2>${escapeHtml(model)}</h2>
          <div class="badge-row">
            <span class="badge">${escapeHtml(family || "Unknown family")}</span>
            <span class="badge ${categoryClass(category)}">${escapeHtml(category)}</span>
            <span class="badge">${offers.length} offer${offers.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>
      ${blocks}
    </article>`;
  }

  function renderResults() {
    const filtered = state.offers.filter(matchesFilters);
    const groups = [...groupBy(filtered, (offer) => offer.model).entries()].sort((a, b) =>
      a[0].localeCompare(b[0])
    );

    const categoryLabel = state.category === "All" ? "all categories" : state.category;
    els.statusLine.textContent = `${filtered.length} offer${filtered.length === 1 ? "" : "s"} across ${groups.length} model${
      groups.length === 1 ? "" : "s"
    } in ${categoryLabel}.`;
    els.reset.hidden = !filtersActive();
    els.searchClear.hidden = !state.query;

    if (!groups.length) {
      els.results.innerHTML = `<div class="empty">
        <div class="empty-icon" aria-hidden="true">⌕</div>
        <h2>No offers match these filters</h2>
        <p>Try a different family, modality or search term.</p>
        <button type="button" class="btn btn-secondary" data-reset-filters>Reset filters</button>
      </div>`;
      els.results.querySelector("[data-reset-filters]")?.addEventListener("click", resetFilters);
      return;
    }

    els.results.innerHTML = groups.map(([model, offers]) => renderModelCard(model, offers)).join("");

    for (const card of els.results.querySelectorAll(".model-card")) {
      const model = card.dataset.model;
      const offers = groups.find(([name]) => name === model)?.[1] || [];
      for (const calc of card.querySelectorAll(".calc")) {
        updateCalculator(calc, offers);
        calc.addEventListener("input", () => updateCalculator(calc, offers));
      }
    }
  }

  function render() {
    els.banner.hidden = !state.usingDemo;
    renderLastChecked();
    renderStats();
    renderStrip();
    renderFamilyOptions();
    renderResults();
  }

  function setCategory(category) {
    state.category = category;
    for (const tab of els.tabs) {
      const selected = tab.dataset.category === category;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    }
    renderResults();
  }

  function resetFilters() {
    state.category = "All";
    state.family = "All";
    state.query = "";
    els.search.value = "";
    els.family.value = "All";
    setCategory("All");
  }

  function closeFilters() {
    els.toolbar.classList.remove("is-open");
    els.filtersToggle.setAttribute("aria-expanded", "false");
    els.filterBackdrop.hidden = true;
  }

  function bindEvents() {
    for (const tab of els.tabs) {
      tab.addEventListener("click", () => setCategory(tab.dataset.category));
      tab.addEventListener("keydown", (event) => {
        const index = els.tabs.indexOf(tab);
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const delta = event.key === "ArrowRight" ? 1 : -1;
          const next = els.tabs[(index + delta + els.tabs.length) % els.tabs.length];
          next.focus();
          setCategory(next.dataset.category);
        }
      });
    }

    els.family.addEventListener("change", () => {
      state.family = els.family.value;
      renderResults();
    });

    els.search.addEventListener("input", () => {
      state.query = els.search.value;
      renderResults();
    });

    els.searchClear.addEventListener("click", () => {
      state.query = "";
      els.search.value = "";
      els.search.focus();
      renderResults();
    });

    els.reset.addEventListener("click", resetFilters);

    for (const radio of els.ratios) {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        state.ratio = radio.value;
        renderStrip();
        renderResults();
      });
    }

    els.projectsToggle.addEventListener("click", () => {
      const open = els.projectsMenu.hidden;
      els.projectsMenu.hidden = !open;
      els.projectsToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    els.filtersToggle.addEventListener("click", () => {
      const open = !els.toolbar.classList.contains("is-open");
      els.toolbar.classList.toggle("is-open", open);
      els.filtersToggle.setAttribute("aria-expanded", open ? "true" : "false");
      els.filterBackdrop.hidden = !open;
    });

    els.filterBackdrop.addEventListener("click", closeFilters);
    els.filtersClose.addEventListener("click", closeFilters);

    window.addEventListener("scroll", () => {
      els.header.classList.toggle("is-scrolled", window.scrollY > 4);
    }, { passive: true });
  }

  async function loadJson(path) {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return response.json();
  }

  async function init() {
    bindEvents();
    setCategory("All");
    try {
      const [prices, status] = await Promise.all([loadJson("data/prices.json"), loadJson("data/status.json")]);
      state.status = status && typeof status === "object" ? status : state.status;
      if (Array.isArray(prices) && prices.length) {
        state.offers = prices;
        state.usingDemo = false;
      } else {
        state.offers = await loadJson("data/demo-prices.json");
        state.usingDemo = true;
      }
      render();
    } catch (error) {
      els.results.innerHTML = `<div class="error">
        <h2>Could not load price data</h2>
        <p>Serve this folder over HTTP, for example with <code>python3 -m http.server</code>.</p>
        <button type="button" class="btn btn-secondary" onclick="location.reload()">Try again</button>
      </div>`;
      els.lastChecked.textContent = "Last checked: unavailable";
      els.footerLastChecked.textContent = "Last checked: unavailable";
      console.error(error);
    }
  }

  init();
})();
