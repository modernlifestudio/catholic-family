import type { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Picture-first games for ages 2-7. Big pictures, a spoken prompt on Listen, gentle feedback,
 * and no scores. Every round can be tried again.
 */
export type PicIcon = keyof typeof MaterialCommunityIcons.glyphMap;
export type PicChoice = { id: string; label: string; icon: PicIcon; tone?: 'violet' | 'green' | 'gold' | 'rose' | 'red' | 'navy' | 'teal' };
export type PicRound = { prompt: string; choices: PicChoice[]; answer: string; why: string };
export type PictureGame = { id: string; title: string; blurb: string; icon: PicIcon; kind: 'choose' | 'pairs'; rounds: PicRound[]; pairs?: PicChoice[] };

const c = (id: string, label: string, icon: PicIcon, tone?: PicChoice['tone']): PicChoice => ({ id, label, icon, tone });

export const PICTURE_GAMES: PictureGame[] = [
  {
    id: 'find-it',
    title: 'Find it in church',
    blurb: 'Hear a word, tap the picture',
    icon: 'church',
    kind: 'choose',
    rounds: [
      { prompt: 'Can you find the candle?', choices: [c('candle', 'Candle', 'candle'), c('bell', 'Bell', 'bell'), c('book', 'Book', 'book-cross')], answer: 'candle', why: 'Candles remind us Jesus is our light.' },
      { prompt: 'Can you find the cross?', choices: [c('heart', 'Heart', 'heart'), c('cross', 'Cross', 'cross'), c('star', 'Star', 'star')], answer: 'cross', why: 'Jesus died on the cross because he loves us.' },
      { prompt: 'Can you find the special cup?', choices: [c('chalice', 'Chalice', 'glass-wine'), c('water', 'Water', 'water'), c('candle', 'Candle', 'candle')], answer: 'chalice', why: 'The chalice is the special cup used at Mass.' },
      { prompt: 'Can you find the Bible?', choices: [c('bell', 'Bell', 'bell'), c('gift', 'Gift', 'gift'), c('book', 'Bible', 'book-cross')], answer: 'book', why: 'The Bible is God’s word for us.' },
      { prompt: 'Can you find the church?', choices: [c('church', 'Church', 'church'), c('home', 'Home', 'home-heart'), c('tree', 'Tree', 'tree')], answer: 'church', why: 'The church is God’s house, where we go to Mass.' },
      { prompt: 'Can you find praying hands?', choices: [c('wave', 'Waving', 'hand-wave'), c('pray', 'Praying', 'hands-pray'), c('heart', 'Heart', 'heart')], answer: 'pray', why: 'We put our hands together to talk to God.' },
    ],
  },
  {
    id: 'season-colours',
    title: 'Colours of the Church year',
    blurb: 'Match the season to its colour',
    icon: 'palette-outline',
    kind: 'choose',
    rounds: [
      { prompt: 'Advent is getting ready for Jesus. Which colour?', choices: [c('violet', 'Purple', 'circle', 'violet'), c('green', 'Green', 'circle', 'green'), c('red', 'Red', 'circle', 'red')], answer: 'violet', why: 'Purple means getting ready and saying sorry.' },
      { prompt: 'Christmas! Which colour?', choices: [c('green', 'Green', 'circle', 'green'), c('gold', 'White and gold', 'circle', 'gold'), c('violet', 'Purple', 'circle', 'violet')], answer: 'gold', why: 'White and gold are for the happiest feasts.' },
      { prompt: 'Ordinary Time is the growing season. Which colour?', choices: [c('red', 'Red', 'circle', 'red'), c('green', 'Green', 'circle', 'green'), c('rose', 'Rose', 'circle', 'rose')], answer: 'green', why: 'Green is for growing, like plants.' },
      { prompt: 'Pentecost: the Holy Spirit came like fire. Which colour?', choices: [c('red', 'Red', 'fire', 'red'), c('green', 'Green', 'circle', 'green'), c('violet', 'Purple', 'circle', 'violet')], answer: 'red', why: 'Red is the colour of fire and of the Holy Spirit.' },
      { prompt: 'Easter! Jesus is alive. Which colour?', choices: [c('violet', 'Purple', 'circle', 'violet'), c('gold', 'White and gold', 'egg-easter', 'gold'), c('red', 'Red', 'circle', 'red')], answer: 'gold', why: 'Easter is the biggest celebration of all: white and gold.' },
      { prompt: 'Lent is our forty days with Jesus. Which colour?', choices: [c('green', 'Green', 'circle', 'green'), c('violet', 'Purple', 'circle', 'violet'), c('gold', 'White and gold', 'circle', 'gold')], answer: 'violet', why: 'Purple is for Lent too: praying, sharing and saying sorry.' },
    ],
  },
  {
    id: 'sacrament-pictures',
    title: 'Sacrament pictures',
    blurb: 'Which picture goes with each sacrament?',
    icon: 'water',
    kind: 'choose',
    rounds: [
      { prompt: 'Baptism uses…', choices: [c('water', 'Water', 'water'), c('ring', 'Rings', 'ring'), c('bread', 'Bread', 'bread-slice-outline')], answer: 'water', why: 'At Baptism water is poured and we join God’s family.' },
      { prompt: 'Holy Communion is Jesus in…', choices: [c('bread', 'The Host', 'bread-slice-outline'), c('fire', 'Fire', 'fire'), c('oil', 'Oil', 'bottle-tonic')], answer: 'bread', why: 'In Holy Communion we receive Jesus.' },
      { prompt: 'At Confirmation the Holy Spirit comes like…', choices: [c('ring', 'Rings', 'ring'), c('fire', 'Fire', 'fire'), c('water', 'Water', 'water')], answer: 'fire', why: 'The Holy Spirit came like flames of fire at Pentecost.' },
      { prompt: 'At a wedding, people give each other…', choices: [c('ring', 'Rings', 'ring'), c('candle', 'Candle', 'candle'), c('book', 'Book', 'book-cross')], answer: 'ring', why: 'Rings are a sign of a promise that lasts for ever.' },
      { prompt: 'In Confession, God gives us…', choices: [c('heart', 'Forgiveness', 'heart'), c('bell', 'A bell', 'bell'), c('star', 'A star', 'star')], answer: 'heart', why: 'God always forgives when we are sorry.' },
      { prompt: 'When someone is very ill, the priest anoints them with…', choices: [c('oil', 'Holy oil', 'bottle-tonic'), c('fire', 'Fire', 'fire'), c('gift', 'A gift', 'gift')], answer: 'oil', why: 'Holy oil brings Jesus’ comfort and strength to the sick.' },
    ],
  },
  {
    id: 'creation',
    title: 'God made it!',
    blurb: 'Tap what God made on each day',
    icon: 'tree',
    kind: 'choose',
    rounds: [
      { prompt: 'God made the light. Which one shines?', choices: [c('sun', 'Sun', 'weather-sunny'), c('fish', 'Fish', 'fish'), c('tree', 'Tree', 'tree')], answer: 'sun', why: 'God said, “Let there be light!”' },
      { prompt: 'God made the plants. Which one grows?', choices: [c('tree', 'Tree', 'tree'), c('moon', 'Moon', 'weather-night'), c('duck', 'Duck', 'duck')], answer: 'tree', why: 'God made trees and flowers grow.' },
      { prompt: 'God made the night sky. Which one?', choices: [c('moon', 'Moon', 'weather-night'), c('cow', 'Cow', 'cow'), c('flower', 'Flower', 'flower')], answer: 'moon', why: 'God made the moon and the stars.' },
      { prompt: 'God made creatures in the sea. Which one swims?', choices: [c('horse', 'Horse', 'horse'), c('fish', 'Fish', 'fish'), c('owl', 'Owl', 'owl')], answer: 'fish', why: 'God filled the sea with fish.' },
      { prompt: 'God made birds. Which one flies?', choices: [c('owl', 'Owl', 'owl'), c('rabbit', 'Rabbit', 'rabbit'), c('turtle', 'Turtle', 'turtle')], answer: 'owl', why: 'God made birds to fly in the sky.' },
      { prompt: 'God made people, and loves each one. Who is it?', choices: [c('family', 'A family', 'human-male-female-child'), c('cat', 'Cat', 'cat'), c('tree', 'Tree', 'tree')], answer: 'family', why: 'God made us in his image, and saw it was very good.' },
    ],
  },
  {
    id: 'ark-pairs',
    title: 'Noah’s Ark pairs',
    blurb: 'Find the two of each animal',
    icon: 'ferry',
    kind: 'pairs',
    rounds: [],
    pairs: [c('elephant', 'Elephant', 'elephant'), c('rabbit', 'Rabbit', 'rabbit'), c('horse', 'Horse', 'horse'), c('duck', 'Duck', 'duck'), c('cow', 'Cow', 'cow'), c('owl', 'Owl', 'owl')],
  },
];

export function pictureGameById(id: string): PictureGame | null {
  return PICTURE_GAMES.find((g) => g.id === id) ?? null;
}

/** Gentle words only. Never "wrong". */
export const GENTLE = { yes: 'Yes! Well found.', again: 'Let’s look again together.' };
