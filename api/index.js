const { getTodayQuiz, secondsUntilNextUpdate } = require("../lib/quiz");

// GET /api  ->  aaj ke Telenor quiz answers (JSON)
// Cache: agli 12:30 AM PKT tak CDN par cache, phir fresh fetch.
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    const data = await getTodayQuiz();
    const ttl = secondsUntilNextUpdate();
    res.setHeader("Cache-Control", `public, s-maxage=${ttl}, stale-while-revalidate=3600`);
    return res.status(200).json(data);
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ success: false, error: String(err.message || err) });
  }
};
