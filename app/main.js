// The deal finder: hash routes, search and filters. The deals live in data.js,
// so the site needs no network to show them; each deal links out to its store.
//
//   #/            the board, with search and filters
//   #/real        the board, REAL DEALs only
//   #/deal/<id>   one deal, with its check trail and verdict
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./data.js";
import { listPage, detailPage, missingPage, gridHtml } from "./views.js";
import { percentOff, saved } from "./format.js";

const app = document.getElementById("app");

const state = { q: "", cat: "", store: "", minoff: 0, sort: "off", realonly: false };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.realonly && percentOff(d) < 50) return false;
    if (percentOff(d) < state.minoff) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  }[state.sort];
  shown = shown.slice().sort(by);
  return shown;
}

function renderGrid() {
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const empty = document.getElementById("empty");
  if (!grid) return;
  const shown = applyFilters();
  grid.innerHTML = gridHtml(shown);
  count.textContent = `Showing ${shown.length} of ${deals.length} deals.`;
  empty.hidden = shown.length !== 0;
}

function bindFilters() {
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  const realonly = document.getElementById("realonly");
  q.value = state.q;
  cat.value = state.cat;
  store.value = state.store;
  minoff.value = String(state.minoff);
  sort.value = state.sort;
  realonly.checked = state.realonly;
  q.addEventListener("input", () => { state.q = q.value; renderGrid(); });
  cat.addEventListener("change", () => { state.cat = cat.value; renderGrid(); });
  store.addEventListener("change", () => { state.store = store.value; renderGrid(); });
  minoff.addEventListener("change", () => { state.minoff = Number(minoff.value); renderGrid(); });
  sort.addEventListener("change", () => { state.sort = sort.value; renderGrid(); });
  realonly.addEventListener("change", () => { state.realonly = realonly.checked; renderGrid(); });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    if (found) {
      document.title = `${found.title} | Deal Desk`;
      const related = deals
        .filter((d) => d.category === found.category && d.id !== found.id)
        .sort((a, b) => percentOff(b) - percentOff(a))
        .slice(0, 3);
      app.innerHTML = detailPage(found, related);
    } else {
      document.title = "Not found | Deal Desk";
      app.innerHTML = missingPage();
    }
  } else {
    document.title = "Deal Desk — Black Friday deals, checked today";
    state.realonly = hash === "#/real";
    app.innerHTML = listPage(deals, CATEGORIES, STORES);
    bindFilters();
    renderGrid();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
