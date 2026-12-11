import type { AgeBand } from '../content/types';
import type { Rank, Season } from '../calendar/litCal';

/**
 * Mass Follower: the order of Mass as steps, with the rubrics that change by day and season.
 * References are to the General Instruction of the Roman Missal (GIRM), checked against the
 * English text on vatican.va. Only paragraphs that were checked are cited.
 */
export const GIRM_SOURCE = 'General Instruction of the Roman Missal, English text on vatican.va';
export const GIRM_VERIFIED = [28, 43, 46, 53, 55, 62, 68, 69, 72, 78, 80, 82, 90, 134, 274, 346] as const;
type Girm = (typeof GIRM_VERIFIED)[number];

export type MassDay = { sunday: boolean; rank: Rank; season: Season };
export type MassPart = 'Introductory Rites' | 'Liturgy of the Word' | 'Liturgy of the Eucharist' | 'Communion Rite' | 'Concluding Rites';

type StepDef = {
  id: string;
  part: MassPart;
  title: string;
  little: string;
  what: string;
  doThis: string;
  why: string;
  girm?: Girm;
  when?: (day: MassDay) => boolean;
  title2?: (day: MassDay) => string;
};

const solemnOrSunday = (d: MassDay) => d.sunday || d.rank === 'solemnity';
const gloriaDay = (d: MassDay) =>
  d.rank === 'solemnity' || d.rank === 'feast' || (d.sunday && d.season !== 'advent' && d.season !== 'lent');

