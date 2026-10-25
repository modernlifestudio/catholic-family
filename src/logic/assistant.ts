import type { SearchDoc } from './search';
import { searchDocs } from './search';

export type AssistantPrayer = { id: string; title: string; text: string; cccRefs: string[] };
export type AssistantQuiz = {
  id: string;
  title: string;
  theme: string;
  questions: { prompt: string; choices: string[]; answerIndex: number }[];
};
export type AssistantGuide = { id: string; title: string; topic: string; excerpt: string };
export type AssistantFeast = { id: string; title: string; feastDate: string; excerpt: string };
export type AssistantSaint = { id: string; name: string; feastDate: string; role: string };
export type AssistantMass = { id: string; title: string; date: string; scriptureRefs: string[] };

export type AssistantIndex = {
  prayers: AssistantPrayer[];
  quizzes: AssistantQuiz[];
  guides: AssistantGuide[];
  feasts: AssistantFeast[];
  saints: AssistantSaint[];
  masses: AssistantMass[];
  docs: SearchDoc[];
};

export type AssistantMatch = { kind: string; id: string; title: string; detail: string };

export type AssistantReply = {
  title: string;
  paragraphs: string[];
  caution: string;
  matches: AssistantMatch[];
};

const CAUTION =
  'This screen searches the bundled library and uses guided templates. It does not call a live language model, and it does not replace a priest, catechist, doctor, or therapist. Where a library entry is an approved draft, it is still waiting for human theological review.';

function findQuiz(index: AssistantIndex, pattern: RegExp): AssistantQuiz | undefined {
  return index.quizzes.find((quiz) => pattern.test(quiz.theme) || quiz.questions.some((q) => pattern.test(q.prompt)));
}

