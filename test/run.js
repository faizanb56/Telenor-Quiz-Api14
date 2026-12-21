const { getTodayQuiz, parseQuiz } = require("../lib/quiz");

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
  if (data.count < 5) throw new Error("5 se kam answers mile: " + data.count);
  console.log("OK —", data.count, "answers,", data.date_label);
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
