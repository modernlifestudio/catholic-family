/**
 * Gentle examination of conscience before Confession. Private by design: nothing here is saved,
 * shared or sent; answers live only on the screen while it is open.
 */
export type ExamenAudience = '8-11' | '12-14' | '15-18' | 'parent';
export type ExamenSection = { title: string; ref: string; questions: string[] };

export const EXAMEN_INTRO = 'Take a quiet moment. Ask the Holy Spirit to help you see your heart honestly and kindly. God is not waiting to catch you out; he is waiting to forgive.';
export const EXAMEN_PRIVACY = 'Private: nothing you tap here is saved or shared. It disappears when you leave this screen.';

export const CONFESSION_STEPS = [
  'Pray to the Holy Spirit and think about your sins.',
  'Be sorry, and decide with God’s help to do better.',
  'Tell your sins to the priest. He can never repeat them to anyone.',
  'Listen to the priest’s advice and accept the penance he gives.',
  'Pray an Act of Contrition, receive absolution, and do your penance.',
];

export const EXAMEN: Record<ExamenAudience, ExamenSection[]> = {
  '8-11': [
    { title: 'Loving God', ref: 'Matthew 22:37', questions: ['Did I pray, even a little, each day?', 'Did I use God’s name with respect?', 'Did I go to Mass on Sunday when I could?'] },
    { title: 'Loving my family', ref: 'Exodus 20:12', questions: ['Did I listen to my parents and help at home?', 'Was I kind to my brothers and sisters?', 'Did I sulk or shout to get my way?'] },
    { title: 'Loving others', ref: 'Matthew 22:39', questions: ['Did I tell the truth?', 'Did I leave someone out or tease them?', 'Did I take something that was not mine?', 'Did I share and help when I could?'] },
  ],
  '12-14': [
    { title: 'God first', ref: 'Exodus 20:2-8', questions: ['Have I made time for prayer, or let other things crowd God out?', 'Have I missed Sunday Mass through my own choice?', 'Have I mocked faith or holy things to fit in?'] },
    { title: 'Home and friends', ref: 'Ephesians 4:31-32', questions: ['Have I been respectful to my parents, or hidden things from them?', 'Have I gossiped, spread rumours or joined in unkindness online?', 'Have I excluded or bullied someone?'] },
    { title: 'Truth and self-control', ref: 'Philippians 4:8', questions: ['Have I lied or cheated in schoolwork?', 'Have I let screens or games take over my time?', 'Have I looked at things online that do not respect myself or others?'] },
  ],
  '15-18': [
    { title: 'Faith and worship', ref: 'CCC 2084-2132', questions: ['Have I put God first, or let success, image or comfort become idols?', 'Have I neglected prayer, Sunday Mass or the sacraments?', 'Have I been ashamed to be known as a Christian?'] },
    { title: 'Relationships', ref: 'CCC 2196-2246', questions: ['Have I honoured my parents and others in authority, even when I disagree?', 'Have I used people, or treated anyone as less than a person?', 'Have I respected chastity in thought, word and action?'] },
    { title: 'Justice and truth', ref: 'CCC 2401-2513', questions: ['Have I been honest in work, study and money?', 'Have I damaged someone’s reputation, in person or online?', 'Have I ignored people in need when I could help?'] },
  ],
  parent: [
    { title: 'God in our home', ref: 'Deuteronomy 6:6-7', questions: ['Have I prayed with my children, and let them see me pray?', 'Have I made Sunday a day for God and family?'] },
    { title: 'Love and patience', ref: '1 Corinthians 13:4-7', questions: ['Have I been patient, or let stress turn into harshness?', 'Have I listened to my spouse and children, and asked for forgiveness when I was wrong?', 'Have I given my children my time, not only my presence?'] },
    { title: 'Example and justice', ref: 'Matthew 5:16', questions: ['Have I spoken about others in front of my children in ways I would not want copied?', 'Have I been honest at work and generous to those in need?'] },
  ],
};
