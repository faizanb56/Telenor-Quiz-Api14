// Telenor Quiz API14 — core fetcher/parser
// Sources se aaj ke answers leta hai, consensus (majority) se verify karta hai.

// 12 sources — koi 1 band ho jaye to baaki se API chalti rehti hai.
// Har question par majority (consensus) answer chuna jata hai.
const SOURCES = [
  { name: "telenortodayanswer.com", url: "https://telenortodayanswer.com/" },
  { name: "paklivings.pk", url: "https://paklivings.pk/my-telenor-answer-today/" },
  { name: "todaymytelenoranswer.pk", url: "https://todaymytelenoranswer.pk/" },
  { name: "telenortodayanswers.pk", url: "https://telenortodayanswers.pk/" },
  { name: "mytelnoranswertoday.pk", url: "https://mytelnoranswertoday.pk/" },
  { name: "telenortodayquiz.com", url: "https://telenortodayquiz.com/" },
  { name: "telenorsquiztoday.pk", url: "https://telenorsquiztoday.pk/" },
  { name: "telenorquiz.pk", url: "https://telenorquiz.pk/" },
  { name: "telenorquiztodays.pk", url: "https://telenorquiztodays.pk/" },
  { name: "teleanswertoday.pk", url: "https://teleanswertoday.pk/" },
  { name: "telenortodayanswer.pk", url: "https://telenortodayanswer.pk/" },
  { name: "todaymyteleanswer.pk", url: "https://todaymyteleanswer.pk/" },
];

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function pktNow(date = new Date()) {
  // Asia/Karachi = UTC+5, no DST
  return new Date(date.getTime() + 5 * 60 * 60 * 1000);
}
function pktDateString(date = new Date()) {
  const p = pktNow(date);
  return `${p.getUTCDate()} ${MONTHS[p.getUTCMonth()]} ${p.getUTCFullYear()}`;
}
function pktISODate(date = new Date()) {
  const p = pktNow(date);
  const m = String(p.getUTCMonth() + 1).padStart(2, "0");
  const d = String(p.getUTCDate()).padStart(2, "0");
  return `${p.getUTCFullYear()}-${m}-${d}`;
}
// Agli 12:30 AM PKT (quiz reset ke baad update time) tak seconds
function secondsUntilNextUpdate(date = new Date()) {
  const p = pktNow(date);
  const target = new Date(Date.UTC(p.getUTCFullYear(), p.getUTCMonth(), p.getUTCDate(), 0, 30, 0));
  if (p >= target) target.setUTCDate(target.getUTCDate() + 1);
  return Math.max(60, Math.floor((target - p) / 1000));
}
function nextUpdateISO(date = new Date()) {
  return new Date(date.getTime() + secondsUntilNextUpdate(date) * 1000).toISOString();
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;|&rsquo;/gi, "'")
    .replace(/&ndash;|&mdash;/gi, "-").replace(/&middot;|&bull;/gi, "•")
    .replace(/&hellip;/gi, "...").replace(/&copy;/gi, "(c)").replace(/&rarr;/gi, "->")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
}
function htmlToText(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  // Correct option wale element ko "Correct Answer: X" line mein badlo.
  // Classes: correct, is-correct, option-correct, app-option--correct waghera.
  // ("incorrect" wali class exclude hai)
  h = h.replace(/<(\w+)[^>]*class="([^"]*(?:correct|ans-value|answer-value)[^"]*)"[^>]*>([\s\S]*?)<\/\1>/gi, (m, tag, cls, inner) => {
    if (/incorrect/i.test(cls)) return m;
    const txt = decodeEntities(inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()
      .replace(/tap correct answer.*$/i, "").replace(/[✓✅✔]/g, "").trim();
    if (!txt || txt.length > 80) return m;
    const ans = txt.replace(/^[A-D][).:\s]\s*/, "").trim();
    return `\n${txt}\nCorrect Answer: ${ans}\n`;
  });
  return decodeEntities(
    h
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Generic parser: teen common formats handle karta hai
// 1) "Q1: <question>? Answer: <ans>"
// 2) "Question No: 01 <question> <options...> Answer <ans>"
// 3) "Question 1 ... <question>? - A x - B y Correct Answer: <ans>"
function parseQuiz(text) {
  const lines = text.split("\n");
  const items = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m = line.match(/^(?:Q|Question)\s*(?:No)?\s*[:.\-]?\s*0?([1-9])\s*[:.\-]?\s*(.*)$/i)
      || line.match(/^([1-9])[.)]\s+(.*\?)$/)
      || (line.match(/^0?([1-9])$/) ? [line, line.match(/^0?([1-9])$/)[1], ""] : null);
    if (m && m[2] && !m[2].includes("?")) { if (m[2].length < 30) m[2] = ""; else m = null; }
    if (!m) continue;
    const no = +m[1];
    let question = m[2].replace(/[✓✅✔]/g, "").trim();
    // Question agle line par ho sakta hai (format 2/3)
    if (!question) {
      for (let k = i + 1; k < Math.min(lines.length, i + 4); k++)
        if (lines[k].includes("?")) { question = lines[k].trim(); break; }
    }
    if (!question.includes("?")) continue;
    // Aglay 20 lines mein options + answer dhoondo
    const options = [];
    let answer = null;
    for (let j = i + 1; j < Math.min(lines.length, i + 21); j++) {
      const l = lines[j];
      if ((/^(?:Q|Question)\s*(?:No)?\s*[:.\-]?\s*0?[1-9]\b/i.test(l) || /^[1-9][.)]\s+.*\?$/.test(l) || /^0?[1-9]$/.test(l)) && j > i + 1) break;
      if (l.replace(/[✓✅✔]/g, "").trim() === question) continue;
      let am = l.match(/^(?:Correct\s+)?Answer\s*[:\-]?\s*(.*)$/i);
      if (am) {
        answer = am[1].replace(/\*\*/g, "").replace(/[✓✅✔]/g, "").replace(/^[A-D][).:\s]\s*/, "").trim();
        if (!answer && lines[j + 1]) answer = lines[j + 1].replace(/\*\*/g, "").trim();
        break;
      }
      // Sirf ✓ wali line = pichla option sahi hai
      if (/^[✓✅✔]$/.test(l)) { if (options.length) answer = options[options.length - 1].text; break; }
      // Option ke saath ✓ = yahi jawab hai
      const ticked = /[✓✅✔]\s*$/.test(l);
      const clean = l.replace(/[✓✅✔]/g, "").trim();
      // Sirf letter wali line ("A") ke baad agli line option text hai
      if (/^[A-D]$/.test(clean) && lines[j + 1] && lines[j + 1].length < 60 && !lines[j + 1].includes("?")) {
        const txt = lines[j + 1].replace(/[✓✅✔]/g, "").trim();
        if (options.length < 4) options.push({ key: clean, text: txt });
        if (/[✓✅✔]/.test(lines[j + 1]) || /^[✓✅✔]$/.test(lines[j + 2] || "")) { answer = txt; break; }
        j++; continue;
      }
      let om = clean.match(/^-?\s*([A-D])[).:\s]\s*(.+)$/);
      if (om && om[2].length < 60 && options.length < 4) options.push({ key: om[1].toUpperCase(), text: om[2].replace(/\s*Correct option$/i, "").trim() });
      else if (/^-/.test(clean) && clean.length < 60 && options.length < 4 && !clean.includes("?"))
        options.push({ key: "ABCD"[options.length], text: clean.replace(/^-\s*/, "").trim() });
      else if (clean.length < 40 && options.length < 4 && !clean.includes("?") && !/^(general|question|answer|copy|english|urdu|what looks)/i.test(clean))
        options.push({ key: "ABCD"[options.length], text: clean });
      if (ticked && options.length) { answer = options[options.length - 1].text; break; }
    }
    if (answer && question) items.push({ no, question, options, answer });
  }
  // Duplicate question numbers hatao, pehla rakho
  const seen = new Set();
  return items.filter((it) => (seen.has(it.no) ? false : seen.add(it.no))).sort((a, b) => a.no - b.no);
}

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  "Mozilla/5.0 (compatible; TelenorQuizAPI14/1.0)",
];
async function fetchSource(src, todayStr) {
  let last = null;
  // Pehli pehchan se na mile to doosri se dobara koshish (bot-check/406 wali sites)
  for (const ua of USER_AGENTS) {
    try {
      const res = await fetch(src.url, {
        headers: { "User-Agent": ua, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`${src.name} HTTP ${res.status}`);
      const text = htmlToText(await res.text());
      last = { ...src, dated: text.includes(todayStr), items: parseQuiz(text) };
      if (last.items.length >= 3) return last;
    } catch (e) { last = last || { ...src, dated: false, items: [], error: e.message }; }
  }
  return last;
}

async function getTodayQuiz() {
  const todayStr = pktDateString();
  // Sab sources parallel — koi band ho to baaki se kaam chalta hai
  const results = await Promise.allSettled(SOURCES.map((s) => fetchSource(s, todayStr)));
  const sourcesChecked = results.map((r, i) => r.status === "fulfilled"
    ? { name: SOURCES[i].name, ok: r.value.items.length >= 3, dated_today: r.value.dated, questions: r.value.items.length }
    : { name: SOURCES[i].name, ok: false, error: String(r.reason && r.reason.message || r.reason) });
  const ok = results.filter((r) => r.status === "fulfilled" && r.value.items.length >= 3).map((r) => r.value);
  if (!ok.length) throw new Error("Koi source se answers nahi mile");

  // Aaj ki date wale sources ko priority, warna sab
  const dated = ok.filter((s) => s.dated);
  const pool = dated.length ? dated : ok;

  // Consensus: har question number par majority answer
  const byNo = new Map();
  for (const src of pool) {
    for (const it of src.items) {
      if (!byNo.has(it.no)) byNo.set(it.no, []);
      byNo.get(it.no).push({ ...it, source: src.name });
    }
  }
  const answers = [];
  for (const [no, list] of [...byNo.entries()].sort((a, b) => a[0] - b[0])) {
    const votes = new Map();
    for (const it of list) {
      const k = norm(it.answer);
      votes.set(k, (votes.get(k) || 0) + 1);
    }
    const [bestKey, bestVotes] = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
    const best = list.find((it) => norm(it.answer) === bestKey && it.options.length) || list.find((it) => norm(it.answer) === bestKey);
    const opt = best.options.find((o) => norm(o.text) === bestKey);
    answers.push({
      no,
      question: best.question,
      options: best.options.map((o) => o.text),
      answer: best.answer,
      option: opt ? opt.key : null,
      votes: bestVotes,
      total_sources: list.length,
    });
  }
  return {
    success: true,
    date: pktISODate(),
    date_label: todayStr,
    timezone: "Asia/Karachi",
    updated_at: new Date().toISOString(),
    next_update: nextUpdateISO(),
    count: answers.length,
    answers,
    sources: pool.map((s) => ({ name: s.name, url: s.url, dated_today: s.dated, questions: s.items.length })),
    sources_checked: sourcesChecked,
    note: "Answers third-party quiz websites se liye gaye hain, option order app mein shuffle ho sakta hai — answer text se match karein.",
  };
}

module.exports = { getTodayQuiz, parseQuiz, htmlToText, secondsUntilNextUpdate, pktDateString, SOURCES };
