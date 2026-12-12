/**
 * Lectio Divina for teens: Read, Reflect, Pray, Rest. Twelve Gospel passages.
 * The passage is read from the family Bible; the app gives the reference, a focus and prompts.
 * Meditation on Scripture is warmly encouraged by the Church (CCC 2708).
 */
export type LectioPath = { id: string; title: string; ref: string; focus: string; reflect: string[]; pray: string; rest: string };

export const LECTIO_STEPS = [
  { id: 'read', title: 'Read', body: 'Find a quiet spot. Read the passage slowly, twice. Notice a word or line that stands out.' },
  { id: 'reflect', title: 'Reflect', body: 'Stay with that word or line. What is God saying to you through it today?' },
  { id: 'pray', title: 'Pray', body: 'Talk to God about it, honestly, in your own words.' },
  { id: 'rest', title: 'Rest', body: 'Be still with God for a minute. No words needed.' },
] as const;

export const LECTIO_PATHS: LectioPath[] = [
  { id: 'storm', title: 'Jesus calms the storm', ref: 'Mark 4:35-41', focus: 'Fear and trust', reflect: ['What “storm” is going on in your life right now?', 'Where is Jesus in the boat with you?'], pray: 'Jesus, here is what I am afraid of. Help me trust you.', rest: 'Imagine the sea going still. Breathe slowly and rest in his peace.' },
  { id: 'vine', title: 'The vine and the branches', ref: 'John 15:1-11', focus: 'Staying connected', reflect: ['What helps you stay connected to Jesus?', 'What drains you or cuts you off?'], pray: 'Lord, help me stay close to you this week.', rest: 'Rest as a branch rests on the vine.' },
  { id: 'samaritan-woman', title: 'The woman at the well', ref: 'John 4:5-42', focus: 'Being known and loved', reflect: ['Jesus knows everything about her and still offers living water. How does that feel?', 'What are you thirsty for?'], pray: 'Jesus, you know me completely. Give me your living water.', rest: 'Sit with the thought: I am fully known and fully loved.' },
  { id: 'prodigal', title: 'The forgiving father', ref: 'Luke 15:11-32', focus: 'Mercy', reflect: ['Are you more like the younger son or the older son today?', 'How does the father run to meet you?'], pray: 'Father, thank you for always running to meet me.', rest: 'Picture being welcomed home without a lecture.' },
  { id: 'zacchaeus', title: 'Zacchaeus', ref: 'Luke 19:1-10', focus: 'A fresh start', reflect: ['What makes Zacchaeus climb the tree?', 'What would change if Jesus came to your house today?'], pray: 'Jesus, I want to see you. Come to my home and my heart.', rest: 'Hear Jesus calling your name, gently.' },
  { id: 'beatitudes', title: 'The Beatitudes', ref: 'Matthew 5:1-12', focus: 'True happiness', reflect: ['Which beatitude surprises you most?', 'Which one do you most need today?'], pray: 'Lord, teach me what real happiness is.', rest: 'Let one beatitude repeat quietly in your mind.' },
  { id: 'walking-water', title: 'Peter walks on the water', ref: 'Matthew 14:22-33', focus: 'Courage', reflect: ['When have you stepped out in faith?', 'What makes you take your eyes off Jesus?'], pray: 'Jesus, when I start to sink, catch me.', rest: 'Feel his hand holding yours.' },
  { id: 'emmaus', title: 'The road to Emmaus', ref: 'Luke 24:13-35', focus: 'Recognising Jesus', reflect: ['Where might Jesus be walking beside you without you noticing?', 'When did your heart last “burn” with faith?'], pray: 'Stay with me, Lord. Help me recognise you.', rest: 'Walk slowly in your imagination beside him.' },
  { id: 'martha-mary', title: 'Martha and Mary', ref: 'Luke 10:38-42', focus: 'Busy or present', reflect: ['Are you more Martha or Mary this week?', 'What “one thing” is Jesus inviting you to?'], pray: 'Jesus, help me slow down and be with you.', rest: 'Sit at his feet for one quiet minute.' },
  { id: 'good-shepherd', title: 'The Good Shepherd', ref: 'John 10:1-18', focus: 'Belonging', reflect: ['What other voices compete with the Shepherd’s voice?', 'How does it feel to be known by name?'], pray: 'Good Shepherd, help me hear your voice.', rest: 'Rest like a sheep that is safe and known.' },
  { id: 'feet', title: 'Jesus washes feet', ref: 'John 13:1-17', focus: 'Serving', reflect: ['Why does Peter find it hard to let Jesus serve him?', 'Whose “feet” could you wash this week?'], pray: 'Jesus, give me a servant’s heart.', rest: 'Let yourself be served by him without arguing.' },
  { id: 'great-commission', title: 'Go and make disciples', ref: 'Matthew 28:16-20', focus: 'Mission', reflect: ['Some of the disciples doubted, yet Jesus still sent them. What does that tell you?', 'Who is one person you could encourage in faith?'], pray: 'Jesus, you are with me always. Send me.', rest: 'Rest in his promise: I am with you always.' },
];

export function lectioById(id: string): LectioPath | null {
  return LECTIO_PATHS.find((p) => p.id === id) ?? null;
}
