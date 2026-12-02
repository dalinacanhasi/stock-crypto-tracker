/* BEGIN Adea Krasniqi. */
const WATCH_KEY = "tracker-watchlist-v2";
const COMPARE_KEY = "tracker-compare-v2";

const lists = {
  watchlist: loadList(WATCH_KEY, []),
  compare: loadList(COMPARE_KEY, [
    { type: "crypto", id: "bitcoin", symbol: "btc", name: "Bitcoin" },
    { type: "crypto", id: "ethereum", symbol: "eth", name: "Ethereum" },
    { type: "crypto", id: "solana", symbol: "sol", name: "Solana" },
    { type: "stock", id: "AAPL", symbol: "aapl", name: "Apple Inc." }
  ])
};
const storageKeys = { watchlist: WATCH_KEY, compare: COMPARE_KEY };
let refreshTimer = null;

const watchButton = document.getElementById("watchButton");
const compareButton = document.getElementById("compareButton");
const watchList = document.getElementById("watchList");
const watchEmpty = document.getElementById("watchEmpty");
const compareBody = document.getElementById("compareBody");
const compareEmpty = document.getElementById("compareEmpty");
const refreshInterval = document.getElementById("refreshInterval");
const refreshToggle = document.getElementById("refreshToggle");
const refreshNow = document.getElementById("refreshNow");
const lastUpdated = document.getElementById("lastUpdated");

function loadList(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.filter((item) => providers[item.type]) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveList(name) {
  try {
    localStorage.setItem(storageKeys[name], JSON.stringify(lists[name]));
  } catch (error) {
    return;
  }
}

function sameAsset(a, b) {
  return a.type === b.type && a.id === b.id;
}

function inList(name, asset) {
  return lists[name].some((item) => sameAsset(item, asset));
}

function updateListButtons() {
  const asset = appState.asset;
  if (!asset) {
    return;
  }
  const watched = inList("watchlist", asset);
  watchButton.className = watched ? "btn btn-warning btn-sm" : "btn btn-outline-warning btn-sm";
  watchButton.innerHTML = watched
    ? '<i class="bi bi-star-fill" aria-hidden="true"></i> <span>In watchlist</span>'
    : '<i class="bi bi-star" aria-hidden="true"></i> <span>Add to watchlist</span>';
  const compared = inList("compare", asset);
  compareButton.className = compared ? "btn btn-primary btn-sm" : "btn btn-outline-primary btn-sm";
  compareButton.innerHTML = compared
    ? '<i class="bi bi-check-square" aria-hidden="true"></i> <span>Comparing</span>'
    : '<i class="bi bi-plus-square" aria-hidden="true"></i> <span>Compare</span>';
}

function toggleCurrent(name) {
  const asset = appState.asset;
  if (!asset) {
    return;
  }
  lists[name] = inList(name, asset)
    ? lists[name].filter((item) => !sameAsset(item, asset))
    : [...lists[name], { type: asset.type, id: asset.id, symbol: asset.symbol, name: asset.name }];
  saveList(name);
  updateListButtons();
  refreshLists();
}

function removeItem(name, asset) {
  lists[name] = lists[name].filter((item) => !sameAsset(item, asset));
  saveList(name);
  updateListButtons();
  refreshLists();
}

function openAsset(asset) {
  selectType(asset.type);
  searchInput.value = asset.symbol.toUpperCase();
  return withFeedback(() => loadAsset({ ...asset }));
}

function assetLabel(item, quote) {
  const wrap = document.createElement("span");
  wrap.className = "d-inline-flex align-items-center gap-2";
  if (quote && quote.image) {
    const img = document.createElement("img");
    img.src = quote.image;
    img.alt = "";
    img.className = "asset-icon rounded-circle";
    wrap.append(img);
  }
  const text = document.createElement("span");
  const name = document.createElement("span");
  name.className = "d-block";
  name.textContent = item.name;
  const symbol = document.createElement("small");
  symbol.className = "text-body-secondary";
  symbol.textContent = item.symbol.toUpperCase();
  text.append(name, symbol);
  wrap.append(text);
  return wrap;
}

function removeButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-sm btn-outline-danger";
  button.setAttribute("aria-label", label);
  button.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    onClick();
  });
  return button;
}

