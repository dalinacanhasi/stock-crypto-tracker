/* BEGIN Dalina Canhasi. */
const appState = {
  asset: null,
  range: 7
};

const providers = {};

const THEME_KEY = "tracker-theme";
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  const dark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.innerHTML = dark
    ? '<i class="bi bi-sun" aria-hidden="true"></i> <span>Light mode</span>'
    : '<i class="bi bi-moon-stars" aria-hidden="true"></i> <span>Dark mode</span>';
  document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

function savedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
  } catch (error) {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    return;
  }
});

applyTheme(savedTheme());

document.addEventListener("DOMContentLoaded", () => {
  refreshLists();
  openAsset({ type: "crypto", id: "bitcoin", symbol: "btc", name: "Bitcoin" });
});
/* END Dalina Canhasi. */
