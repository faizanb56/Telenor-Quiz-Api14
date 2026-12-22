const { getTodayQuiz, secondsUntilNextUpdate } = require("./quiz");

// Har endpoint ka response format
function formatQuiz(data, mode) {
  const items = data.answers;
  switch (mode) {
    case "questions": // sirf questions
      return { questions: items.map((a) => a.question) };
    case "options": // sirf options
      return { options: items.map((a) => a.options) };
    case "answers": // sirf answers
      return { answers: items.map((a) => a.answer) };
    case "api2": // question + answer, no options
      return { answers: items.map((a) => ({ question: a.question, answer: a.answer })) };
    default: // /api — sab: question + options + answer
      return data;
  }
}

function makeHandler(mode) {
  return async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    if (req.method === "OPTIONS") return res.status(204).end();
    try {
      const data = await getTodayQuiz();
      const ttl = secondsUntilNextUpdate();
      res.setHeader("Cache-Control", `public, s-maxage=${ttl}, stale-while-revalidate=3600`);
      return res.status(200).json(formatQuiz(data, mode));
    } catch (err) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ error: String(err.message || err) });
    }
  };
}

module.exports = { makeHandler, formatQuiz };
