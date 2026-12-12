/**
 * UK and Ireland: Catholic home customs and Holy Days of Obligation, in our own words.
 * Holy Day rules follow the bishops' conferences of England and Wales, Scotland and Ireland.
 * Families should always check their parish newsletter, as some days move when they fall next to a Sunday.
 */
export type Nation = 'England & Wales' | 'Scotland' | 'Ireland';
export const NATIONS: Nation[] = ['England & Wales', 'Scotland', 'Ireland'];

export type HolyDayRule = { nation: Nation; days: { name: string; date: string; note?: string }[]; moved: string; source: string };

export const HOLY_DAY_RULES: HolyDayRule[] = [
  {
    nation: 'England & Wales',
    days: [
      { name: 'Christmas Day', date: '25 December', note: 'Always kept on the day.' },
      { name: 'The Epiphany', date: '6 January' },
      { name: 'The Ascension', date: 'Thursday, 40 days after Easter' },
      { name: 'Saints Peter and Paul', date: '29 June' },
      { name: 'The Assumption of Mary', date: '15 August' },
      { name: 'All Saints', date: '1 November' },
    ],
    moved: 'Corpus Christi is celebrated on the Sunday after Trinity Sunday. When the Epiphany, Saints Peter and Paul, the Assumption or All Saints fall on a Saturday or a Monday, they move to the Sunday.',
    source: 'Catholic Bishops’ Conference of England and Wales (2006 and 2017 decrees)',
  },
  {
    nation: 'Scotland',
    days: [
      { name: 'Christmas Day', date: '25 December', note: 'Always kept on the day.' },
      { name: 'The Ascension', date: 'Thursday, 40 days after Easter' },
      { name: 'Saints Peter and Paul', date: '29 June' },
      { name: 'The Assumption of Mary', date: '15 August' },
      { name: 'All Saints', date: '1 November' },
    ],
    moved: 'The Epiphany and Corpus Christi are celebrated on Sunday. When Saints Peter and Paul or the Assumption fall on a Saturday or a Monday, they move to the Sunday. When All Saints falls on a Saturday it moves to the Sunday and All Souls moves to Monday 3 November; when it falls on a Monday it is kept on the Monday.',
    source: 'Bishops’ Conference of Scotland (2018 decree)',
  },
  {
    nation: 'Ireland',
    days: [
      { name: 'Christmas Day', date: '25 December' },
      { name: 'The Epiphany', date: '6 January' },
      { name: 'Saint Patrick', date: '17 March' },
      { name: 'The Assumption of Mary', date: '15 August' },
      { name: 'All Saints', date: '1 November' },
      { name: 'The Immaculate Conception', date: '8 December' },
    ],
    moved: 'The Ascension and Corpus Christi are celebrated on Sunday. When 8 December falls on a Sunday of Advent, the Immaculate Conception moves to Monday 9 December.',
    source: 'Irish Catholic Bishops’ Conference',
  },
];

export type CustomSeason = 'Advent & Christmas' | 'Ordinary Time (winter)' | 'Lent & Easter' | 'Summer feasts' | 'Autumn';
export type HomeCustom = { id: string; title: string; when: string; season: CustomSeason; nations: Nation[]; holyDay?: boolean; about: string; ideas: string[]; ref: string };

const ALL: Nation[] = ['England & Wales', 'Scotland', 'Ireland'];

