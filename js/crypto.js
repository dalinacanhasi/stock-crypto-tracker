/* BEGIN Diella Doli. */
const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

function coinGecko(path) {
  return fetchJSON(COINGECKO_BASE + path, "CoinGecko");
}

function toCryptoQuote(market) {
  return {
    name: market.name,
    image: market.image,
    price: market.current_price,
    change: market.price_change_24h,
    percent: market.price_change_percentage_24h,
    note: "Change over the last 24 hours, in US dollars.",
    stats: [
      ["24h high", formatPrice(market.high_24h)],
      ["24h low", formatPrice(market.low_24h)],
      ["Market cap", formatCompact(market.market_cap)],
      ["24h volume", formatCompact(market.total_volume)]
    ]
  };
}

async function fetchCoinMarkets(ids) {
  const data = await coinGecko("/coins/markets?vs_currency=usd&ids=" + encodeURIComponent(ids.join(",")));
  return Array.isArray(data) ? data : [];
}

providers.crypto = {
  label: "Crypto",

  async find(query) {
    const term = query.trim().toLowerCase();
    if (!term) {
      throw Errors.emptyInput();
    }
    if (!/^[a-z0-9.\-]{1,30}$/.test(term)) {
      throw Errors.badInput(query.trim());
    }
    const data = await coinGecko("/search?query=" + encodeURIComponent(term));
    const coins = Array.isArray(data.coins) ? data.coins : [];
    const match = coins.find((coin) => coin.symbol.toLowerCase() === term)
      || coins.find((coin) => coin.id === term)
      || coins.find((coin) => coin.name.toLowerCase() === term);
    if (!match) {
      throw Errors.invalidSymbol(term);
    }
    return { type: "crypto", id: match.id, symbol: match.symbol.toLowerCase(), name: match.name };
  },

  async quote(asset) {
    const markets = await fetchCoinMarkets([asset.id]);
    if (markets.length === 0 || markets[0].current_price === null) {
      throw Errors.noData(asset.symbol);
    }
    return toCryptoQuote(markets[0]);
  },

  async quotes(assets) {
    const markets = await fetchCoinMarkets(assets.map((asset) => asset.id));
    return Object.fromEntries(markets.map((market) => [market.id, toCryptoQuote(market)]));
  },

  async history(asset, days) {
    const data = await coinGecko("/coins/" + encodeURIComponent(asset.id) + "/market_chart?vs_currency=usd&days=" + days);
    const prices = Array.isArray(data.prices) ? data.prices : [];
    if (prices.length === 0) {
      throw Errors.noData(asset.symbol);
    }
    return samplePoints(prices.map((point) => ({ time: new Date(point[0]), price: point[1] })), days);
  }
};
/* END Diella Doli. */
