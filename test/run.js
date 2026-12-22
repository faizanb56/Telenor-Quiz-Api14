const { getTodayQuiz, parseQuiz } = require("../lib/quiz");
const { formatQuiz } = require("../lib/handler");

// Parser unit checks (teen formats)
const samples = [
  "Q1: Which material insulates wires?\nAnswer: Rubber\nQ2: What burns a wick?\nAnswer: Candle",
  "Question No: 01\nWhich material insulates wires?\nIron\nCopper\nSteel\nRubber\nAnswer\nRubber",
  "Question 1\nGeneral\nWhich material insulates wires?\n- A Rubber\n- B Iron\nCorrect Answer: Rubber",
];
samples.forEach((s, i) => {
  const items = parseQuiz(s);
  console.log(`format ${i + 1}:`, JSON.stringify(items));
  if (!items.length || items[0].answer !== "Rubber") throw new Error(`parser format ${i + 1} fail`);
});

(async () => {
  const data = await getTodayQuiz();
  console.log(JSON.stringify(data, null, 2));
  // Response mein sirf answers, aur har item mein sirf question/options/answer
  if (JSON.stringify(Object.keys(data)) !== '["answers"]') throw new Error("extra fields: " + Object.keys(data));
  for (const a of data.answers)
    if (JSON.stringify(Object.keys(a)) !== '["question","options","answer"]')
      throw new Error("extra item fields: " + Object.keys(a));
  if (data.answers.length < 5) throw new Error("5 se kam answers mile: " + data.answers.length);
  // Endpoint formats check
  const q = formatQuiz(data, "questions"), o = formatQuiz(data, "options"),
        a = formatQuiz(data, "answers"), a2 = formatQuiz(data, "api2");
  if (Object.keys(q).join() !== "questions" || q.questions.length !== data.answers.length || typeof q.questions[0] !== "string") throw new Error("questions format fail");
  if (Object.keys(o).join() !== "options" || !Array.isArray(o.options[0])) throw new Error("options format fail");
  if (Object.keys(a).join() !== "answers" || typeof a.answers[0] !== "string") throw new Error("answers format fail");
  if (Object.keys(a2.answers[0]).join() !== "question,answer") throw new Error("api2 format fail: " + Object.keys(a2.answers[0]));
  console.log("questions:", JSON.stringify(q));
  console.log("options:", JSON.stringify(o));
  console.log("answers-only:", JSON.stringify(a));
  console.log("api2:", JSON.stringify(a2));
  console.log("OK —", data.answers.length, "answers, sab endpoint formats theek");
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
