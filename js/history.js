/* BEGIN Elisa Braha. */
const historyCanvas = document.getElementById("historyChart");
const historyEmpty = document.getElementById("historyEmpty");
const historyTable = document.getElementById("historyTable");
const histStart = document.getElementById("histStart");
const histHigh = document.getElementById("histHigh");
const histLow = document.getElementById("histLow");
const histChange = document.getElementById("histChange");

let priceChart = null;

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

function themeColor(name, fallback) {
  const value = getComputedStyle(document.body).getPropertyValue(name).trim();
  return value || fallback;
}

function chartTheme() {
  return {
    grid: themeColor("--bs-border-color", "#dee2e6"),
    tick: themeColor("--bs-secondary-color", "#6c757d")
  };
}

function clearHistory(message) {
  [histStart, histHigh, histLow, histChange].forEach((box) => {
    box.textContent = "–";
  });
  if (priceChart) {
    priceChart.destroy();
    priceChart = null;
  }
  historyCanvas.classList.add("d-none");
  historyEmpty.classList.remove("d-none");
  historyEmpty.textContent = message;
  historyTable.textContent = "";
}

function drawChart(labels, prices, rising) {
  const theme = chartTheme();
  const line = rising ? "#198754" : "#dc3545";
  const fill = rising ? "rgba(25, 135, 84, 0.16)" : "rgba(220, 53, 69, 0.16)";

  if (priceChart) {
    priceChart.destroy();
  }

  priceChart = new Chart(historyCanvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        data: prices,
        borderColor: line,
        backgroundColor: fill,
        borderWidth: 2,
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: line
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (item) => formatPrice(item.parsed.y)
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.tick, maxRotation: 0, autoSkip: true, maxTicksLimit: 7 }
        },
        y: {
          grid: { color: theme.grid },
          border: { display: false },
          ticks: {
            color: theme.tick,
            callback: (value) => formatPrice(value)
          }
        }
      }
    }
  });
}

function restyleChart() {
  if (!priceChart) {
    return;
  }
  const theme = chartTheme();
  priceChart.options.scales.x.ticks.color = theme.tick;
  priceChart.options.scales.y.ticks.color = theme.tick;
  priceChart.options.scales.y.grid.color = theme.grid;
  priceChart.update("none");
}

function renderHistory(points) {
  if (points.length < 2) {
    clearHistory("No price history is available for this symbol.");
    return;
  }

  const prices = points.map((point) => point.price);
  const labels = points.map((point) => formatTime(point.time));
  const first = prices[0];
  const last = prices[prices.length - 1];

  histStart.textContent = formatPrice(first);
  histHigh.textContent = formatPrice(Math.max(...prices));
  histLow.textContent = formatPrice(Math.min(...prices));
  histChange.replaceChildren(changeNode(((last - first) / first) * 100, last - first));

  historyCanvas.classList.remove("d-none");
  historyEmpty.classList.add("d-none");
  historyTable.textContent = points
    .map((point, index) => formatTime(point.time) + ": " + formatPrice(prices[index]))
    .join(". ");

  drawChart(labels, prices, last >= first);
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
