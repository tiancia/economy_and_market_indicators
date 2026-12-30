const search = document.querySelector("#term-search");
const clearSearch = document.querySelector("#clear-search");
const searchKey = document.querySelector("#search-key");
const browseBar = document.querySelector(".browse-bar");
const filters = document.querySelector(".filters");
const languages = document.querySelector(".languages");
const catalog = document.querySelector("#catalog");
const entries = document.querySelector("#entries");
const title = document.querySelector("#catalog-title");
const count = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const template = document.querySelector("#term-template");
let activeCategory = "all";
const languageKey = "indicator-handbook.language";
let language = "zh-CN";
try {
  if (localStorage.getItem(languageKey) === "en") language = "en";
} catch {
  // Some browsers disable storage for local files.
}

function normalize(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, "");
}

function createEntry(term, category) {
  const element = template.content.firstElementChild.cloneNode(true);
  element.querySelector(".source").href = sources[term.source].url;

  // Index both editions once so switching languages preserves the result set.
  const names = [category.name, category.id, category.english,
    term.name, term.english, term.symbol || "", ...(term.aliases || "").split(/\s+/)];
  const shortNames = new Set(names.map(normalize));
  for (const word of names.join(" ").toLowerCase().match(/[a-z0-9]+/g) || []) {
    shortNames.add(word);
  }
  // Keep English prose split into words so “periods of rising” cannot match SOFR.
  const prose = [term.en.question, term.en.meaning].join(" ").split(/\s+/);
  const searchable = [...names, term.question, term.meaning, term.unit, term.en.unit, ...prose].map(normalize);
  return { element, term, shortNames, searchable };
}

function translateEntry({ element, term }) {
  const english = language === "en";
  const fields = english
    ? { ...term.en, name: term.english, otherName: term.name, symbol: term.symbol }
    : { ...term, otherName: term.english };
  for (const field of element.querySelectorAll("[data-field]")) {
    const value = fields[field.dataset.field];
    field.hidden = !value;
    field.textContent = value || "";
  }
  element.querySelector(".other-name").lang = english ? "zh-CN" : "en";
  const source = sources[term.source];
  element.querySelector(".source").textContent = english ? source.english : source.label;
}

const groups = categories.map((category) => {
  const section = document.createElement("section");
  section.className = "category-section";
  const header = document.createElement("div");
  header.className = "group-heading";
  const heading = document.createElement("h3");
  heading.id = "group-" + category.id;
  heading.textContent = category.name;
  heading.dataset.en = category.english;
  section.setAttribute("aria-labelledby", heading.id);
  header.append(heading);
  for (const [label, translation] of [["计算口径", "Calculation"], ["单位", "Unit"]]) {
    const column = document.createElement("span");
    column.textContent = label;
    column.dataset.en = translation;
    header.append(column);
  }
  section.append(header);
  const rows = category.terms.map((term) => createEntry(term, category));
  section.append(...rows.map((row) => row.element));
  entries.append(section);
  return { category, section, rows };
});

function addFilter(id, label, translation) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.category = id;
  button.setAttribute("aria-controls", "entries");
  button.textContent = label;
  button.dataset.en = translation;
  button.addEventListener("click", () => {
    const scrolledPastStart = catalog.getBoundingClientRect().top < browseBar.getBoundingClientRect().bottom;
    activeCategory = id;
    updateResults();
    if (scrolledPastStart) catalog.scrollIntoView({ block: "start" });
  });
  filters.append(button);
}