export function answerQuestion(query: string, index: AssistantIndex): AssistantReply {
  const text = query.trim();
  const lower = text.toLowerCase();
  const matches: AssistantMatch[] = [];
  const paragraphs: string[] = [];
  let title = 'Library search';

  const pushPrayer = (id: string) => {
    const prayer = index.prayers.find((item) => item.id === id);
    if (!prayer) return;
    matches.push({ kind: 'prayer', id: prayer.id, title: prayer.title, detail: prayer.text });
  };

  if (/trinity|three persons|father, son/.test(lower)) {
    title = 'The Trinity, using only this library';
    const prayer = index.prayers.find((item) => item.id === 'sign-of-cross');
    const quiz = findQuiz(index, /trinity/i);
    paragraphs.push(
      'This library does not include a full lesson that explains the Trinity to a four-year-old. It does include the Sign of the Cross and, in the quizzes, a question about how many Persons are in the Holy Trinity.',
    );
    if (prayer) {
      paragraphs.push(`Prayer text stored for “${prayer.title}”: ${prayer.text}`);
      if (prayer.cccRefs.length) paragraphs.push(`Catechism references stored with that prayer: ${prayer.cccRefs.join(', ')}.`);
      pushPrayer(prayer.id);
    }
    const question = quiz?.questions.find((item) => /trinity/i.test(item.prompt));
    if (question) {
      const answer = question.choices[question.answerIndex];
      paragraphs.push(`Quiz “${quiz?.title}” asks: “${question.prompt}” The answer stored in the library is “${answer}”.`);
      if (quiz) matches.push({ kind: 'quiz', id: quiz.id, title: quiz.title, detail: question.prompt });
    }
    paragraphs.push('For anything beyond those entries, ask a priest or catechist. This template is not adding a new explanation.');
  } else if (/bedtime|night prayer|five-minute|5-minute|evening routine/.test(lower)) {
    title = 'A short bedtime pattern from the prayer library';
    paragraphs.push(
      'A five-minute pattern using prayers that are already in the library: make the Sign of the Cross, pray one short prayer such as the Hail Mary or the Guardian Angel prayer, name one person you are thankful for, and say Amen. Keep the same order each night.',
    );
    for (const id of ['sign-of-cross', 'hail-mary', 'guardian-angel']) pushPrayer(id);
    const guide = index.guides.find((item) => /prayer/i.test(item.topic) || /prayer/i.test(item.title));
    if (guide) {
      paragraphs.push(`Parent guide in the library: “${guide.title}”. ${guide.excerpt}`);
      matches.push({ kind: 'guide', id: guide.id, title: guide.title, detail: guide.excerpt });
    }
  } else if (/mass|sunday gospel|prepare.*church/.test(lower)) {
    title = 'Preparing for Mass';
    const mass = index.masses[0];
    paragraphs.push(
      'Use the Sunday Mass companion for the coming Sunday. Read the Gospel reference aloud, ask one of the questions printed in that companion, and keep the goal small: arrive, take part as you are able, and talk afterwards.',
    );
    if (mass) {
      paragraphs.push(
        `One companion in the library is “${mass.title}” (${mass.date}). Readings cited there: ${mass.scriptureRefs.join(' | ') || 'see the companion'}.`,
      );
      matches.push({ kind: 'gospel', id: mass.id, title: mass.title, detail: mass.scriptureRefs.join(' · ') });
    }
    const guide = index.guides.find((item) => /mass/i.test(item.title));
    if (guide) matches.push({ kind: 'guide', id: guide.id, title: guide.title, detail: guide.excerpt });
  } else if (/forgive|sorry|reconciliation/.test(lower)) {
    title = 'Forgiveness, from the library';
    paragraphs.push(
      'Start with the Act of Contrition that matches your child’s age, if it is in the prayer library, and with the parent guide on forgiveness at home. The app is not a confession practice and does not replace the sacrament.',
    );
    pushPrayer('act-of-contrition-simple');
    pushPrayer('act-of-contrition');
    const guide = index.guides.find((item) => /forgive/i.test(item.title) || /forgive/i.test(item.topic));
    if (guide) {
      paragraphs.push(`Parent guide: “${guide.title}”. ${guide.excerpt}`);
      matches.push({ kind: 'guide', id: guide.id, title: guide.title, detail: guide.excerpt });
    }
  } else if (/joseph/.test(lower)) {
    title = 'Saint Joseph in this library';
    const saint = index.saints.find((item) => /joseph/i.test(item.name) && !/josephine/i.test(item.name));
    const feast = index.feasts.find((item) => /joseph/i.test(item.title) || /joseph/i.test(item.excerpt));
    if (saint) {
      paragraphs.push(
        `${saint.name} is in the saints roster. Feast date recorded there: ${saint.feastDate}. Role: ${saint.role || 'see the entry'}. Open the saint page for the age-band profile. This reply does not add biographical detail.`,
      );
      matches.push({ kind: 'saint', id: saint.id, title: saint.name, detail: saint.role });
    } else {
      paragraphs.push('No Joseph entry was passed into this search index.');
    }
    if (feast) {
      paragraphs.push(`Feast activity: “${feast.title}” (${feast.feastDate}). ${feast.excerpt}`);
      matches.push({ kind: 'feast', id: feast.id, title: feast.title, detail: feast.excerpt });
    }
    pushPrayer('st-joseph');
  } else {
    paragraphs.push(
      text
        ? `Nothing here is generated by a live model. These are library items that mention “${text}”.`
        : 'Type a question, or choose a prompt. Answers come from the bundled library.',
    );
  }

  if (text) {
    const found = searchDocs(index.docs, text, 6);
    for (const doc of found) {
      if (matches.some((item) => item.kind === doc.kind && item.id === doc.id)) continue;
      matches.push({ kind: doc.kind, id: doc.id, title: doc.title, detail: doc.text.slice(0, 180) });
    }
    if (!matches.length && !/trinity|bedtime|mass|forgive|joseph/.test(lower)) {
      paragraphs.push(
        'Nothing in the indexed library matches those words. Try a saint, a prayer, a sacrament, or a season. A priest or catechist can help with questions this library does not cover.',
      );
    }
  }

  return { title, paragraphs, caution: CAUTION, matches: matches.slice(0, 8) };
}
