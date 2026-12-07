const COLLECTION = "retail";
const SOLR = `/solr/${COLLECTION}`;
const SOLR_DIRECT = "http://localhost:8983";
const ROWS = 20;
const HL_PRE = "@@hl@@";
const HL_POST = "@@/hl@@";

const $ = (id) => document.getElementById(id);

const state = {
  q: "",
  raw: false,
  country: null,
  cancelled: "any",
  priceMin: "",
  priceMax: "",
  dateFrom: "",
  dateTo: "",
  sort: "score desc",
  boostCountry: "",
  boostWeight: 5,
  page: 0,
};

/* ---------------- helpers ---------------- */

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function fmtNum(n, digits = 0) {
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function toParams(pairs) {
  const p = new URLSearchParams();
  pairs.forEach(([k, v]) => p.append(k, v));
  return p;
}

function readableUrl(path, params) {
  const qs = [...params.entries()].map(([k, v]) => `${k}=${v}`).join("&");
  return `${SOLR_DIRECT}${path}?${qs}`;
}

function setLink(el, path, params) {
  el.textContent = readableUrl(path, params);
  el.href = `${SOLR_DIRECT}${path}?${params.toString()}`;
}

async function solrFetch(path, options = {}) {
  const res = await fetch(path, options);
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const msg = data?.error?.msg || data?.raw || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/* ---------------- search tab ---------------- */

function buildSearchParams() {
  const pairs = [];
  const q = state.q.trim() || "*:*";

  pairs.push(["q", q]);
  if (!state.raw) {
    pairs.push(["defType", "edismax"]);
    pairs.push(["qf", "Description^2 StockCode InvoiceNo CustomerID"]);
    if (state.boostCountry) {
      pairs.push(["bq", `Country:"${state.boostCountry}"^${state.boostWeight || 1}`]);
    }
  }

  if (state.country) pairs.push(["fq", `{!tag=country}Country:"${state.country}"`]);
  if (state.cancelled !== "any") pairs.push(["fq", `{!tag=cancel}IsCancelled:${state.cancelled}`]);
  if (state.priceMin || state.priceMax) {
    pairs.push(["fq", `UnitPrice:[${state.priceMin || "*"} TO ${state.priceMax || "*"}]`]);
  }
  if (state.dateFrom || state.dateTo) {
    const from = state.dateFrom ? `${state.dateFrom}T00:00:00Z` : "*";
    const to = state.dateTo ? `${state.dateTo}T23:59:59Z` : "*";
    pairs.push(["fq", `InvoiceDate:[${from} TO ${to}]`]);
  }

  if (state.sort !== "score desc") pairs.push(["sort", state.sort]);
  pairs.push(["fl", "*,score"]);
  pairs.push(["rows", ROWS]);
  pairs.push(["start", state.page * ROWS]);

  pairs.push(["facet", "true"]);
  pairs.push(["facet.field", "{!ex=country}Country"]);
  pairs.push(["facet.field", "{!ex=cancel}IsCancelled"]);
  pairs.push(["facet.mincount", "1"]);
  pairs.push(["facet.limit", "-1"]);

  pairs.push(["stats", "true"]);
  pairs.push(["stats.field", "TotalPrice"]);
  pairs.push(["stats.field", "UnitPrice"]);

  pairs.push(["hl", "true"]);
  pairs.push(["hl.fl", "Description"]);
  pairs.push(["hl.tag.pre", HL_PRE]);
  pairs.push(["hl.tag.post", HL_POST]);

  return toParams(pairs);
}

function readForm() {
  state.q = $("q").value;
  state.raw = $("raw").checked;
  state.cancelled = document.querySelector("input[name=cancelled]:checked").value;
  state.priceMin = $("price-min").value;
  state.priceMax = $("price-max").value;
  state.dateFrom = $("date-from").value;
  state.dateTo = $("date-to").value;
  state.sort = $("sort").value;
  state.boostCountry = $("boost-country").value;
  state.boostWeight = $("boost-weight").value;
}

async function search() {
  const params = buildSearchParams();
  setLink($("solr-url"), `${SOLR}/select`, params);
  $("status").className = "status";
  $("status").textContent = "Searching...";

  try {
    const data = await solrFetch(`${SOLR}/select?${params}`);
    renderResults(data);
    renderFacets(data.facet_counts.facet_fields);
    renderStats(data.stats?.stats_fields);
  } catch (err) {
    $("status").className = "status error";
    $("status").textContent = `Error: ${err.message}`;
    $("results").innerHTML = "";
    $("stats").innerHTML = "";
  }
}

function renderResults(data) {
  const { numFound, docs } = data.response;
  const hl = data.highlighting || {};
  const qtime = data.responseHeader.QTime;

  $("status").innerHTML = `<b>${fmtNum(numFound)}</b> results <small>(${qtime} ms)</small>`;

  if (!docs.length) {
    $("results").innerHTML = `<tr><td colspan="10">No results. Tip: string fields like Country need the exact full value.</td></tr>`;
  } else {
    $("results").innerHTML = docs.map((d) => {
      const snippet = hl[d.id]?.Description?.[0];
      const desc = snippet
        ? escapeHtml(snippet).replaceAll(HL_PRE, "<mark>").replaceAll(HL_POST, "</mark>")
        : escapeHtml(d.Description);
      const date = (d.InvoiceDate || "").slice(0, 16).replace("T", " ");
      return `
        <tr class="${d.IsCancelled ? "cancelled" : ""}">
          <td>${desc}${d.IsCancelled ? '<span class="badge">cancelled</span>' : ""}</td>
          <td>${escapeHtml(d.StockCode)}</td>
          <td>${escapeHtml(d.InvoiceNo)}</td>
          <td class="num">${fmtNum(d.Quantity)}</td>
          <td class="num">${fmtNum(d.UnitPrice, 2)}</td>
          <td class="num">${fmtNum(d.TotalPrice, 2)}</td>
          <td>${escapeHtml(d.Country)}</td>
          <td>${date}</td>
          <td>${escapeHtml(d.CustomerID || "-")}</td>
          <td class="num">${d.score?.toFixed(3) ?? ""}</td>
        </tr>`;
    }).join("");
  }

  const pages = Math.max(1, Math.ceil(numFound / ROWS));
  $("page-info").textContent = `Page ${fmtNum(state.page + 1)} of ${fmtNum(pages)}`;
  $("prev").disabled = state.page === 0;
  $("next").disabled = state.page + 1 >= pages;
}

function renderFacets(fields) {
  const list = fields.Country;
  let html = "";
  for (let i = 0; i < list.length; i += 2) {
    const name = list[i];
    const count = list[i + 1];
    const sel = name === state.country ? "selected" : "";
    html += `<div class="facet ${sel}" data-country="${escapeHtml(name)}">
      <span>${escapeHtml(name)}</span><small>${fmtNum(count)}</small></div>`;
  }
  $("country-facets").innerHTML = html || "<small>No countries</small>";

  const boost = $("boost-country");
  if (boost.options.length === 1) {
    const names = [];
    for (let i = 0; i < list.length; i += 2) names.push(list[i]);
    names.sort().forEach((n) => boost.add(new Option(n, n)));
  }

  const cancel = fields.IsCancelled;
  const counts = { true: 0, false: 0 };
  for (let i = 0; i < cancel.length; i += 2) counts[cancel[i]] = cancel[i + 1];
  $("cnt-true").textContent = `(${fmtNum(counts.true)})`;
  $("cnt-false").textContent = `(${fmtNum(counts.false)})`;
  $("cnt-any").textContent = `(${fmtNum(counts.true + counts.false)})`;
}

function renderStats(stats) {
  if (!stats?.TotalPrice?.count) { $("stats").innerHTML = ""; return; }
  const t = stats.TotalPrice;
  const u = stats.UnitPrice;
  const box = (label, value) => `<div class="stat"><span>${label}</span><b>${value}</b></div>`;
  $("stats").innerHTML =
    box("Total sales", fmtNum(t.sum, 2)) +
    box("Avg line total", fmtNum(t.mean, 2)) +
    box("Min line total", fmtNum(t.min, 2)) +
    box("Max line total", fmtNum(t.max, 2)) +
    box("Avg unit price", fmtNum(u.mean, 2));
}

function resetForm() {
  $("search-form").reset();
  document.querySelector("input[name=cancelled][value=any]").checked = true;
  ["price-min", "price-max", "date-from", "date-to"].forEach((id) => ($(id).value = ""));
  $("sort").value = "score desc";
  $("boost-country").value = "";
  $("boost-weight").value = 5;
  state.country = null;
  state.page = 0;
  readForm();
  search();
}

/* ---------------- learning examples tab ---------------- */

const EXAMPLES = [
  { group: "Basic searches" },
  { title: "Count everything", params: [["q", "*:*"], ["rows", "0"]],
    note: "rows=0 returns only the count (numFound), no documents." },
  { title: "Word search in a text field", params: [["q", "Description:lantern"]],
    note: "Description is a text field, so it matches the word anywhere in the text." },
  { title: "Exact match on an invoice ID", params: [["q", "InvoiceNo:C536383"]],
    note: "InvoiceNo is a string field: exact value match. Invoices starting with C are cancellations." },
  { title: "Exact match on a product code", params: [["q", "StockCode:85123A"]] },
  { title: "String field: Country:united (0 results)", params: [["q", "Country:united"]],
    note: "Country is a string field, so it only matches the exact full value. Partial words find nothing." },
  { title: 'String field: Country:"United Kingdom"', params: [["q", 'Country:"United Kingdom"'], ["rows", "0"]],
    note: "The exact full value matches. Use string fields for filters and facets, text fields for free-text search." },

  { group: "Real search box (edismax)" },
  { title: "red heart", params: [["q", "red heart"], ["defType", "edismax"], ["qf", "Description"], ["fl", "Description,UnitPrice,score"]],
    note: "q = what the user typed. defType=edismax = user-friendly parser. qf = fields to search. fl = fields to return; score shows relevance." },

  { group: "Filters (fq)" },
  { title: "France, cancelled orders only", params: [["q", "*:*"], ["fq", "Country:France"], ["fq", "IsCancelled:true"]],
    note: "fq narrows the results without changing their ranking. Multiple fq are ANDed together." },
  { title: "Price 10 to 20, most expensive first", params: [["q", "*:*"], ["fq", "UnitPrice:[10 TO 20]"], ["sort", "UnitPrice desc"], ["fl", "Description,UnitPrice"]] },
  { title: "December 2010 (date range)", params: [["q", "*:*"], ["fq", "InvoiceDate:[2010-12-01T00:00:00Z TO 2010-12-31T23:59:59Z]"], ["rows", "0"]] },

  { group: "Facets" },
  { title: "Rows per country", params: [["q", "*:*"], ["rows", "0"], ["facet", "true"], ["facet.field", "Country"]],
    note: 'Facets are the "Brand (25), Color (12)" counts on shopping sites. See facet_counts in the response.' },
  { title: "Per-country counts for lantern", params: [["q", "Description:lantern"], ["rows", "0"], ["facet", "true"], ["facet.field", "Country"]] },

  { group: "Statistics" },
  { title: "Stats on TotalPrice", params: [["q", "*:*"], ["rows", "0"], ["stats", "true"], ["stats.field", "TotalPrice"]],
    note: "Min, max, sum, mean and more for sales totals. See stats.stats_fields in the response." },

  { group: "Relevance: synonyms & boosting" },
  { title: "Description:lamp (count)", params: [["q", "Description:lamp"], ["rows", "0"]],
    note: "Note numFound, then add the synonym group lamp, lantern, light in the Synonyms tab and run this again." },
  { title: "lantern with France boosted", params: [["q", "lantern"], ["defType", "edismax"], ["qf", "Description"], ["bq", "Country:France^5"], ["fl", "Description,Country,score"]],
    note: "bq adds extra score to French results, like a business rule. Compare with the next example." },
  { title: "lantern without boost", params: [["q", "lantern"], ["defType", "edismax"], ["qf", "Description"], ["fl", "Description,Country,score"]],
    note: "Same query without bq. Compare the order and scores with the boosted version." },
];

function renderExampleList() {
  $("example-list").innerHTML = EXAMPLES.map((ex, i) => (
    ex.group
      ? `<h4>${escapeHtml(ex.group)}</h4>`
      : `<button type="button" class="example" data-index="${i}">${escapeHtml(ex.title)}</button>`
  )).join("");
}

async function runExample(index) {
  const ex = EXAMPLES[index];
  document.querySelectorAll(".example").forEach((b) => b.classList.toggle("active", Number(b.dataset.index) === index));

  const params = toParams(ex.params);
  $("ex-title").textContent = ex.title;
  $("ex-note").textContent = ex.note || "";
  setLink($("ex-url"), `${SOLR}/select`, params);
  $("ex-summary").innerHTML = "";
  $("ex-json").textContent = "Loading...";

  try {
    const data = await solrFetch(`${SOLR}/select?${params}`);
    $("ex-summary").innerHTML =
      `<div class="stat"><span>numFound</span><b>${fmtNum(data.response.numFound)}</b></div>` +
      `<div class="stat"><span>QTime</span><b>${data.responseHeader.QTime} ms</b></div>`;
    $("ex-json").textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    $("ex-json").textContent = `Error: ${err.message}`;
  }
}

/* ---------------- synonyms tab ---------------- */

const SYN_PATH = `${SOLR}/schema/analysis/synonyms/retail`;

function synMessage(text, ok = true) {
  $("syn-msg").className = `msg ${ok ? "ok" : "error"}`;
  $("syn-msg").textContent = text;
}

async function reloadCollection() {
  try {
    await solrFetch(`/solr/admin/collections?action=RELOAD&name=${COLLECTION}`);
  } catch {
    await solrFetch(`/solr/admin/cores?action=RELOAD&core=${COLLECTION}`);
  }
}

async function loadSynonyms() {
  try {
    const data = await solrFetch(SYN_PATH);
    const map = data.synonymMappings?.managedMap || {};
    const terms = Object.keys(map).sort();
    $("syn-list").innerHTML = terms.length
      ? terms.map((t) => `
          <tr>
            <td><b>${escapeHtml(t)}</b></td>
            <td>${map[t].map(escapeHtml).join(", ")}</td>
            <td><button type="button" class="danger small" data-term="${escapeHtml(t)}">Delete</button></td>
          </tr>`).join("")
      : `<tr><td colspan="3">No synonyms yet.</td></tr>`;
  } catch (err) {
    $("syn-list").innerHTML = `<tr><td colspan="3">Error: ${escapeHtml(err.message)}</td></tr>`;
  }
}

async function addSynonyms() {
  const words = $("syn-words").value.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
  if (words.length < 2) { synMessage("Enter at least two comma-separated words.", false); return; }

  synMessage("Saving and reloading collection...");
  try {
    await solrFetch(SYN_PATH, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(words),
    });
    await reloadCollection();
    synMessage(`Added [${words.join(", ")}] and reloaded "${COLLECTION}".`);
    $("syn-words").value = "";
    loadSynonyms();
  } catch (err) {
    synMessage(`Error: ${err.message}`, false);
  }
}

async function deleteSynonym(term) {
  try {
    await solrFetch(`${SYN_PATH}/${encodeURIComponent(term)}`, { method: "DELETE" });
    await reloadCollection();
    synMessage(`Removed "${term}" and reloaded "${COLLECTION}".`);
    loadSynonyms();
  } catch (err) {
    synMessage(`Error: ${err.message}`, false);
  }
}

async function testWord() {
  const word = $("syn-test").value.trim();
  if (!word) return;
  $("syn-test-result").textContent = "...";
  try {
    const params = toParams([["q", `Description:${word}`], ["rows", "0"]]);
    const data = await solrFetch(`${SOLR}/select?${params}`);
    $("syn-test-result").textContent = `"${word}": ${fmtNum(data.response.numFound)} results`;
  } catch (err) {
    $("syn-test-result").textContent = `Error: ${err.message}`;
  }
}

/* ---------------- wiring ---------------- */

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${tab.dataset.tab}`));
    if (tab.dataset.tab === "synonyms") loadSynonyms();
  });
});

$("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  readForm();
  state.page = 0;
  search();
});

$("apply").addEventListener("click", () => { readForm(); state.page = 0; search(); });
$("reset").addEventListener("click", resetForm);
["sort", "boost-country"].forEach((id) => $(id).addEventListener("change", () => { readForm(); state.page = 0; search(); }));
document.querySelectorAll("input[name=cancelled]").forEach((r) =>
  r.addEventListener("change", () => { readForm(); state.page = 0; search(); }));

$("country-facets").addEventListener("click", (e) => {
  const el = e.target.closest(".facet");
  if (!el) return;
  const c = el.dataset.country;
  state.country = state.country === c ? null : c;
  readForm();
  state.page = 0;
  search();
});

$("prev").addEventListener("click", () => { state.page--; search(); });
$("next").addEventListener("click", () => { state.page++; search(); });

$("example-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".example");
  if (btn) runExample(Number(btn.dataset.index));
});

$("syn-add").addEventListener("click", addSynonyms);
$("syn-refresh").addEventListener("click", loadSynonyms);
$("syn-test-btn").addEventListener("click", testWord);
$("syn-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-term]");
  if (btn) deleteSynonym(btn.dataset.term);
});

renderExampleList();
search();
