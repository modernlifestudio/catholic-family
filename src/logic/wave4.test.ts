import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { GIRM_VERIFIED } from '../mass/outline';
import { MISSAL_ONLY_PHRASES } from '../mass/responses';

type Q = { prompt: string; choices: string[]; answerIndex: number; explanation?: string; refs?: string[]; wave4?: boolean };
type Quiz = { id: string; ageGroup: string; questions: Q[] };
const root = process.cwd();
const quizzes = JSON.parse(fs.readFileSync(path.join(root, 'src/generated/quizzes.json'), 'utf8')) as Quiz[];
const verified = new Set<number>(JSON.parse(fs.readFileSync(path.join(root, 'content/quiz-bank/verified-ccc.json'), 'utf8')).paragraphs);
const BANDS = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const norm = (s: string) => s.trim().toLowerCase().replace(/[’']/g, "'");

test('no quiz prompt is repeated anywhere: across all five bands or within a band', () => {
  const owner = new Map<string, string>();
  for (const quiz of quizzes) {
    for (const q of quiz.questions) {
      const p = norm(q.prompt);
      assert.ok(!owner.has(p), 'repeated prompt: ' + q.prompt + ' in ' + quiz.id + ' and ' + owner.get(p));
      owner.set(p, quiz.id);
    }
  }
  for (const band of BANDS) {
    const list = quizzes.filter((q) => q.ageGroup === band && !(q as { yearCycle?: string }).yearCycle);
    assert.equal(list.length, 104, band);
    for (const quiz of list) assert.ok(quiz.questions.length >= 1, quiz.id + ' is empty');
  }
});

test('every younger-band quiz has its own age-appropriate question with an explanation and references', () => {
  for (const band of ['2-4', '5-7', '8-11']) {
    for (const quiz of quizzes.filter((q) => q.ageGroup === band)) {
      const own = quiz.questions.filter((q) => q.wave4 || ((q as { gospel?: boolean; type?: string }).gospel && (q as { type?: string }).type === 'multiple_choice'));
      assert.ok(own.length >= 1, quiz.id);
      for (const q of own) {
        assert.ok(q.explanation && q.explanation.length >= 15, q.prompt);
        assert.ok(q.refs && q.refs.length > 0, q.prompt);
        if (band === '2-4') {
          assert.ok(q.choices.length === 3 && q.prompt.length <= 90, '2-4 should be short with three picture-style choices: ' + q.prompt);
        }
      }
    }
  }
});

test('Wave 4 references are verified and quiz text stays clean', () => {
  const banned = /Exam question on|A classmate (says|calls)|Study note on|You are challenged on|Worksheet on|Choose the answer you could show|Do not copy the verse|The verse stays in the Bible/;
  for (const quiz of quizzes) {
    for (const q of quiz.questions) {
      const text = [q.prompt, ...q.choices, q.explanation ?? ''].join(' ');
      assert.doesNotMatch(text, banned, quiz.id);
      assert.doesNotMatch(text, /\bAI\b|artificial intelligence|streak|points? (earned|won)|you missed/i, quiz.id);
      for (const phrase of MISSAL_ONLY_PHRASES) assert.ok(!text.includes(phrase), phrase + ' in ' + quiz.id);
      if (!q.wave4) continue;
      for (const ref of q.refs ?? []) {
        const ccc = ref.match(/^CCC (\d+)/);
        if (ccc) assert.ok(verified.has(Number(ccc[1])), 'unverified ' + ref);
        const girm = ref.match(/^GIRM (\d+)/);
        if (girm) assert.ok(GIRM_VERIFIED.includes(Number(girm[1])), 'unverified ' + ref);
      }
    }
  }
});

function screens(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? screens(p) : e.name.endsWith('.tsx') ? [p] : [];
  });
}

test('screen audit: every pushed screen has a back control, and copy stays calm', () => {
  const appDir = path.join(root, 'src/app');
  const entry = new Set(['index.tsx', 'welcome.tsx', 'trial.tsx', '+not-found.tsx', '_layout.tsx']);
  for (const file of screens(appDir)) {
    const rel = path.relative(appDir, file);
    const text = fs.readFileSync(file, 'utf8');
    const visible = text
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\/\*\*|\*)/.test(line))
      .join('\n');
    if (!rel.startsWith('(tabs)') && !entry.has(path.basename(rel))) {
      const opens = visible.match(/<Screen\b[^>]*>/g) ?? [];
      for (const tag of opens) assert.match(tag, /\bback\b/, rel + ' has a screen without back navigation');
    }
    assert.doesNotMatch(visible, /Parent assistant|matched the library|· best |leaderboard|keep (up )?your streak|day streak|\bAI\b|artificial intelligence/i, rel);
    if (!rel.endsWith('notifications.tsx')) assert.doesNotMatch(visible, /\bstreaks?\b/i, rel);
  }
});
