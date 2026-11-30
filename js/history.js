/* BEGIN Elisa Braha. */
const historyBody = document.getElementById("historyBody");
const histStart = document.getElementById("histStart");
const histHigh = document.getElementById("histHigh");
const histLow = document.getElementById("histLow");
const histChange = document.getElementById("histChange");

function samplePoints(points, range) {
  const groups = new Map();
  points.forEach((point) => {
    const time = point.time;
    const key = range === 1
      ? time.toDateString() + " " + time.getHours()
      : time.toDateString();
    groups.set(key, point);
  });
  return [...groups.values()];
}

function formatTime(time) {
  const options = appState.range === 1
    ? { weekday: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "short", month: "short", day: "numeric" };
  return time.toLocaleString("en-US", options);
}

function clearHistory(message) {
  [histStart, histHigh, histLow, histChange].forEach((box) => {
    box.textContent = "–";
  });
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 3;
  cell.className = "text-body-secondary";
  cell.textContent = message;
  row.append(cell);
  historyBody.replaceChildren(row);
}

function renderHistory(points) {
  if (points.length < 2) {
    clearHistory("No price history is available for this symbol.");
    return;
  }
  const prices = points.map((point) => point.price);
  const first = prices[0];
  const last = prices[prices.length - 1];
  histStart.textContent = formatPrice(first);
  histHigh.textContent = formatPrice(Math.max(...prices));
  histLow.textContent = formatPrice(Math.min(...prices));
  histChange.replaceChildren(changeNode(((last - first) / first) * 100, last - first));

  const rows = points.map((point, index) => {
    const row = document.createElement("tr");
    const time = document.createElement("td");
    time.textContent = formatTime(point.time);
    const price = document.createElement("td");
    price.className = "text-end";
    price.textContent = formatPrice(point.price);
    const change = document.createElement("td");
    change.className = "text-end";
    if (index === 0) {
      change.textContent = "–";
    } else {
      const previous = points[index - 1].price;
      change.append(changeNode(((point.price - previous) / previous) * 100));
    }
    row.append(time, price, change);
    return row;
  });
  historyBody.replaceChildren(...rows.reverse());
}

async function loadHistory(asset) {
  try {
    renderHistory(await providers[asset.type].history(asset, appState.range));
  } catch (error) {
    clearHistory(errorMessage(error));
  }
}

document.querySelectorAll("input[name='range']").forEach((radio) => {
  radio.addEventListener("change", () => {
    appState.range = Number(radio.value);
    if (appState.asset) {
      loadHistory(appState.asset);
    }
  });
});
/* END Elisa Braha. */
