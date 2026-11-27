// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. Icons are small inline SVGs drawn for this site.

import { usd, percentOff, saved, verdict, checkTime, boardStats, escape } from "./format.js";

const ICONS = {
  "Laptops & computers":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M1.5 19.5h21"/></svg>',
  "PC parts":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>',
  "TVs & monitors":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M9 21h6M12 17v4"/></svg>',
  Audio:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0"/><rect x="2.5" y="13" width="4.5" height="7" rx="2"/><rect x="17" y="13" width="4.5" height="7" rx="2"/></svg>',
  Gaming:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a5 5 0 0 1 5 5c0 2.5-1.8 4-3.5 4-1.2 0-1.8-.7-2.4-1.6H7.9c-.6.9-1.2 1.6-2.4 1.6C3.8 17 2 15.5 2 13a5 5 0 0 1 5-5Z"/><path d="M7.5 11v3M6 12.5h3M15.5 11.5h.01M17.5 13.5h.01"/></svg>',
  "Smart home":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5.5h4V20"/></svg>',
  "Kitchen & home":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v3a8 8 0 0 1-16 0Z"/><path d="M8 10V6.5M12 10V5.5M16 10V6.5M9 21h6"/></svg>',
  Toys:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="4" width="8" height="8" rx="1"/></svg>',
  "Phones, tablets & wearables":
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18.5h3"/></svg>',
};

const icon = (category) =>
  `<span class="cat-icon">${ICONS[category] || ICONS["Kitchen & home"]}</span>`;

export function dealCard(d) {
  const v = verdict(d);
  return `<article class="card verdict-${v.key}">
  <div class="card-top"><span class="cat">${icon(d.category)}${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">−${percentOff(d)}%</span></div>
  <div class="save-row">You save <strong>${usd(saved(d))}</strong> <span class="verdict ${v.key}">${v.label}</span></div>
  <p class="checked">Checked ${checkTime(d.checked)} · ${escape(d.source)}</p>
  <div class="card-links"><a class="btn store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a><a class="btn ghost-btn" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict?</a></div>
</article>`;
}

export function statsStrip(deals) {
  const s = boardStats(deals);
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${s.count}</strong><span>deals checked today</span></div>
  <div><strong>${s.median}%</strong><span>median discount</span></div>
  <div><strong>${usd(s.totalSaved)}</strong><span>total savings on the board</span></div>
  <div><strong>${s.counts.real}</strong><span>REAL DEALs (50%+ off)</span></div>
  <div><strong>${s.stores}</strong><span>stores</span></div>
</section>`;
}

export function explainer() {
  return `<section class="how">
  <h2>Is it really a deal? One rule for every deal</h2>
  <p>Every price was read by our agent on <strong>Friday 27 November 2026</strong> — each card says where and when it was checked.</p>
  <ul class="bands">
    <li><span class="verdict real">REAL DEAL</span> — 50%+ off. Buy it.</li>
    <li><span class="verdict good">Good deal</span> — 30–49% off.</li>
    <li><span class="verdict fair">Fair — check first</span> — 20–29% off.</li>
    <li><span class="verdict weak">Weak — wait</span> — under 20% off.</li>
  </ul>
</section>`;
}

export function filterBar(categories, stores) {
  return `<section class="filters" aria-label="Search and filter">
  <label class="search">Search <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “LEGO”…"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${categories
    .map((c) => `<option value="${escape(c)}">${escape(c)}</option>`)
    .join("")}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${stores
    .map((s) => `<option value="${escape(s)}">${escape(s)}</option>`)
    .join("")}</select></label>
  <label>Discount <select id="minoff">
    <option value="0">Any discount</option>
    <option value="50">50%+ off — REAL DEALs only</option>
    <option value="40">40%+ off</option>
    <option value="30">30%+ off</option>
    <option value="20">20%+ off</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="off">Biggest discount first</option>
    <option value="saved">Biggest saving ($) first</option>
    <option value="price">Lowest price first</option>
    <option value="az">Name A–Z</option>
  </select></label>
  <label class="real-only"><input id="realonly" type="checkbox"> REAL DEALs only</label>
</section>`;
}

export function listPage(deals, categories, stores) {
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Fifty real deals — store, sale price, usual price, check time, and a straight verdict on each one.</p>
${statsStrip(deals)}
${explainer()}
${filterBar(categories, stores)}
<p class="count" id="count"></p>
<div class="grid" id="grid"></div>
<p class="empty" id="empty" hidden>No deal matches. Clear the search or loosen a filter.</p>`;
}

export function gridHtml(shown) {
  return shown.map(dealCard).join("");
}

export function detailPage(d, related) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail verdict-${v.key}">
  <div class="card-top"><span class="cat">${icon(d.category)}${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h1>${escape(d.title)}</h1>
  <div class="verdict-banner ${v.key}"><strong>${v.label}</strong> — ${v.blurb}</div>
  <div class="price-row big"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">−${percentOff(d)}%</span></div>
  <p class="save-line">You save <strong>${usd(saved(d))}</strong> against the usual price of ${usd(d.was)}.</p>
  ${d.note ? `<p class="note">${escape(d.note)}</p>` : ""}
  <h2>How this was checked</h2>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)} (list / regular price the source showed)</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — ${usd(saved(d))} saved</dd>
    <dt>Price checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <h2>Why this verdict</h2>
  <p>The verdict uses one rule for every deal on this board: 50% or more off the usual
  price is a REAL DEAL; 30–49% is a good deal; 20–29% is fair; under 20% is weak.
  At ${percentOff(d)}% off, this deal falls in the “${v.label}” band — ${v.blurb.toLowerCase()}</p>
  <p><a class="btn store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} ↗</a></p>
</article>
${related.length ? `<section class="related"><h2>More ${escape(d.category)}</h2><div class="grid">${related.map(dealCard).join("")}</div></section>` : ""}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at that address. <a href="#/">See all deals</a>.</p>`;
}
