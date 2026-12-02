/* BEGIN Diella Doli. */
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const quickPicks = document.getElementById("quickPicks");
const pricePlaceholder = document.getElementById("pricePlaceholder");
const priceContent = document.getElementById("priceContent");
const assetImage = document.getElementById("assetImage");
const assetName = document.getElementById("assetName");
const assetSymbol = document.getElementById("assetSymbol");
const assetTypeBadge = document.getElementById("assetType");
const currentPrice = document.getElementById("currentPrice");
const priceChange = document.getElementById("priceChange");
const changeNote = document.getElementById("changeNote");
const priceStats = document.getElementById("priceStats");

function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function formatPrice(value) {
  if (!isNumber(value)) {
    return "–";
  }
  const digits = Math.abs(value) >= 1
    ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { maximumSignificantDigits: 4 };
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", ...digits }).format(value);
}

function formatCompact(value) {
  if (!isNumber(value)) {
    return "–";
  }
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);
}

function formatPercent(value) {
  return (value >= 0 ? "+" : "") + value.toFixed(2) + "%";
}

function changeNode(percent, amount) {
  const span = document.createElement("span");
  if (!isNumber(percent)) {
    span.textContent = "–";
    return span;
  }
  const up = percent >= 0;
  span.className = up ? "change-up" : "change-down";
  const icon = document.createElement("i");
  icon.className = up ? "bi bi-arrow-up" : "bi bi-arrow-down";
  icon.setAttribute("aria-hidden", "true");
  const words = document.createElement("span");
  words.className = "visually-hidden";
  words.textContent = up ? "Up " : "Down ";
  let text = formatPercent(percent);
  if (isNumber(amount)) {
    text = (amount >= 0 ? "+" : "−") + formatPrice(Math.abs(amount)) + " (" + text + ")";
  }
  span.append(icon, " ", words, text);
  return span;
}

function renderPrice(asset, quote) {
  pricePlaceholder.classList.add("d-none");
  priceContent.classList.remove("d-none");
  assetImage.classList.toggle("d-none", !quote.image);
  assetImage.src = quote.image || "data:,";
  assetImage.alt = quote.image ? quote.name + " logo" : "";
  assetName.textContent = quote.name;
  assetSymbol.textContent = asset.symbol.toUpperCase();
  assetTypeBadge.textContent = providers[asset.type].label;
  currentPrice.textContent = formatPrice(quote.price);
  priceChange.replaceChildren(changeNode(quote.percent, quote.change));
  changeNote.textContent = quote.note;
  priceStats.replaceChildren(...quote.stats.map(([label, value]) => {
    const col = document.createElement("div");
    col.className = "col";
    const box = document.createElement("div");
    box.className = "stat-box";
    const name = document.createElement("div");
    name.className = "small text-body-secondary";
    name.textContent = label;
    const amount = document.createElement("div");
    amount.className = "fw-semibold";
    amount.textContent = value;
    box.append(name, amount);
    col.append(box);
    return col;
  }));
}

async function loadAsset(asset) {
  const provider = providers[asset.type];
  const [quote, points] = await Promise.all([
    provider.quote(asset),
    provider.history(asset, appState.range).catch((error) => error)
  ]);
  asset.name = quote.name || asset.name;
  appState.asset = asset;
  renderPrice(asset, quote);
  if (points instanceof Error) {
    clearHistory(errorMessage(points));
  } else {
    renderHistory(points);
  }
  updateListButtons();
  stampUpdated();
}

const marketPlaceholders = {
  crypto: "e.g. BTC, ETH, SOL",
  stock: "e.g. AAPL, MSFT, NVDA"
};

function selectedType() {
  return document.querySelector("input[name='assetType']:checked").value;
}

function syncMarket() {
  const type = selectedType();
  searchInput.placeholder = marketPlaceholders[type];
  quickPicks.querySelectorAll("button[data-symbol]").forEach((button) => {
    button.classList.toggle("d-none", button.dataset.type !== type);
  });
}

function selectType(type) {
  document.getElementById(type === "stock" ? "typeStock" : "typeCrypto").checked = true;
  syncMarket();
}

function searchAsset(type, query) {
  return withFeedback(async () => {
    const asset = await providers[type].find(query);
    await loadAsset(asset);
    searchInput.value = asset.symbol.toUpperCase();
  });
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchAsset(selectedType(), searchInput.value);
});

document.querySelectorAll("input[name='assetType']").forEach((radio) => {
  radio.addEventListener("change", () => {
    syncMarket();
    clearAlert();
    const typed = searchInput.value.trim();
    if (typed) {
      searchAsset(selectedType(), typed);
    } else {
      searchInput.focus();
    }
  });
});

quickPicks.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-symbol]");
  if (button) {
    selectType(button.dataset.type);
    clearAlert();
    searchInput.value = button.dataset.symbol.toUpperCase();
    searchAsset(button.dataset.type, button.dataset.symbol);
  }
});

syncMarket();
/* END Diella Doli. */
