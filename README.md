# stock-crypto-tracker
Final Project, Client Programming Course, RIT Kosovo, Fall 2026

Group B: Real-Time Stock & Crypto Tracker. Open `index.html` in a browser, or publish the folder with GitHub Pages.

| Member | Part | Files |
| --- | --- | --- |
| Dalina Canhasi | App shell: navbar, footer, Bootstrap grid, dark mode | `index.html` (shell), `js/app.js` |
| Diella Doli | Crypto search with CoinGecko, current price, change value and percent | `js/crypto.js`, `js/search.js` |
| Amela Kajtazi | Stock search with Twelve Data, current price, change value and percent | `js/stocks.js` |
| Elisa Braha | Price history line chart (Chart.js) and error handling (alerts, spinner) | `js/history.js`, `js/feedback.js` |
| Adea Krasniqi | Watchlist, comparison table, auto-refresh | `js/lists.js` |

## API keys

Crypto data comes from the CoinGecko public API, which needs no key.

Stock data comes from Twelve Data, which does. The key is set in `js/stocks.js`:

```js
const TWELVE_DATA_KEY = "YOUR_TWELVE_DATA_KEY";
```

A key used by a page that runs in the browser cannot be hidden: the browser has to
send it to the API, so anyone can read it in the page source or the network panel.
Hiding it would need a server to hold the key and forward the requests, which is
outside the scope of a client-side project. The key in this repository is therefore
a free Twelve Data student key with no billing attached, and it is revoked after
the project has been graded.

Twelve Data's free tier allows 8 API credits per minute, and each symbol counts as
one credit. Leaving auto-refresh on the shortest interval with several stocks in the
comparison table can reach that limit, which the page reports as a rate-limit message.
