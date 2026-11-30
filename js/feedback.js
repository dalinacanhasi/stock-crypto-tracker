/* BEGIN Elisa Braha. */
class TrackerError extends Error {}

const Errors = {
  emptyInput() {
    return new TrackerError("Please type a symbol, for example BTC or AAPL.");
  },
  badInput(text) {
    return new TrackerError("\"" + text + "\" is not a valid symbol. Use letters and numbers only.");
  },
  invalidSymbol(symbol) {
    return new TrackerError("No match was found for \"" + symbol.toUpperCase() + "\". Check the symbol and the market type, then try again.");
  },
  noData(symbol) {
    return new TrackerError("No data was returned for \"" + symbol.toUpperCase() + "\". Try again later or pick another symbol.");
  },
  network(source) {
    return new TrackerError("Network error: could not reach " + source + ". Check your internet connection and try again.");
  },
  rateLimit(source) {
    return new TrackerError(source + "'s free API limit was reached. Please wait a minute and try again.");
  },
  api(source, status) {
    return new TrackerError(source + " returned an error (" + status + "). Please try again later.");
  }
};

async function fetchJSON(url, source) {
  let response;
  try {
    response = await fetch(url, { headers: { accept: "application/json" } });
  } catch (error) {
    throw Errors.network(source);
  }
  if (response.status === 429) {
    throw Errors.rateLimit(source);
  }
  if (!response.ok) {
    throw Errors.api(source, response.status);
  }
  try {
    return await response.json();
  } catch (error) {
    throw Errors.api(source, "unreadable response");
  }
}

function errorMessage(error) {
  return error instanceof TrackerError ? error.message : "Something went wrong. Please try again.";
}

const alertArea = document.getElementById("alertArea");
const searchButton = document.getElementById("searchButton");

function showAlert(message, type = "danger") {
  const box = document.createElement("div");
  box.className = "alert alert-" + type + " alert-dismissible fade show mb-0";
  box.setAttribute("role", "alert");
  const icon = document.createElement("i");
  icon.className = type === "danger" ? "bi bi-exclamation-octagon me-2" : "bi bi-exclamation-triangle me-2";
  icon.setAttribute("aria-hidden", "true");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn-close";
  close.setAttribute("data-bs-dismiss", "alert");
  close.setAttribute("aria-label", "Close");
  box.append(icon, message, close);
  alertArea.replaceChildren(box);
}

function clearAlert() {
  alertArea.replaceChildren();
}

function setLoading(loading) {
  searchButton.disabled = loading;
  searchButton.innerHTML = loading
    ? '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Loading'
    : '<i class="bi bi-search" aria-hidden="true"></i> Search';
}

async function withFeedback(task) {
  clearAlert();
  setLoading(true);
  try {
    await task();
    return true;
  } catch (error) {
    showAlert(errorMessage(error));
    return false;
  } finally {
    setLoading(false);
  }
}
/* END Elisa Braha. */
