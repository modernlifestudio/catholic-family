import type { PdfInput } from './pdfTemplate';

/**
 * Seven seasonal A4 printable bundles for the parent-gated Printables library.
 * Each sheet is a designed one-page A4 sheet built by printableHtml; plates are Quiet Pages by id.
 */
export type SeasonalSheet = { title: string; theme: string; age: string; kind: NonNullable<PdfInput['kind']>; scripture: string; ccc: string; plateId?: string; materials?: string[] };
export type SeasonalBundle = { id: string; title: string; season: string; blurb: string; sheets: SeasonalSheet[] };

export const SEASONAL_BUNDLES: SeasonalBundle[] = [
  { id: 'advent', title: 'Advent', season: 'Advent', blurb: 'Waiting with joy: a wreath to colour, a Jesse tree tracer, a puzzle sheet and a teen journal.', sheets: [
    { title: 'Advent wreath', theme: 'Waiting for Jesus', age: '2-4', kind: 'colouring', scripture: 'Isaiah 9:2', ccc: 'CCC 524', plateId: 'advent-wreath', materials: ['crayons'] },
    { title: 'Prepare the way', theme: 'Prepare', age: '5-7', kind: 'trace', scripture: 'Mark 1:3', ccc: 'CCC 524', plateId: 'big-candle' },
    { title: 'Advent people', theme: 'Hope', age: '8-11', kind: 'puzzle', scripture: 'Luke 1:26-38', ccc: 'CCC 524' },
    { title: 'Advent journal', theme: 'Make room', age: '12-14', kind: 'journal', scripture: 'Romans 13:11-12', ccc: 'CCC 524' },
  ] },
  { id: 'christmas', title: 'Christmas', season: 'Christmas', blurb: 'The Word made flesh: nativity colouring, a crib blessing tracer and a family worksheet.', sheets: [
    { title: 'The Nativity', theme: 'Jesus is born', age: '2-4', kind: 'colouring', scripture: 'Luke 2:1-20', ccc: 'CCC 461', plateId: 'nativity' },
    { title: 'Blessing the crib', theme: 'Emmanuel', age: '5-7', kind: 'trace', scripture: 'Matthew 1:23', ccc: 'CCC 464', plateId: 'crib-blessing' },
    { title: 'Epiphany chalking', theme: 'Light for the nations', age: '8-11', kind: 'puzzle', scripture: 'Matthew 2:1-12', ccc: 'CCC 1168', plateId: 'epiphany-chalking' },
    { title: 'The Word became flesh', theme: 'Incarnation', age: '15-18', kind: 'exam', scripture: 'John 1:1-14', ccc: 'CCC 461' },
  ] },
  { id: 'lent', title: 'Lent', season: 'Lent', blurb: 'Pray, fast and give: ashes colouring, a sorry-and-thank-you tracer and a Lent plan journal.', sheets: [
    { title: 'Ash Wednesday', theme: 'Turn back to God', age: '2-4', kind: 'colouring', scripture: 'Joel 2:12-13', ccc: 'CCC 1438', plateId: 'ash-wednesday' },
    { title: 'Pancake Day', theme: 'Sorry', age: '5-7', kind: 'trace', scripture: 'Psalm 51:10', ccc: 'CCC 1438', plateId: 'pancake-day' },
    { title: 'Forty days', theme: 'Prayer, fasting, almsgiving', age: '8-11', kind: 'puzzle', scripture: 'Matthew 6:1-18', ccc: 'CCC 1434' },
    { title: 'My Lent plan', theme: 'Conversion', age: '12-14', kind: 'journal', scripture: 'Matthew 4:1-11', ccc: 'CCC 540' },
  ] },
  { id: 'holy-week-easter', title: 'Holy Week and Easter', season: 'Easter', blurb: 'From palms to the empty tomb: colouring, a Stations tracer and a Resurrection worksheet.', sheets: [
    { title: 'Palm Sunday', theme: 'Hosanna', age: '2-4', kind: 'colouring', scripture: 'Mark 11:1-10', ccc: 'CCC 571', plateId: 'palm-branch' },
    { title: 'The Easter candle', theme: 'Christ our light', age: '5-7', kind: 'trace', scripture: 'John 8:12', ccc: 'CCC 1168', plateId: 'paschal-candle' },
    { title: 'The empty tomb', theme: 'He is risen', age: '8-11', kind: 'puzzle', scripture: 'Luke 24:1-12', ccc: 'CCC 647', plateId: 'empty-tomb' },
    { title: 'Why the Resurrection matters', theme: 'Easter hope', age: '15-18', kind: 'exam', scripture: '1 Corinthians 15:12-20', ccc: 'CCC 651' },
  ] },
  { id: 'pentecost', title: 'Pentecost', season: 'Easter', blurb: 'Come, Holy Spirit: flames colouring, gifts of the Spirit tracer and a confirmation journal.', sheets: [
    { title: 'Tongues of fire', theme: 'The Holy Spirit', age: '2-4', kind: 'colouring', scripture: 'Acts 2:1-4', ccc: 'CCC 731', plateId: 'pentecost-flames' },
    { title: 'Big dove', theme: 'Peace', age: '5-7', kind: 'trace', scripture: 'Galatians 5:22-23', ccc: 'CCC 1830', plateId: 'big-dove' },
    { title: 'Gifts of the Spirit', theme: 'Seven gifts', age: '8-11', kind: 'puzzle', scripture: 'Isaiah 11:2-3', ccc: 'CCC 1831' },
    { title: 'Sent out', theme: 'Mission', age: '12-14', kind: 'journal', scripture: 'Acts 1:8', ccc: 'CCC 692' },
  ] },
  { id: 'ordinary-time', title: 'Ordinary Time', season: 'Ordinary Time', blurb: 'Growing in faith week by week: creation colouring, parables and a gratitude journal.', sheets: [
    { title: 'God makes the world', theme: 'Creation', age: '2-4', kind: 'colouring', scripture: 'Genesis 1:1-31', ccc: 'CCC 283', plateId: 'creation-days' },
    { title: 'Jesus calms the storm', theme: 'Trust', age: '5-7', kind: 'trace', scripture: 'Mark 4:35-41', ccc: 'CCC 1817', plateId: 'big-boat' },
    { title: 'The Good Samaritan', theme: 'Love your neighbour', age: '8-11', kind: 'puzzle', scripture: 'Luke 10:25-37', ccc: 'CCC 1822', plateId: 'good-samaritan' },
    { title: 'Gratitude journal', theme: 'Thanksgiving', age: '15-18', kind: 'journal', scripture: '1 Thessalonians 5:16-18', ccc: 'CCC 2638' },
  ] },
  { id: 'saints-britain-ireland', title: 'Saints of Britain and Ireland', season: 'All year', blurb: 'Brigid, David, Columba, Cuthbert and more: colouring plates and a saints research sheet.', sheets: [
    { title: 'St Brigid', theme: 'Hospitality', age: '2-4', kind: 'colouring', scripture: 'Matthew 25:35', ccc: 'CCC 828', plateId: 'st-brigid-cross' },
    { title: 'St David', theme: 'Do the little things', age: '5-7', kind: 'trace', scripture: 'Luke 16:10', ccc: 'CCC 828', plateId: 'st-david-wales' },
    { title: 'St Cuthbert', theme: 'Prayer and care for creation', age: '8-11', kind: 'colouring', scripture: 'Psalm 104:24', ccc: 'CCC 2415', plateId: 'st-cuthbert-otters' },
    { title: 'Martyrs of England and Wales', theme: 'Courage', age: '12-14', kind: 'exam', scripture: 'Hebrews 12:1', ccc: 'CCC 2473' },
  ] },
];

export function bundleById(id: string): SeasonalBundle | null {
  return SEASONAL_BUNDLES.find((b) => b.id === id) ?? null;
}
