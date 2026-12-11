/**
 * Wave 1: removes the template framing ("Exam question on…", "A classmate says…",
 * "You are challenged on…", "Study note on…") from the 12–14 and 15–18 quizzes, so every
 * prompt is a direct question. When a template hid the question, the matching 5–7
 * question (same file number, same correct answer) supplies the direct wording.
 * Also tags every quiz with schema_version 2. Idempotent.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'quizzes');

function load(band) {
  return Object.fromEntries(
    fs.readdirSync(path.join(dir, band)).filter((n) => n.endsWith('.json')).map((n) => [n.slice(0, 2), { name: n, data: JSON.parse(fs.readFileSync(path.join(dir, band, n), 'utf8')) }]),
  );
}
const young = load('5-7');

function directFromYoung(order, answer) {
  const quiz = young[order]?.data;
  if (!quiz) return null;
  const hit = quiz.questions.find((q) => (q.choices[q.answer_index] ?? '').trim().toLowerCase() === answer.trim().toLowerCase());
  return hit ? hit.prompt : null;
}

export function stripPrompt(prompt, theme, order, answer) {
  let p = prompt.trim();
  let m;
  if ((m = p.match(/^Exam question on [^.]*\.\s*(.+?)\s*Choose the answer you could show a catechist\.?$/s))) return m[1];
  if ((m = p.match(/^Worksheet on [^.]*\.\s*Finish the sentence in the Church’s terms:\s*(.+)$/s))) return m[1];
  if ((m = p.match(/^A classmate says[^.]*\.\s*On [^,]*, answer them\.\s*(.+)$/s))) return m[1];
  if ((m = p.match(/^A classmate calls this[^.]*\.\s*Finish it in language you would defend:\s*(.+)$/s))) return m[1];
  if (/^(Study note on|You are challenged on)/.test(p)) {
    return directFromYoung(order, answer) ?? 'Which answer matches the Church’s teaching on ' + theme + '?';
  }
  if ((m = p.match(/^(?:Mass prep\.\s*)?Which citation (?:does this quiz attach to|belongs to) “([^”]+)”.*$/s))) return 'Which Scripture passage goes with “' + m[1] + '”?';
  return p;
}

let changed = 0;
for (const band of fs.readdirSync(dir)) {
  const bandDir = path.join(dir, band);
  if (!fs.statSync(bandDir).isDirectory()) continue;
  for (const name of fs.readdirSync(bandDir).filter((n) => n.endsWith('.json'))) {
    const file = path.join(bandDir, name);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const before = JSON.stringify(data);
    data.schema_version = 2;
    for (const q of data.questions ?? []) {
      q.prompt = stripPrompt(q.prompt, data.theme ?? '', name.slice(0, 2), q.choices?.[q.answer_index] ?? '');
      q.type = q.type ?? 'multiple_choice';
    }
    // Teens should not get the same line as the little ones: when a direct prompt matches a younger
    // band's prompt in the same quiz, lead with the topic so it reads as a study question.
    if (band === '12-14' || band === '15-18') {
      const younger = new Set(
        ['2-4', '5-7', '8-11'].flatMap((b) => {
          const file = path.join(dir, b, name);
          if (!fs.existsSync(file)) return [];
          return JSON.parse(fs.readFileSync(file, 'utf8')).questions.map((q) => q.prompt.trim().toLowerCase());
        }),
      );
      const topic = (data.theme || data.title || '').trim();
      for (const q of data.questions ?? []) {
        if (topic && younger.has(q.prompt.trim().toLowerCase()) && !q.prompt.startsWith(topic + ':')) {
          q.prompt = topic + ': ' + q.prompt.charAt(0).toLowerCase() + q.prompt.slice(1);
        }
      }
    }
    const seen = new Set();
    data.questions = (data.questions ?? []).filter((q) => {
      const key = q.prompt.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (typeof data.body === 'string') data.body = data.body.replace(/ The task is to answer a challenge\./, '');
    if (JSON.stringify(data) !== before) {
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
      changed += 1;
    }
  }
}
console.log('quiz files updated:', changed);
