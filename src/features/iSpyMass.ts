import type { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * I Spy at Mass: a silent picture checklist for ages 2-7. No sound, no scores.
 * Each item has a line for little ones and a line for 5-7s.
 */
export type SpyIcon = keyof typeof MaterialCommunityIcons.glyphMap;
export type SpyItem = { id: string; name: string; icon: SpyIcon; kind: 'thing' | 'moment'; little: string; bigger: string };

export const I_SPY_ITEMS: SpyItem[] = [
  { id: 'altar', name: 'The altar', icon: 'table-furniture', kind: 'thing', little: 'The big special table.', bigger: 'The altar is the table where the bread and wine become Jesus.' },
  { id: 'tabernacle', name: 'The tabernacle', icon: 'church', kind: 'thing', little: 'Jesus’ golden house.', bigger: 'Jesus in the Blessed Sacrament is kept safe in the tabernacle.' },
  { id: 'sanctuary-lamp', name: 'The sanctuary lamp', icon: 'lamp', kind: 'thing', little: 'A little red light.', bigger: 'The lamp near the tabernacle is lit to show Jesus is there.' },
  { id: 'crucifix', name: 'The crucifix', icon: 'cross', kind: 'thing', little: 'Jesus on the cross.', bigger: 'The crucifix reminds us Jesus gave his life because he loves us.' },
  { id: 'candles', name: 'Candles', icon: 'candle', kind: 'thing', little: 'Little lights.', bigger: 'Candles remind us that Jesus is the Light of the World.' },
  { id: 'ambo', name: 'The ambo', icon: 'podium', kind: 'thing', little: 'Where we hear God’s word.', bigger: 'The ambo is the stand where the readings and Gospel are read.' },
  { id: 'gospel-book', name: 'The Book of the Gospels', icon: 'book-cross', kind: 'thing', little: 'A special book about Jesus.', bigger: 'Sometimes it is carried high, because it holds the words of Jesus.' },
  { id: 'chalice', name: 'The chalice', icon: 'glass-wine', kind: 'thing', little: 'A special cup.', bigger: 'The chalice holds the wine that becomes the Blood of Jesus.' },
  { id: 'vestments', name: 'The priest’s colour', icon: 'tshirt-crew', kind: 'thing', little: 'What colour is Father wearing?', bigger: 'Green, purple, white, red or rose: the colour tells us the season.' },
  { id: 'holy-water', name: 'Holy water', icon: 'water', kind: 'thing', little: 'Water at the door.', bigger: 'We bless ourselves with holy water to remember our Baptism.' },
  { id: 'font', name: 'The baptism font', icon: 'water-outline', kind: 'thing', little: 'Where babies are baptised.', bigger: 'The font is where people are baptised into God’s family.' },
  { id: 'mary', name: 'Mary', icon: 'flower-tulip', kind: 'thing', little: 'Jesus’ mummy.', bigger: 'Look for a statue or picture of Mary, Jesus’ mother and ours.' },
  { id: 'stations', name: 'Stations of the Cross', icon: 'map-marker', kind: 'thing', little: 'Pictures of Jesus on the walls.', bigger: 'Fourteen pictures show Jesus’ journey to the cross.' },
  { id: 'procession', name: 'Walking in', icon: 'account-group', kind: 'moment', little: 'Everyone walks in.', bigger: 'At the start, the priest and servers walk in while we sing.' },
  { id: 'gospel-stand', name: 'Standing for the Gospel', icon: 'human-handsup', kind: 'moment', little: 'We stand up for Jesus’ words.', bigger: 'We stand to listen to the Gospel, the good news of Jesus.' },
  { id: 'gifts', name: 'Bringing the gifts', icon: 'gift', kind: 'moment', little: 'Bread and wine come up.', bigger: 'People carry the bread and wine to the altar.' },
  { id: 'elevation', name: 'Holding up the Host', icon: 'bread-slice-outline', kind: 'moment', little: 'Father holds up Jesus.', bigger: 'The priest lifts the Host and chalice. We look and say in our hearts: my Lord and my God.' },
  { id: 'peace', name: 'The sign of peace', icon: 'hand-wave', kind: 'moment', little: 'We share peace.', bigger: 'We share a sign of Jesus’ peace with people near us.' },
];
