export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.TWELVEDATA_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "TWELVEDATA_API_KEY belum dipasang di Vercel Environment Variables." });

  const symbol = String(req.query.symbol || "XAU/USD");
  if (symbol !== "XAU/USD") return res.status(400).json({ error: "Starter ini dikonfigurasi untuk XAU/USD." });

  const base = "https://api.twelvedata.com";
  try {
    if (req.query.quote === "1") {
      const url = `${base}/price?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(url);
      const data = await upstream.json();
      if (!upstream.ok || data.status === "error" || !data.price) {
        return res.status(502).json({ error: data.message || "Provider tidak mengembalikan harga." });
      }
      return res.status(200).json({ price: Number(data.price), source: "Twelve Data" });
    }

    const allowed = new Set(["1min", "5min", "15min", "30min", "1h", "4h", "1day"]);
    const interval = allowed.has(String(req.query.interval)) ? String(req.query.interval) : "15min";
    const outputsize = Math.min(500, Math.max(50, Number(req.query.outputsize) || 250));
    const url = `${base}/time_series?symbol=${encodeURIComponent(symbol)}&interval=${interval}&outputsize=${outputsize}&order=ASC&apikey=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(url);
    const data = await upstream.json();
    if (!upstream.ok || data.status === "error" || !Array.isArray(data.values)) {
      return res.status(502).json({ error: data.message || "Historical candle tidak tersedia dari provider." });
    }
    return res.status(200).json({ values: data.values, source: "Twelve Data", meta: data.meta || {} });
  } catch (error) {
    return res.status(500).json({ error: "Market provider tidak dapat dihubungi." });
  }
}