function updateResults() {
  const tokens = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  let total = 0;
  let selectedName = "";
  for (const { category, section, rows } of groups) {
    const inCategory = activeCategory === "all" || activeCategory === category.id;
    if (activeCategory === category.id) selectedName = language === "en" ? category.english : category.name;
    let matches = 0;
    for (const row of rows) {
      const visible = inCategory && tokens.every((token) => {
        // 短缩写按完整词匹配，以免 PE 也命中 expense。
        if (/^[a-z0-9]{1,3}$/.test(token)) return row.shortNames.has(token);
        return row.searchable.some((value) => value.includes(token));
      });
      row.element.hidden = !visible;
      if (visible) matches++;
    }
    section.hidden = !matches;
    total += matches;
  }
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
  }
  if (language === "en") {
    title.textContent = selectedName || "Indicator index";
    const noun = tokens.length ? (total === 1 ? "match" : "matches") : (total === 1 ? "entry" : "entries");
    count.textContent = total + " " + noun;
  } else {
    title.textContent = selectedName ? selectedName + "词条" : "指标索引";
    count.textContent = (tokens.length ? "找到 " : "共 ") + total + " 个词条";
  }
  emptyState.hidden = total !== 0;
  clearSearch.hidden = search.value.length === 0;
  searchKey.hidden = !clearSearch.hidden;
}

addFilter("all", "全部分类", "All");
for (const { category } of groups) {
  addFilter(category.id, category.name, category.shortEnglish || category.english);
}

function clearQuery() {
  search.value = "";
  updateResults();
  search.focus();
}

search.addEventListener("input", updateResults);
clearSearch.addEventListener("click", clearQuery);
document.querySelector("#reset-filters").addEventListener("click", () => {
  activeCategory = "all";
  clearQuery();
});
document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  catalog.focus({ preventScroll: true });
  catalog.scrollIntoView({ block: "start" });
});
document.addEventListener("keydown", (event) => {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === "/" && !event.target.matches("input, textarea, select, [contenteditable=true]")) {
    event.preventDefault();
    search.focus();
  } else if (event.key === "Escape" && event.target === search && search.value) {
    event.preventDefault();
    clearQuery();
  }
});

const price = document.querySelector("#bond-price");
const faceValue = Number(document.querySelector("#face-value").textContent);
const coupon = Number(document.querySelector("#annual-coupon").textContent);
document.querySelector("#coupon-rate").textContent = (coupon / faceValue * 100).toFixed(2);

function updateBondExample() {
  const marketPrice = price.valueAsNumber;
  const english = language === "en";
  const displayPrice = english ? "CNY " + marketPrice : marketPrice + " 元";
  document.querySelector("#price-value").value = displayPrice;
  document.querySelector("#current-yield").value = (coupon / marketPrice * 100).toFixed(2);
  document.querySelector("#coupon-division").textContent = coupon + " ÷ " + faceValue + (english ? " (face value)" : "（面值）");
  document.querySelector("#current-division").textContent = coupon + " ÷ " + marketPrice + (english ? " (price)" : "（市价）");
  price.setAttribute("aria-valuetext", displayPrice);
}

price.addEventListener("input", updateBondExample);
if (window.matchMedia("(max-width: 54rem)").matches) {
  document.querySelector("#bond-example").open = false;
}

// Capture Chinese labels after the template, groups and category buttons exist.
const labels = Array.from(document.querySelectorAll("[data-en]"), (element) => {
  const attr = element.dataset.attr;
  const original = attr ? element.getAttribute(attr) : element.textContent;
  return { element, attr, original };
});

function applyLanguage() {
  document.documentElement.lang = language;
  for (const { element, attr, original } of labels) {
    const value = language === "en" ? element.dataset.en : original;
    if (attr) element.setAttribute(attr, value);
    else element.textContent = value;
  }
  for (const button of languages.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  for (const { rows } of groups) rows.forEach(translateEntry);
  updateResults();
  updateBondExample();
}

function readingAnchor() {
  const bar = browseBar.getBoundingClientRect();
  if (bar.top !== 0) return null;
  const visible = Array.from(entries.querySelectorAll(".term:not([hidden])")).filter((row) => {
    const { top, bottom } = row.getBoundingClientRect();
    return bottom > bar.bottom && top < window.innerHeight;
  });
  return visible.find((row) => row.open) || visible.find((row) => row.getBoundingClientRect().top >= bar.bottom);
}

languages.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.lang === language) return;

  // Keep the open entry in view when translated rows wrap differently.
  const anchor = readingAnchor();
  const top = anchor?.getBoundingClientRect().top;
  language = button.lang;
  applyLanguage();
  if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top);
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // The current page still switches when preferences cannot be saved.
  }
});

languages.hidden = false;
applyLanguage();
