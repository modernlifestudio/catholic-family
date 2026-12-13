import { bibleStories, discussions, quizzes, saints } from '../src/content/catalog';
import { AGE_BANDS } from '../src/content/types';
import { TODDLER_SAINT_PAIRS, TODDLER_STORIES } from '../src/logic/toddler';
import { gameLineup } from '../src/logic/lineup';
import { mulberry32, whoAmIRound, puzzleWord } from '../src/logic/games';
import * as G from '../src/logic/games';
const out: Record<string, unknown> = {};
for (const age of AGE_BANDS) {
  const stories = bibleStories.filter((s) => s.kind === 'bible-story' && s.ageGroup === age && s.weekNumber != null).map(s=>s.weekNumber as number).sort((a,b)=>a-b);
  const windows = (n: number) => stories.filter((w, i) => i + n <= stories.length && stories[i + n - 1] === w + n - 1).length;
  const whoUsable = new Set<string>(); const r = mulberry32(1);
  for (let i = 0; i < 4000; i++) { const w = whoAmIRound(saints, age, r); if (w) whoUsable.add(w.saintId); }
  out[age] = {
    lineup: gameLineup(age).map((g) => g.kind).join(','),
    quizzes: quizzes.filter((q) => q.ageGroup === age).length,
    quizQuestions: quizzes.filter((q) => q.ageGroup === age).reduce((n, q) => n + q.questions.length, 0),
    citationUsable: quizzes.filter((q) => q.ageGroup === age && q.scriptureRefs[0]).length,
    discussions: discussions.filter((d) => d.ageGroup === age).length,
    storyOrderWindows3: windows(3), storyOrderWindows4: windows(4), storiesWithWeek: stories.length,
    whoUsableSaints: whoUsable.size,
  };
}
out.saintsWithPatronage = saints.filter((s) => s.patronage[0]).length;
out.saintsTotal = saints.length;
out.puzzleSaints = saints.filter((s) => { const w = puzzleWord(s.name); return w.length >= 4 && w.length <= 14; }).length;
out.toddlerPairs = TODDLER_SAINT_PAIRS.length;
out.toddlerStories = TODDLER_STORIES.length;
out.exports = Object.keys(G).join(',');
console.log(JSON.stringify(out, null, 1));
import { SAINT_SYMBOLS, STORY_ORDER_5_7, STORY_ORDER_8_11, TODDLER_WHO, TEEN_VIRTUE_SCENES } from '../src/logic/kidGames';
console.log(JSON.stringify({ build20: { saintSymbols: SAINT_SYMBOLS.length, toddlerStories: TODDLER_STORIES.length, storyOrder57: STORY_ORDER_5_7.length, storyOrder811: STORY_ORDER_8_11.length, toddlerWho: TODDLER_WHO.length, teenVirtue: TEEN_VIRTUE_SCENES.length } }));
