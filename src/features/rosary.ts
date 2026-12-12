import type { MysterySetId } from '../logic/uxWave2';

/**
 * Family Rosary companion. Reflections are written in our own words. Scripture lines are short
 * paraphrases with the reference, so families can open their own Bible. Days follow
 * Rosarium Virginis Mariae 38; the Rosary itself: CCC 971, 2708.
 */
export type Decade = { title: string; ref: string; verse: string; young: string; older: string; fruit: string };
export type MysterySet = { id: MysterySetId; title: string; days: string; decades: Decade[] };

export const ROSARY_SETS: MysterySet[] = [
  {
    id: 'joyful',
    title: 'Joyful Mysteries',
    days: 'Mondays and Saturdays',
    decades: [
      { title: 'The Annunciation', ref: 'Luke 1:26-38', verse: 'Mary tells the angel she is the Lord’s servant: let it happen as God says.', young: 'An angel visits Mary. Mary says yes to God. We can say yes to God too.', older: 'Mary’s yes is free and trusting. She asks an honest question, then gives her whole life. Where is God asking our family for a yes this week?', fruit: 'Humility' },
      { title: 'The Visitation', ref: 'Luke 1:39-56', verse: 'Elizabeth greets Mary, and the baby in her womb leaps for joy.', young: 'Mary hurries to help her cousin Elizabeth. Who can we help today?', older: 'Mary carries Jesus to someone else straight away. Real faith turns outward. Think of one person who needs a visit, a call or a kind message.', fruit: 'Love of neighbour' },
      { title: 'The Birth of Jesus', ref: 'Luke 2:1-20', verse: 'Mary laid her baby in a manger, because there was no room for them.', young: 'Baby Jesus is born in a stable. The shepherds come to see him.', older: 'God comes small and poor, first to shepherds. Greatness in God’s eyes looks different. What simple thing can we give up so there is more room for others?', fruit: 'Poverty of spirit' },
      { title: 'The Presentation in the Temple', ref: 'Luke 2:22-38', verse: 'Simeon takes the child in his arms and praises God: now I have seen your salvation.', young: 'Mary and Joseph bring baby Jesus to God’s house. Old Simeon and Anna are so happy.', older: 'Simeon and Anna waited faithfully for years. Patience and prayer let them recognise Jesus. Who are the faithful older people in our lives?', fruit: 'Obedience' },
      { title: 'Finding Jesus in the Temple', ref: 'Luke 2:41-52', verse: 'Jesus asks his parents: did you not know I must be in my Father’s house?', young: 'Jesus is lost for three days. Mary and Joseph find him in the Temple.', older: 'Mary and Joseph searched with worry and love. Sometimes Jesus feels far away; we keep looking, and we find him in prayer and at Mass.', fruit: 'Joy in finding Jesus' },
    ],
  },
  {
    id: 'luminous',
    title: 'Luminous Mysteries',
    days: 'Thursdays',
    decades: [
      { title: 'The Baptism of Jesus', ref: 'Matthew 3:13-17', verse: 'A voice from heaven says: this is my beloved Son, with whom I am pleased.', young: 'Jesus is baptised in the river. God the Father says, “This is my Son.”', older: 'At our own Baptism God called each of us his beloved child (CCC 1213). Remember your Baptism day and thank God for it.', fruit: 'Living as God’s children' },
      { title: 'The Wedding at Cana', ref: 'John 2:1-11', verse: 'Mary tells the servants: do whatever he tells you.', young: 'At a wedding party, Jesus turns water into wine because Mary asks him.', older: 'Mary notices a need and brings it to Jesus. Her advice still stands: do whatever he tells you. What would Jesus ask of us today?', fruit: 'Trust in Mary’s prayers' },
      { title: 'Jesus Proclaims the Kingdom', ref: 'Mark 1:14-15', verse: 'The kingdom of God is near: turn back to God and believe the good news.', young: 'Jesus tells everyone the good news: God loves us and wants us close.', older: 'Jesus invites people to turn around and believe. Turning back to God is a daily thing, especially in Confession.', fruit: 'Conversion of heart' },
      { title: 'The Transfiguration', ref: 'Matthew 17:1-8', verse: 'On the mountain Jesus’ face shines like the sun.', young: 'On a mountain Jesus shines bright, brighter than the sun!', older: 'The disciples glimpse Jesus’ glory before the hard days of the Passion. Moments of light in prayer strengthen us for difficult times.', fruit: 'Desire for holiness' },
      { title: 'The Institution of the Eucharist', ref: 'Luke 22:14-20', verse: 'Jesus takes bread, gives thanks and says: this is my body, given for you.', young: 'At the Last Supper Jesus gives us himself in Holy Communion.', older: 'The Eucharist is the source and summit of Christian life (CCC 1324). How can we prepare our hearts better for next Sunday?', fruit: 'Love of the Eucharist' },
    ],
  },
  {
    id: 'sorrowful',
    title: 'Sorrowful Mysteries',
    days: 'Tuesdays and Fridays',
    decades: [
      { title: 'The Agony in the Garden', ref: 'Luke 22:39-46', verse: 'Jesus prays: Father, not my will but yours be done.', young: 'Jesus is sad and prays to his Father in a garden at night.', older: 'Jesus brings fear and sorrow honestly to his Father (CCC 612). We can bring our worries to God too, and ask for his will.', fruit: 'Trust in God’s will' },
      { title: 'Jesus is Scourged', ref: 'John 19:1', verse: 'Pilate has Jesus taken away and whipped.', young: 'Jesus is hurt by soldiers, and he is very brave and gentle.', older: 'Jesus suffers in his body for us. We pray for people who are hurt, and for anyone in pain today.', fruit: 'Purity and self-control' },
      { title: 'Jesus is Crowned with Thorns', ref: 'Matthew 27:27-31', verse: 'The soldiers twist thorns into a crown and mock him as a king.', young: 'The soldiers laugh at Jesus. Jesus is a kind king.', older: 'Jesus is mocked and keeps silent. When people laugh at faith, or at us, he understands. We pray for courage and for those who mock.', fruit: 'Courage' },
      { title: 'Jesus Carries the Cross', ref: 'John 19:16-17', verse: 'Carrying the cross himself, Jesus goes out to the Place of the Skull.', young: 'Jesus carries a heavy cross. Simon helps him carry it.', older: 'Simon of Cyrene was made to help, and found himself close to Jesus. Whose heavy load could we help carry?', fruit: 'Patience' },
      { title: 'Jesus Dies on the Cross', ref: 'Luke 23:33-46', verse: 'Jesus prays: Father, forgive them. Into your hands I commend my spirit.', young: 'Jesus dies on the cross because he loves us so much. He forgives.', older: 'From the cross Jesus forgives. Love goes all the way. Is there anyone our family needs to forgive?', fruit: 'Forgiveness' },
    ],
  },
  {
    id: 'glorious',
    title: 'Glorious Mysteries',
    days: 'Wednesdays and Sundays',
    decades: [
      { title: 'The Resurrection', ref: 'Mark 16:1-7', verse: 'The angel says: do not be afraid. He has risen. He is not here.', young: 'Jesus is alive again! Happy Easter!', older: 'The Resurrection is the heart of our faith (CCC 639). Death does not have the last word. Name one sign of new life you have seen this week.', fruit: 'Faith' },
      { title: 'The Ascension', ref: 'Acts 1:6-11', verse: 'Jesus is lifted up and a cloud takes him from their sight.', young: 'Jesus goes up to heaven to be with his Father. He is still with us.', older: 'Jesus goes ahead of us so we can follow (CCC 661 tells of this hope). Before he goes, he gives his friends a job: be my witnesses.', fruit: 'Hope' },
      { title: 'The Holy Spirit Comes', ref: 'Acts 2:1-4', verse: 'Tongues like fire rest on each of them, and they are filled with the Holy Spirit.', young: 'The Holy Spirit comes like wind and fire. The friends of Jesus are brave now.', older: 'The Spirit turned frightened people into bold witnesses. Ask for one gift of the Spirit you need right now (CCC 1831).', fruit: 'Love of God and wisdom' },
      { title: 'The Assumption of Mary', ref: 'Revelation 12:1', verse: 'A great sign appears in heaven: a woman clothed with the sun.', young: 'God takes Mary, body and soul, to heaven to be with Jesus.', older: 'Mary shares already in her Son’s Resurrection, a sign of what God promises us (CCC 966). Our bodies matter to God.', fruit: 'Grace of a holy death' },
      { title: 'Mary is Crowned Queen of Heaven', ref: 'Revelation 12:1', verse: 'On her head is a crown of twelve stars.', young: 'Mary is Queen of Heaven. She is our mother too, and she prays for us.', older: 'Mary is honoured as Queen because she is the Mother of the King, and she is mother to us in the order of grace (CCC 966-970).', fruit: 'Trust in Mary’s care' },
    ],
  },
];

export function mysterySet(id: MysterySetId): MysterySet {
  return ROSARY_SETS.find((set) => set.id === id) ?? ROSARY_SETS[0];
}

/** How to pray it, in our own words. Prayers themselves open from the Prayer Book. */
export const ROSARY_STEPS = [
  'Hold the cross, make the Sign of the Cross and pray the Apostles’ Creed.',
  'On the first large bead, pray the Our Father. On the next three, a Hail Mary each, then the Glory Be.',
  'For each decade: name the mystery, pray the Our Father, ten Hail Marys and the Glory Be.',
  'Many families add the Fatima prayer after each Glory Be.',
  'Finish with the Hail, Holy Queen and the Sign of the Cross.',
];

/** A short, kind option for little ones and busy evenings. */
export const ROSARY_SHORT_NOTE = 'One decade is a lovely family prayer. You can pray a single decade together and stop there.';
