/* BEGIN Elisa Braha. */
const historyCanvas = document.getElementById("historyChart");
const historyMessage = document.getElementById("historyMessage");
const histStart = document.getElementById("histStart");
const histHigh = document.getElementById("histHigh");
const histLow = document.getElementById("histLow");
const histChange = document.getElementById("histChange");
let historyChart = null;

function samplePoints(points, range) {
  const groups = new Map();
  points.forEach((point) => {
    const time = point.time;
    const key = range === 1
      ? time.toDateString() + " " + time.getHours()
      : time.toDateString() + " " + Math.floor(time.getHours() / 6);
    groups.set(key, point);
  });
  return [...groups.values()];
}

function formatTime(time) {
  const options = appState.range === 1
    ? { hour: "2-digit", minute: "2-digit" }
    : { month: "short", day: "numeric" };
  return time.toLocaleString("en-US", options);
}

function chartColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    text: styles.getPropertyValue("--bs-secondary-color").trim(),
    grid: styles.getPropertyValue("--bs-border-color-translucent").trim()
  };
}

function destroyChart() {
  if (historyChart) {
    historyChart.destroy();
    historyChart = null;
  }
}

function clearHistory(message) {
  [histStart, histHigh, histLow, histChange].forEach((box) => {
    box.textContent = "–";
  });
  destroyChart();
  historyMessage.textContent = message;
  historyMessage.classList.remove("d-none");
}

function renderHistory(points) {
  if (points.length < 2) {
    clearHistory("No price history is available for this symbol.");
    return;
  }
  if (typeof Chart === "undefined") {
    clearHistory("The chart library could not be loaded. Check your internet connection.");
    return;
  }
  const prices = points.map((point) => point.price);
  const first = prices[0];
  const last = prices[prices.length - 1];
  histStart.textContent = formatPrice(first);
  histHigh.textContent = formatPrice(Math.max(...prices));
  histLow.textContent = formatPrice(Math.min(...prices));
  histChange.replaceChildren(changeNode(((last - first) / first) * 100, last - first));
  historyMessage.classList.add("d-none");

  const lineColor = last >= first ? "#198754" : "#dc3545";
  const colors = chartColors();
  destroyChart();
  historyChart = new Chart(historyCanvas, {
    type: "line",
    data: {
      labels: points.map((point) => formatTime(point.time)),
      datasets: [{
        label: "Price (USD)",
        data: prices,
        borderColor: lineColor,
        backgroundColor: lineColor + "22",
        fill: true,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (context) => formatPrice(context.parsed.y) } }
      },
      scales: {
        x: { ticks: { color: colors.text, maxTicksLimit: 7, maxRotation: 0 }, grid: { color: colors.grid } },
        y: { ticks: { color: colors.text, callback: (value) => formatPrice(value) }, grid: { color: colors.grid } }
      }
    }
  });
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

document.addEventListener("themechange", () => {
  if (!historyChart) {
    return;
  }
  const colors = chartColors();
  ["x", "y"].forEach((axis) => {
    historyChart.options.scales[axis].ticks.color = colors.text;
    historyChart.options.scales[axis].grid.color = colors.grid;
  });
  historyChart.update();
});
/* END Elisa Braha. */