export const HOME_CUSTOMS: HomeCustom[] = [
  { id: 'advent-wreath', title: 'The Advent wreath', when: 'From the First Sunday of Advent', season: 'Advent & Christmas', nations: ALL, about: 'Four candles on a ring of evergreen: three purple and one rose. A new candle is lit each Sunday as Christmas draws near, reminding us that Jesus is the Light of the world.', ideas: ['Light the candles at the evening meal and say a short prayer.', 'Let the youngest blow out the candles (with help).', 'Add one small Advent kindness each week.'], ref: 'John 8:12' },
  { id: 'christingle', title: 'Christingle', when: 'Advent and Christmas', season: 'Advent & Christmas', nations: ['England & Wales', 'Scotland'], about: 'A custom shared with other Christians across Britain: an orange for the world, a red ribbon for Christ’s love, sweets for God’s gifts and a candle for Jesus the Light.', ideas: ['Make one Christingle each and talk about what each part means.', 'Light them together in a darkened room and sing a carol.'], ref: 'John 1:5' },
  { id: 'crib-blessing', title: 'Blessing the crib', when: 'Christmas Eve', season: 'Advent & Christmas', nations: ALL, about: 'Many families set up the crib in Advent but keep the manger empty until Christmas Eve. Then the youngest places the baby Jesus and the family blesses the crib together.', ideas: ['Bring the Wise Men slowly across the room until the Epiphany.', 'Ask your priest to bless the crib, or say a family blessing with holy water.'], ref: 'Luke 2:7' },
  { id: 'epiphany-chalking', title: 'Epiphany door chalking', when: 'The Epiphany', season: 'Advent & Christmas', nations: ALL, holyDay: true, about: 'Families write the year and the letters C+M+B above the front door with blessed chalk. The letters recall the Wise Men, Caspar, Melchior and Balthasar, and the Latin blessing “May Christ bless this house”.', ideas: ['Ask the parish for blessed chalk.', 'Each person traces one letter or number above the door.', 'Pray for everyone who will visit your home this year.'], ref: 'Matthew 2:1-12' },
  { id: 'st-brigid-cross', title: 'St Brigid’s Cross', when: '1 February', season: 'Ordinary Time (winter)', nations: ['Ireland', 'England & Wales', 'Scotland'], about: 'In Ireland families weave a cross from rushes on St Brigid’s Day and hang it by the door or in the kitchen, asking God’s protection on the home for the year.', ideas: ['Weave a cross from rushes, straws or paper strips.', 'Hang last year’s cross somewhere special or bury it in the garden.', 'Read the Quiet Pages colouring of St Brigid.'], ref: 'Psalm 127:1' },
  { id: 'candlemas', title: 'Candlemas', when: '2 February', season: 'Ordinary Time (winter)', nations: ALL, about: 'The Presentation of the Lord, forty days after Christmas. Candles are blessed at Mass because Simeon called Jesus “a light for the nations”.', ideas: ['Bring a family candle to Mass to be blessed.', 'Light it at home whenever someone is ill or worried.'], ref: 'Luke 2:22-32' },
  { id: 'st-david', title: 'St David’s Day', when: '1 March', season: 'Lent & Easter', nations: ['England & Wales'], about: 'St David, patron of Wales, told his monks to “do the little things”. Families wear a daffodil or a leek and share Welsh cakes.', ideas: ['Choose one “little thing” to do for someone today.', 'Colour the St David Quiet Page.'], ref: 'Luke 16:10' },
  { id: 'shrove-tuesday', title: 'Shrove Tuesday (Pancake Day)', when: 'The day before Ash Wednesday', season: 'Lent & Easter', nations: ALL, about: '“Shrove” comes from being shriven, forgiven in Confession, before Lent begins. Families once used up eggs, butter and sugar before the Lenten fast, which is why we make pancakes.', ideas: ['Make pancakes together and talk about what to give up or take up for Lent.', 'Make a family plan for Confession during Lent.'], ref: 'Joel 2:12-13' },
  { id: 'ash-wednesday', title: 'Ash Wednesday', when: 'Start of Lent', season: 'Lent & Easter', nations: ALL, about: 'Ashes are marked on our foreheads as a sign that we are sorry and want to turn back to God. It is a day of fasting and abstinence for adults.', ideas: ['Go to Mass or a service of ashes as a family.', 'Set up a Lent corner with a purple cloth, a cross and a bowl for alms.'], ref: 'Joel 2:12' },
  { id: 'st-patrick', title: 'St Patrick’s Day', when: '17 March', season: 'Lent & Easter', nations: ['Ireland', 'England & Wales', 'Scotland'], holyDay: true, about: 'The patron of Ireland, who used the shamrock to teach about the Holy Trinity. In Ireland it is a Holy Day of Obligation.', ideas: ['Find a shamrock and talk about one God in three Persons.', 'Pray St Patrick’s Breastplate together.'], ref: 'Matthew 28:19' },
  { id: 'mothering-sunday', title: 'Mothering Sunday', when: 'Fourth Sunday of Lent', season: 'Lent & Easter', nations: ['England & Wales', 'Scotland', 'Ireland'], about: 'An old British and Irish custom of returning to one’s “mother church” mid-Lent. Today families thank their mums and pray for all mothers, remembering Mary, mother of the Church.', ideas: ['Pick or buy small posies after Mass.', 'Pray for mothers who are ill or who have died.'], ref: 'John 19:26-27' },
  { id: 'st-george', title: 'St George’s Day', when: '23 April', season: 'Lent & Easter', nations: ['England & Wales'], about: 'St George, patron of England, was a soldier who gave his life for Christ. His red cross reminds us of the courage of the martyrs.', ideas: ['Talk about a time someone in your family was brave for what is right.', 'Pray for the armed forces and for peace.'], ref: 'Ephesians 6:10-11' },
  { id: 'ascension', title: 'The Ascension', when: 'Forty days after Easter (a Thursday Holy Day in England, Wales and Scotland; kept on Sunday in Ireland)', season: 'Lent & Easter', nations: ALL, holyDay: true, about: 'Jesus returns to the Father and promises to send the Holy Spirit. He is with us always.', ideas: ['Go outside and look up at the sky together; talk about Jesus’ promise to be with us.', 'Begin a nine-day prayer to the Holy Spirit before Pentecost.'], ref: 'Acts 1:6-11' },
  { id: 'corpus-christi', title: 'Corpus Christi', when: 'The Sunday after Trinity Sunday in the UK and Ireland', season: 'Summer feasts', nations: ALL, about: 'The feast of the Body and Blood of Christ. Many parishes hold processions with the Blessed Sacrament and children scatter petals.', ideas: ['Join a parish procession or visit the Blessed Sacrament.', 'Collect petals from the garden for children to scatter.'], ref: 'John 6:51' },
  { id: 'peter-paul', title: 'Saints Peter and Paul', when: '29 June', season: 'Summer feasts', nations: ALL, holyDay: true, about: 'The two great apostles of Rome: Peter the fisherman and Paul the letter writer. In England, Wales and Scotland it is a Holy Day of Obligation.', ideas: ['Eat fish for supper and talk about Peter the fisherman.', 'Write a short letter to someone, like St Paul did.'], ref: 'Matthew 16:18' },
  { id: 'assumption', title: 'The Assumption of Mary', when: '15 August', season: 'Summer feasts', nations: ALL, holyDay: true, about: 'Mary was taken body and soul into heaven. In many places herbs and flowers are blessed on this day.', ideas: ['Bring garden flowers to Mary’s statue.', 'Pray a decade of the Rosary in the garden or the park.'], ref: 'Revelation 12:1' },
  { id: 'all-saints', title: 'All Saints and All Souls', when: '1 and 2 November', season: 'Autumn', nations: ALL, holyDay: true, about: 'On All Saints we celebrate everyone in heaven; on All Souls we pray for those who have died. Many families visit graves in November.', ideas: ['Learn about the saint you are named after.', 'Light a candle and pray for family members who have died.', 'Visit a grave and tidy it together.'], ref: 'Hebrews 12:1' },
  { id: 'st-andrew', title: 'St Andrew’s Day', when: '30 November', season: 'Autumn', nations: ['Scotland'], about: 'St Andrew, patron of Scotland, was the fisherman who brought his brother Peter to Jesus. His feast often falls at the start of Advent.', ideas: ['Think of one person you could invite to know Jesus better.', 'Pray the St Andrew Christmas novena, which traditionally begins today.'], ref: 'John 1:40-42' },
];

export function customsFor(nation: Nation | 'All'): HomeCustom[] {
  return nation === 'All' ? HOME_CUSTOMS : HOME_CUSTOMS.filter((c) => c.nations.includes(nation));
}
