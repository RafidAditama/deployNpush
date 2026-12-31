// Saran kata kunci YouTube (layanan tidak resmi Google, tanpa API key).
module.exports = async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (!q) return res.status(200).json([]);
  try {
    const url = 'https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=id&gl=ID&ie=utf-8&oe=utf-8&q=' + encodeURIComponent(q);
    const r = await fetch(url);
    if (!r.ok) throw new Error('upstream');
    const data = await r.json();
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json(data[1].slice(0, 10));
  } catch {
    res.status(502).json({ error: 'Saran tidak tersedia' });
  }
};