function quoteKey(item) {
  return item.type + ":" + item.id;
}

function renderWatchlist(quotes) {
  watchEmpty.classList.toggle("d-none", lists.watchlist.length > 0);
  watchList.replaceChildren(...lists.watchlist.map((item) => {
    const quote = quotes[quoteKey(item)];
    const row = document.createElement("li");
    row.className = "list-group-item list-group-item-action asset-link d-flex align-items-center gap-2 px-0";
    row.tabIndex = 0;
    row.addEventListener("click", () => openAsset(item));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        openAsset(item);
      }
    });
    const label = assetLabel(item, quote);
    label.classList.add("me-auto");
    const price = document.createElement("div");
    price.className = "text-end small";
    const amount = document.createElement("div");
    amount.className = "fw-semibold";
    amount.textContent = quote ? formatPrice(quote.price) : "–";
    const change = document.createElement("div");
    change.append(changeNode(quote ? quote.percent : null));
    price.append(amount, change);
    row.append(label, price, removeButton("Remove " + item.name + " from watchlist", () => removeItem("watchlist", item)));
    return row;
  }));
}

function tableCell(content, className) {
  const cell = document.createElement("td");
  cell.className = className || "";
  cell.append(content);
  return cell;
}

function renderCompare(quotes) {
  compareEmpty.classList.toggle("d-none", lists.compare.length > 0);
  compareBody.replaceChildren(...lists.compare.map((item) => {
    const quote = quotes[quoteKey(item)];
    const row = document.createElement("tr");
    row.className = "asset-link";
    row.addEventListener("click", () => openAsset(item));
    row.append(
      tableCell(assetLabel(item, quote)),
      tableCell(providers[item.type].label, "d-none d-sm-table-cell"),
      tableCell(quote ? formatPrice(quote.price) : "–", "text-end fw-semibold"),
      tableCell(changeNode(quote ? quote.percent : null, quote ? quote.change : null), "text-end"),
      tableCell(removeButton("Remove " + item.name + " from comparison", () => removeItem("compare", item)), "text-end")
    );
    return row;
  }));
}

async function refreshLists() {
  const all = [...lists.watchlist, ...lists.compare];
  const byType = {};
  all.forEach((item) => {
    byType[item.type] = byType[item.type] || [];
    if (!byType[item.type].some((other) => other.id === item.id)) {
      byType[item.type].push(item);
    }
  });
  const types = Object.keys(byType);
  const results = await Promise.allSettled(types.map((type) => providers[type].quotes(byType[type])));
  const quotes = {};
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      Object.entries(result.value).forEach(([id, quote]) => {
        quotes[types[index] + ":" + id] = quote;
      });
    } else {
      showAlert(errorMessage(result.reason), "warning");
    }
  });
  renderWatchlist(quotes);
  renderCompare(quotes);
}

function stampUpdated() {
  lastUpdated.textContent = "Last updated " + new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

async function refreshAll() {
  const tasks = [refreshLists()];
  if (appState.asset) {
    tasks.push(withFeedback(() => loadAsset(appState.asset)));
  }
  await Promise.all(tasks);
  stampUpdated();
}

function setRefreshButton(running) {
  refreshToggle.className = running ? "btn btn-danger" : "btn btn-success";
  refreshToggle.innerHTML = running
    ? '<i class="bi bi-stop-fill" aria-hidden="true"></i> <span>Stop</span>'
    : '<i class="bi bi-play-fill" aria-hidden="true"></i> <span>Start</span>';
}

function startAutoRefresh() {
  stopAutoRefresh();
  refreshTimer = setInterval(refreshAll, Number(refreshInterval.value) * 60 * 1000);
  setRefreshButton(true);
}

function stopAutoRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = null;
  setRefreshButton(false);
}

watchButton.addEventListener("click", () => toggleCurrent("watchlist"));
compareButton.addEventListener("click", () => toggleCurrent("compare"));
refreshNow.addEventListener("click", refreshAll);
refreshToggle.addEventListener("click", () => {
  if (refreshTimer) {
    stopAutoRefresh();
  } else {
    startAutoRefresh();
  }
});
refreshInterval.addEventListener("change", () => {
  if (refreshTimer) {
    startAutoRefresh();
  }
});
/* END Adea Krasniqi. */
