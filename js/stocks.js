/* BEGIN Amela Kajtazi. */
const TWELVE_DATA_BASE = "https://api.twelvedata.com";
const TWELVE_DATA_KEY = "047e5538b2404670843eaf20d348ee89";
const HAS_TWELVE_DATA_KEY = TWELVE_DATA_KEY !== "047e5538b2404670843eaf20d348ee89";

async function twelveData(endpoint, params, symbol) {
  if (!HAS_TWELVE_DATA_KEY) {
    throw new TrackerError("Stock search needs a Twelve Data API key. Add your key in js/stocks.js.");
  }
  const query = new URLSearchParams({ ...params, apikey: TWELVE_DATA_KEY });
  const data = await fetchJSON(TWELVE_DATA_BASE + endpoint + "?" + query, "Twelve Data");
  if (data.status === "error") {
    if (data.code === 429) {
      throw Errors.rateLimit("Twelve Data");
    }
    if (data.code === 400 || data.code === 404) {
      throw Errors.invalidSymbol(symbol);
    }
    throw Errors.api("Twelve Data", data.code);
  }
  return data;
}

function toNumber(value) {
  const number = parseFloat(value);
  return Number.isFinite(number) ? number : null;
}

function toStockQuote(data) {
  const market = data.is_market_open ? "Market open." : "Market closed, showing the last close.";
  return {
    name: data.name || data.symbol,
    image: "",
    price: toNumber(data.close),
    change: toNumber(data.change),
    percent: toNumber(data.percent_change),
    note: "Change since the previous close on " + (data.exchange || "the exchange") + ". " + market,
    stats: [
      ["Day high", formatPrice(toNumber(data.high))],
      ["Day low", formatPrice(toNumber(data.low))],
      ["Previous close", formatPrice(toNumber(data.previous_close))],
      ["Volume", formatCompact(toNumber(data.volume))]
    ]
  };
}

function parseStockTime(text) {
  return new Date(text.includes(" ") ? text.replace(" ", "T") : text + "T00:00:00");
}

providers.stock = {
  label: "Stock",

  async find(query) {
    const symbol = query.trim().toUpperCase();
    if (!symbol) {
      throw Errors.emptyInput();
    }
    if (!/^[A-Z][A-Z0-9.\-]{0,9}$/.test(symbol)) {
      throw Errors.badInput(query.trim());
    }
    return { type: "stock", id: symbol, symbol: symbol.toLowerCase(), name: symbol };
  },

  async quote(asset) {
    const data = await twelveData("/quote", { symbol: asset.id }, asset.id);
    if (toNumber(data.close) === null) {
      throw Errors.noData(asset.id);
    }
    return toStockQuote(data);
  },

  async quotes(assets) {
    if (!HAS_TWELVE_DATA_KEY) {
      return {};
    }
    const symbols = assets.map((asset) => asset.id);
    const data = await twelveData("/quote", { symbol: symbols.join(",") }, symbols.join(", "));
    const bySymbol = data.symbol ? { [data.symbol]: data } : data;
    const result = {};
    symbols.forEach((symbol) => {
      const item = bySymbol[symbol];
      if (item && item.status !== "error" && toNumber(item.close) !== null) {
        result[symbol] = toStockQuote(item);
      }
    });
    return result;
  },

  async history(asset, days) {
    const params = days === 1
      ? { symbol: asset.id, interval: "15min", outputsize: 26 }
      : { symbol: asset.id, interval: "1h", outputsize: 35 };
    const data = await twelveData("/time_series", params, asset.id);
    const values = Array.isArray(data.values) ? data.values : [];
    if (values.length === 0) {
      throw Errors.noData(asset.id);
    }
    return values
      .map((value) => ({ time: parseStockTime(value.datetime), price: toNumber(value.close) }))
      .filter((point) => point.price !== null)
      .reverse();
  }
};
/* END Amela Kajtazi. */
