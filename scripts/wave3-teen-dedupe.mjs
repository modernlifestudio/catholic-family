// Wave 3: the 15-18 band keeps no prompt that 12-14 already asks (idempotent).
import fs from 'node:fs';
import path from 'node:path';
const dir = 'content/content/quizzes';
const norm = (s) => s.trim().toLowerCase().replace(/[’']/g, "'");
const read = (band) => fs.readdirSync(path.join(dir, band)).filter((f) => f.endsWith('.json')).map((f) => ({ file: path.join(dir, band, f), quiz: JSON.parse(fs.readFileSync(path.join(dir, band, f), 'utf8')) }));
const younger = new Set(read('12-14').flatMap(({ quiz }) => quiz.questions.map((q) => norm(q.prompt))));
let removed = 0;
for (const { file, quiz } of read('15-18')) {
  const before = quiz.questions.length;
  quiz.questions = quiz.questions.filter((q) => !younger.has(norm(q.prompt)));
  if (quiz.questions.length !== before) {
    removed += before - quiz.questions.length;
    fs.writeFileSync(file, JSON.stringify(quiz, null, 2) + '\n');
  }
}
console.log(JSON.stringify({ removed }));
