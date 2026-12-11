import { COACH, type CoachQuestion } from './content';

/** Wave 3 hard questions. Every CCC paragraph here was checked against the Catechism text. */
export const COACH_EXTRA: CoachQuestion[] = [
  { id: 'doubt', question: 'What if I’m not sure I believe?', tip: 'Thank them for being honest. Questions are a sign faith is alive, not that it has failed.', roots: { scripture: ['Mark 9:24', 'John 20:27-29'], ccc: [162, 2088] }, scripts: {
    '2-4': 'That’s okay. We can tell God anything. We can say, “Jesus, help me know you.”',
    '5-7': 'Lots of people wonder about God. Even Jesus’ friend Thomas had questions. We can keep asking, and keep praying, and God will help us.',
    '8-11': 'Having questions is normal. A father in the Gospel said to Jesus, “I believe; help my unbelief.” Let’s look for answers together.',
    '12-14': 'Questions are not the opposite of faith. The Church says faith is a gift we keep alive by praying and learning. Bring your questions to God and to people you trust; I’d love to hear them.',
    '15-18': 'The Catechism distinguishes honest difficulties from deliberately refusing to believe. Wrestling with questions can deepen faith. Keep praying, read, ask a priest, and let’s talk it through properly.',
  } },
  { id: 'science', question: 'Doesn’t science prove God isn’t real?', tip: 'Science asks how; faith asks who and why. They are partners, not rivals.', roots: { scripture: ['Genesis 1:1', 'Psalm 19:1'], ccc: [159, 283] }, scripts: {
    '2-4': 'God made the stars and the trees, and people love finding out how they work.',
    '5-7': 'Scientists find out how God’s world works, like how seeds grow. Lots of great scientists loved God too.',
    '8-11': 'Science explains how things happen; faith tells us who made everything and why. The Church says real science and faith can never truly contradict each other, because the same God made both.',
    '12-14': 'The Church welcomes science. The Big Bang theory was first proposed by a Catholic priest, Georges Lemaître. Science and faith answer different questions, and the Church teaches they cannot really conflict.',
    '15-18': 'The Catechism says faith and reason cannot truly contradict, since the same God gives both, and it praises scientific study of origins. Science measures the universe; it cannot by itself answer why there is anything at all.',
  } },
  { id: 'other-religions', question: 'Are people of other religions wrong?', tip: 'Respect first. Speak of what we share before what we believe Jesus adds.', roots: { scripture: ['Acts 17:26-28', 'John 14:6'], ccc: [839, 843] }, scripts: {
    '2-4': 'God loves everybody in the whole world.',
    '5-7': 'God loves everyone. Lots of people are looking for God in different ways, and we are kind to everyone.',
    '8-11': 'The Church respects what is good and true in other religions. We believe Jesus shows us God fully, and we share that gently, with kindness and respect.',
    '12-14': 'Catholics believe the fullness of truth is found in Jesus, and also that other religions can hold real goodness and truth. We can be confident in our faith and respectful of others at the same time.',
    '15-18': 'The Church recognises in other religions a genuine search for God and treats what is good in them as preparation for the Gospel. It also teaches that Christ is the way. Dialogue means honesty about both.',
  } },
  { id: 'unanswered', question: 'Why didn’t God answer my prayer?', tip: 'Avoid “you didn’t pray hard enough.” God always hears; sometimes the answer is different or slower.', roots: { scripture: ['Matthew 7:7-11', 'Romans 8:26'], ccc: [2735, 2737] }, scripts: {
    '2-4': 'God always hears us. He loves you very much.',
    '5-7': 'God always listens. Sometimes he says yes, sometimes “wait”, and sometimes he has a better plan we can’t see yet.',
    '8-11': 'God hears every prayer. Like a good parent, he doesn’t always give exactly what we ask, but he always gives what is good for us. Keep telling him what’s on your heart.',
    '12-14': 'That hurts, and it’s okay to tell God so. The Catechism asks why we complain of not being heard, and reminds us that prayer is about trusting him, not just getting things. Keep praying honestly.',
    '15-18': 'The Catechism treats this directly: God answers in his way and his time, and prayer changes us as well as situations. Even Jesus prayed “not my will but yours.” It’s fine to wrestle; keep the conversation going.',
  } },
  { id: 'saints-mary', question: 'Why do we pray to Mary and the saints?', tip: 'Compare it to asking a friend to pray for you.', roots: { scripture: ['Luke 1:48', 'James 5:16'], ccc: [956, 971] }, scripts: {
    '2-4': 'Mary is Jesus’ mummy, and the saints are God’s friends. They help us pray.',
    '5-7': 'We ask Mary and the saints to pray for us, just like we ask our friends and family to pray for us.',
    '8-11': 'We worship only God. We ask the saints to pray for us because they are close to God in heaven, like asking a friend to pray for you, only they are with Jesus already.',
    '12-14': 'Catholics honour Mary and the saints but worship God alone. Asking for their prayers is like asking a friend to pray, and Mary said herself that all generations would call her blessed.',
    '15-18': 'The Church distinguishes worship, given to God alone, from honour given to the saints. Because they are united with Christ, their intercession helps us. Devotion to Mary is part of Christian worship because it always leads to her Son.',
  } },
];

export const ALL_COACH: CoachQuestion[] = [...COACH, ...COACH_EXTRA];
