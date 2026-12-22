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
  // Response mein sirf answers, aur har item mein sirf question/options/answer
  if (JSON.stringify(Object.keys(data)) !== '["answers"]') throw new Error("extra fields: " + Object.keys(data));
  for (const a of data.answers)
    if (JSON.stringify(Object.keys(a)) !== '["question","options","answer"]')
      throw new Error("extra item fields: " + Object.keys(a));
  if (data.answers.length < 5) throw new Error("5 se kam answers mile: " + data.answers.length);
  console.log("OK —", data.answers.length, "answers");
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
