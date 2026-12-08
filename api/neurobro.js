export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (req.method === "GET") {
    return res.status(process.env.OPENAI_API_KEY ? 200 : 503).json({
      ready: Boolean(process.env.OPENAI_API_KEY),
      message: process.env.OPENAI_API_KEY ? "Neurobro AI endpoint siap." : "OPENAI_API_KEY belum dikonfigurasi."
    });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "OPENAI_API_KEY belum dipasang di Vercel Environment Variables." });
  }

  try {
    const { question, context, imageDataUrl } = req.body || {};
    if (!question || typeof question !== "string" || question.length > 4000) {
      return res.status(400).json({ error: "Pertanyaan kosong atau terlalu panjang." });
    }
    const instructions = [
      "Anda adalah Neurobro AI, analis pasar dan Smart Money Concepts untuk DaffaFx Terminal.",
      "Gunakan Bahasa Indonesia. Bersikap profesional, kritis, ringkas, dan transparan.",
      "Gunakan hanya data candle/quote yang dikirim. Jangan mengaku mempunyai feed berita atau harga live di luar data tersebut.",
      "Jika data kosong, terlambat, atau tidak cukup, katakan dengan jelas dan jangan mengarang harga, level, spread, atau sinyal.",
      "Analisis struktur: trend, swing high/low, BOS/CHoCH bila dapat dibuktikan, FVG, potensi OB, area invalidasi, dan skenario bullish/bearish.",
      "Bedakan fakta dari interpretasi. Jangan menjanjikan profit. Jangan memaksa entry; tulis WAIT jika belum ada konfirmasi.",
      "Jika ada screenshot, analisis hanya elemen yang benar-benar terlihat dan sebutkan bila teks/angka tidak terbaca."
    ].join("\n");

    const userText = `PERTANYAAN TRADER:\n${question}\n\nKONTEKS MARKET DARI TERMINAL:\n${JSON.stringify(context || {}, null, 2)}`;
    const content = [{ type: "input_text", text: userText }];
    if (typeof imageDataUrl === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(imageDataUrl) && imageDataUrl.length < 8_000_000) {
      content.push({ type: "input_image", image_url: imageDataUrl, detail: "auto" });
    }

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        instructions,
        input: [{ role: "user", content }],
        store: false
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      const message = data?.error?.message || "Permintaan AI ditolak oleh API.";
      return res.status(upstream.status >= 500 ? 502 : upstream.status).json({ error: message });
    }

    const answer = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!answer) return res.status(502).json({ error: "Model tidak mengembalikan teks jawaban." });
    return res.status(200).json({ answer });
  } catch (error) {
    return res.status(500).json({ error: "Neurobro AI gagal memproses permintaan." });
  }
}