const STEPS: StepDef[] = [
  { id: 'entrance', part: 'Introductory Rites', title: 'Entrance', little: 'We stand up. Mass is starting!', what: 'The priest walks in while we sing.', doThis: 'Stand and join the singing.', why: 'The opening rites gather us into one people ready to hear God and celebrate the Eucharist.', girm: 46 },
  { id: 'greeting', part: 'Introductory Rites', title: 'Sign of the Cross and greeting', little: 'We make the Sign of the Cross.', what: 'We begin in the name of the Father, and of the Son, and of the Holy Spirit.', doThis: 'Make the Sign of the Cross and answer the priest’s greeting.', why: 'The greeting shows that the Lord is present with his gathered people.' },
  { id: 'penitential', part: 'Introductory Rites', title: 'Penitential Act', little: 'We say sorry to God.', what: 'We ask God to forgive us.', doThis: 'Think of one thing to say sorry for.', why: 'We acknowledge our sins and ask for mercy before we hear the Word.' },
  { id: 'gloria', part: 'Introductory Rites', title: 'Gloria', little: 'A happy song to praise God.', what: 'An old hymn of praise that starts with the angels’ song at Christmas.', doThis: 'Sing or say it with everyone.', why: 'An ancient hymn glorifying the Father and the Lamb. It is left out on the Sundays of Advent and Lent.', girm: 53, when: gloriaDay },
  { id: 'collect', part: 'Introductory Rites', title: 'Opening Prayer (Collect)', little: 'The priest prays for us all.', what: 'The priest gathers everyone’s prayers into one.', doThis: 'Be quiet for a moment, then answer “Amen”.', why: 'The silence lets each person bring their own intentions before the priest prays for all.' },
  { id: 'first-reading', part: 'Liturgy of the Word', title: 'First Reading', little: 'Listen to a Bible story.', what: 'A reading, usually from the Old Testament.', doThis: 'Sit and listen for one name or picture.', why: 'In the readings God speaks to his people; the Liturgy of the Word is one of the two main parts of Mass.', girm: 55 },
  { id: 'psalm', part: 'Liturgy of the Word', title: 'Responsorial Psalm', little: 'We sing back to God.', what: 'A song from the Book of Psalms with a line we repeat.', doThis: 'Join in the repeated line.', why: 'The psalm helps us take the reading to heart in prayer.' },
  { id: 'second-reading', part: 'Liturgy of the Word', title: 'Second Reading', little: 'Another reading. Keep listening.', what: 'A reading from the letters of the Apostles.', doThis: 'Listen for advice the first Christians were given.', why: 'Sundays and solemnities have a second reading, usually from an Apostle’s letter.', when: solemnOrSunday },
  { id: 'acclamation', part: 'Liturgy of the Word', title: 'Gospel Acclamation', title2: (d) => (d.season === 'lent' ? 'Gospel Acclamation (no Alleluia in Lent)' : 'Alleluia'), little: 'We stand and sing to welcome Jesus’ words.', what: 'We stand to welcome the Gospel with a joyful song.', doThis: 'Stand up and sing.', why: 'The acclamation is a rite in itself: the assembly greets the Lord who speaks in the Gospel. In Lent another chant replaces the Alleluia.', girm: 62 },
  { id: 'gospel', part: 'Liturgy of the Word', title: 'Gospel', little: 'Now we hear about Jesus!', what: 'A reading about Jesus from Matthew, Mark, Luke or John.', doThis: 'Trace small crosses on your forehead, lips and heart.', why: 'The Gospel is the high point of the Liturgy of the Word.' },
  { id: 'homily', part: 'Liturgy of the Word', title: 'Homily', little: 'The priest talks about the story.', what: 'The priest explains the readings.', doThis: 'Listen for one idea to talk about at home.', why: 'The homily opens up the readings for our life now.', when: () => true },
  { id: 'creed', part: 'Liturgy of the Word', title: 'Creed', little: 'We say what we believe.', what: 'We say together what the Church believes.', doThis: 'Stand and say it together.', why: 'On Sundays and solemnities the whole people answers the Word by professing the faith.', girm: 68, when: solemnOrSunday },
  { id: 'faithful', part: 'Liturgy of the Word', title: 'Prayer of the Faithful', little: 'We pray for other people.', what: 'We pray for the Church, the world, people in need and our parish.', doThis: 'Think of someone to pray for.', why: 'The people exercise their baptismal priesthood by praying for the salvation of all.', girm: 69 },
  { id: 'offertory', part: 'Liturgy of the Eucharist', title: 'Preparation of the Gifts', little: 'Bread and wine go to the altar.', what: 'Bread and wine are brought to the altar.', doThis: 'Offer God your week in your heart.', why: 'At the Last Supper Christ gave the Church the sacrifice and meal that the Mass makes present; the gifts are prepared for it.', girm: 72 },
  { id: 'eucharistic-prayer', part: 'Liturgy of the Eucharist', title: 'Eucharistic Prayer', little: 'The most special part. Jesus comes!', what: 'The great prayer of thanks, when the bread and wine become the Body and Blood of Jesus.', doThis: 'Kneel and stay very still.', why: 'The centre and summit of the whole celebration: the prayer of thanksgiving and sanctification.', girm: 78 },
  { id: 'our-father', part: 'Communion Rite', title: 'The Lord’s Prayer', little: 'We pray the prayer Jesus taught us.', what: 'We pray the Our Father together.', doThis: 'Stand and pray it together.', why: 'We ask for our daily bread and for forgiveness as we prepare for Communion.', girm: 80 },
  { id: 'peace', part: 'Communion Rite', title: 'Sign of Peace', little: 'We share peace with people near us.', what: 'We share a sign of peace.', doThis: 'Offer peace to the people beside you.', why: 'We show the peace and unity of the Church before sharing one Bread.' },
  { id: 'lamb', part: 'Communion Rite', title: 'Lamb of God', little: 'We call Jesus the Lamb of God.', what: 'The priest breaks the Host while we sing.', doThis: 'Sing or say it with everyone.', why: 'The breaking of the one Bread shows that many become one body in Christ.' },
  { id: 'communion', part: 'Communion Rite', title: 'Communion', little: 'People receive Jesus. Say hello to him in your heart.', what: 'People who have made their First Communion receive Jesus.', doThis: 'If you do not receive yet, you can go up for a blessing or pray where you are.', why: 'Those who are properly disposed receive the Lord’s Body and Blood as spiritual food.' },
  { id: 'after-communion', part: 'Communion Rite', title: 'Prayer after Communion', little: 'A quiet thank you.', what: 'A quiet time to say thank you.', doThis: 'Say thank you to Jesus in your own words.', why: 'The prayer after Communion asks that what we received bears fruit.' },
  { id: 'blessing', part: 'Concluding Rites', title: 'Blessing and dismissal', little: 'God blesses us and we go home happy.', what: 'The priest blesses us and sends us out.', doThis: 'Make the Sign of the Cross and answer “Thanks be to God”.', why: 'We are sent out to do good works, praising and blessing God.', girm: 90 },
];

export type MassStep = { id: string; part: MassPart; title: string; text: string; girm: number | null };

function lens(step: StepDef, band: AgeBand): string {
  switch (band) {
    case '2-4':
      return step.little;
    case '5-7':
      return step.what;
    case '8-11':
      return step.what + ' ' + step.doThis;
    case '12-14':
      return step.what + ' ' + step.why;
    case '15-18':
      return step.why + ' ' + step.doThis;
  }
}

/** The steps of Mass for a given day, worded for a child's age band. */
export function massSteps(day: MassDay, band: AgeBand): MassStep[] {
  return STEPS.filter((step) => !step.when || step.when(day)).map((step) => ({
    id: step.id,
    part: step.part,
    title: step.title2 ? step.title2(day) : step.title,
    text: lens(step, band),
    girm: band === '15-18' || band === '12-14' ? step.girm ?? null : null,
  }));
}

export const ALL_STEP_IDS = STEPS.map((s) => s.id);
