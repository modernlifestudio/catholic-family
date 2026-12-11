/** Teen Quiet Room: calm words for worry, discernment and hope. Never a substitute for real people. */
export type QuietRoomTopic = { id: string; title: string; body: string[]; refs: string[]; prayer: string };

export const QUIET_ROOM_SAFETY =
  'If you ever feel unsafe, or think you might hurt yourself, tell a parent or another trusted adult straight away, or contact your local emergency services. You do not have to carry it alone.';

export const QUIET_ROOM: QuietRoomTopic[] = [
  {
    id: 'worry',
    title: 'Worry and peace',
    body: [
      'Worry is not a sign of weak faith. Jesus himself felt anguish in the garden and told his friends.',
      'Saint Paul tells us not to be anxious but to bring everything to God in prayer, with thanksgiving; and God’s peace will guard our hearts and minds.',
      'Name the worry to God, then name it to someone you trust: a parent, a priest, a teacher or a youth leader.',
    ],
    refs: ['Philippians 4:6-7', 'Matthew 11:28-30', 'Luke 22:44'],
    prayer: 'Jesus, I trust in you. Take this worry, and give me your peace.',
  },
  {
    id: 'vocation',
    title: 'What is God asking of me?',
    body: [
      'Everyone has a vocation: first to holiness, then to a way of life such as marriage, priesthood or religious life, or a single life given to others.',
      'Discernment is slow and gentle. Pray, receive the sacraments, notice what brings you lasting peace, and talk it over with someone wise.',
      'Young Samuel did not understand God’s call at first. He said, “Speak, Lord, for your servant is listening.”',
    ],
    refs: ['1 Samuel 3:10', 'Jeremiah 1:5', 'CCC 1533'],
    prayer: 'Lord, show me the path you have for me, and give me courage to follow it.',
  },
  {
    id: 'hope',
    title: 'Catholic hope',
    body: [
      'Hope is not pretending things are fine. It is trusting that God keeps his promises, even when we cannot see how.',
      'Nothing — not failure, loneliness or fear — can separate us from the love of God in Christ Jesus.',
      'The Cross was not the end. Hope looks towards Easter.',
    ],
    refs: ['Romans 8:38-39', 'CCC 1817', 'Hebrews 6:19'],
    prayer: 'God of hope, fill me with joy and peace in believing.',
  },
];
