import { BACKGROUND, circle, cross, ellipse, poly, rect, ring, rrect, star } from './shapes';
import type { ColouringPage, Region } from './pages';

/**
 * Wave 3 Quiet Pages: UK and Irish saints, Bible stories, seasons, sacraments and symbols,
 * plus "Big shapes" pages for ages 2-4 (6-10 large regions, bold outlines).
 * Ids must stay stable because colouring progress is saved by page id.
 */
const bg = (label = 'Background'): Region => ({ id: 'background', label, d: BACKGROUND });
const R = (id: string, label: string, d: string, evenOdd?: boolean): Region => (evenOdd ? { id, label, d, evenOdd } : { id, label, d });
const hills = (y: number) => 'M0 ' + y + ' Q50 ' + (y - 22) + ' 100 ' + y + ' Q150 ' + (y + 18) + ' 200 ' + (y - 6) + ' V200 H0 Z';
const ground = (y: number) => 'M0 ' + y + ' Q100 ' + (y - 14) + ' 200 ' + y + ' V200 H0 Z';
const sea = (y: number) => 'M0 ' + y + ' Q25 ' + (y - 8) + ' 50 ' + y + ' Q75 ' + (y + 8) + ' 100 ' + y + ' Q125 ' + (y - 8) + ' 150 ' + y + ' Q175 ' + (y + 8) + ' 200 ' + y + ' V200 H0 Z';
const cloud = (x: number, y: number) => 'M' + x + ' ' + (y + 10) + ' Q' + (x + 2) + ' ' + y + ' ' + (x + 12) + ' ' + (y + 2) + ' Q' + (x + 18) + ' ' + (y - 8) + ' ' + (x + 28) + ' ' + y + ' Q' + (x + 40) + ' ' + (y - 2) + ' ' + (x + 40) + ' ' + (y + 10) + ' Z';
const flame = (x: number, y: number, h = 14) => 'M' + x + ' ' + y + ' Q' + (x + h / 2.5) + ' ' + (y + h * 0.7) + ' ' + x + ' ' + (y + h) + ' Q' + (x - h / 2.5) + ' ' + (y + h * 0.7) + ' ' + x + ' ' + y + ' Z';
const heart = (cx: number, cy: number, s: number) =>
  'M' + cx + ' ' + (cy + s) + ' Q' + (cx - s * 1.4) + ' ' + (cy + s * 0.1) + ' ' + (cx - s) + ' ' + (cy - s * 0.5) + ' Q' + (cx - s * 0.5) + ' ' + (cy - s * 1.1) + ' ' + cx + ' ' + (cy - s * 0.45) +
  ' Q' + (cx + s * 0.5) + ' ' + (cy - s * 1.1) + ' ' + (cx + s) + ' ' + (cy - s * 0.5) + ' Q' + (cx + s * 1.4) + ' ' + (cy + s * 0.1) + ' ' + cx + ' ' + (cy + s) + ' Z';
const fishShape = (x: number, y: number, s = 1) => 'M' + x + ' ' + y + ' Q' + (x + 12 * s) + ' ' + (y - 8 * s) + ' ' + (x + 24 * s) + ' ' + y + ' L' + (x + 32 * s) + ' ' + (y - 6 * s) + ' V' + (y + 6 * s) + ' L' + (x + 24 * s) + ' ' + y + ' Q' + (x + 12 * s) + ' ' + (y + 8 * s) + ' ' + x + ' ' + y + ' Z';
const dove = (x: number, y: number, s = 1) =>
  'M' + x + ' ' + y + ' Q' + (x + 14 * s) + ' ' + (y - 6 * s) + ' ' + (x + 26 * s) + ' ' + y + ' L' + (x + 40 * s) + ' ' + (y - 4 * s) + ' L' + (x + 32 * s) + ' ' + (y + 6 * s) + ' Q' + (x + 18 * s) + ' ' + (y + 14 * s) + ' ' + x + ' ' + y + ' Z';
const wing = (x: number, y: number, s = 1) => 'M' + (x + 10 * s) + ' ' + y + ' Q' + (x + 14 * s) + ' ' + (y - 26 * s) + ' ' + (x + 30 * s) + ' ' + (y - 30 * s) + ' Q' + (x + 26 * s) + ' ' + (y - 12 * s) + ' ' + (x + 24 * s) + ' ' + y + ' Z';

/** A standing figure: halo (optional), face, robe and cloak, prefixed so ids never clash. */
function figure(p: string, name: string, cx: number, top: number, opts: { halo?: boolean; h?: number } = {}): Region[] {
  const h = opts.h ?? 110;
  const out: Region[] = [];
  if (opts.halo !== false) out.push(R(p + '-halo', name + ' halo', ring(cx, top + 10, 18, 12), true));
  out.push(R(p + '-robe', name + ' robe', poly([[cx - 22, top + h], [cx - 12, top + 22], [cx + 12, top + 22], [cx + 22, top + h]])));
  out.push(R(p + '-cloak', name + ' cloak', 'M' + (cx - 12) + ' ' + (top + 24) + ' Q' + (cx - 28) + ' ' + (top + h * 0.6) + ' ' + (cx - 22) + ' ' + (top + h) + ' H' + (cx - 10) + ' Q' + (cx - 14) + ' ' + (top + h * 0.6) + ' ' + (cx - 2) + ' ' + (top + 26) + ' Z'));
  out.push(R(p + '-face', name + ' face', circle(cx, top + 10, 10)));
  return out;
}

function page(id: string, title: string, theme: ColouringPage['theme'], regions: Region[], lines?: string[]): ColouringPage {
  return lines ? { id, title, theme, regions: [bg(), ...regions], lines } : { id, title, theme, regions: [bg(), ...regions] };
}
function big(id: string, title: string, theme: ColouringPage['theme'], regions: Region[]): ColouringPage {
  return { id, title, theme, ages: ['2-4'], big: true, regions: [bg(), ...regions] };
}

export const PAGES_WAVE4: ColouringPage[] = [
  // UK and Irish saints
  page('st-brigid-cross', 'St Brigid and her Cross', 'saints', [
    R('hill', 'Kildare hills', hills(150)),
    R('sun', 'Spring sun', circle(166, 34, 14)),
    R('cloud', 'Cloud', cloud(18, 30)),
    ...figure('brigid', 'St Brigid', 62, 50),
    R('rush-v', 'Cross upright', rect(126, 60, 12, 100)),
    R('rush-h', 'Cross arm', rect(92, 104, 80, 12)),
    R('rush-centre', 'Woven centre', rect(122, 100, 20, 20)),
    R('lamp', 'Brigid lamp', 'M40 118 H70 Q66 130 55 130 Q44 130 40 118 Z'),
    R('lamp-flame', 'Lamp flame', flame(55, 102, 14)),
  ], ['M126 70 H138 M126 82 H138 M126 140 H138 M126 152 H138 M100 104 V116 M112 104 V116 M152 104 V116 M164 104 V116']),
  page('st-columba-iona', 'St Columba sails to Iona', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 120)),
    R('island', 'Iona', 'M110 120 Q140 92 186 104 L200 120 Z'),
    R('abbey', 'Little abbey', rect(146, 92, 22, 16)),
    R('abbey-roof', 'Abbey roof', poly([[143, 92], [157, 82], [171, 92]])),
    R('sea', 'Sea', sea(120)),
    R('boat', 'Coracle boat', 'M24 136 H112 Q104 160 68 162 Q32 160 24 136 Z'),
    R('mast', 'Mast', rect(66, 64, 4, 72)),
    R('sail', 'Sail', poly([[70, 66], [70, 128], [104, 128]])),
    R('sail-cross', 'Cross on the sail', cross(84, 92, 26, 16, 4)),
    R('dove', 'Dove (Columba means dove)', dove(26, 52)),
    R('wave-crest', 'Wave crest', 'M0 172 Q50 162 100 172 Q150 182 200 172 V180 Q150 190 100 180 Q50 170 0 180 Z'),
  ]),
  page('st-david-wales', 'St David and the Daffodils', 'saints', [
    R('hill', 'Welsh hills', hills(140)),
    R('field', 'Field', ground(176)),
    ...figure('david', 'St David', 100, 40),
    R('dove', 'Dove on his shoulder', dove(108, 50, 0.7)),
    R('daff-1', 'Daffodil', star(36, 150, 12, 6, 6)),
    R('daff-1-trumpet', 'Daffodil trumpet', circle(36, 150, 5)),
    R('daff-2', 'Daffodil', star(164, 150, 12, 6, 6)),
    R('daff-2-trumpet', 'Daffodil trumpet', circle(164, 150, 5)),
    R('leek', 'Leek', 'M176 196 L184 168 L188 170 L182 196 Z'),
  ], ['M36 162 V190 M164 162 V190']),
  page('st-george-shield', 'St George, Soldier and Martyr', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 140)),
    R('castle', 'Castle', rect(140, 70, 50, 70)),
    R('castle-door', 'Castle door', 'M158 140 V118 Q165 110 172 118 V140 Z'),
    R('tower', 'Tower', rect(150, 44, 24, 26)),
    R('flag', 'Flag', poly([[162, 20], [184, 26], [162, 32]])),
    R('ground', 'Meadow', ground(150)),
    ...figure('george', 'St George', 70, 40, { h: 120 }),
    R('shield', 'Shield', 'M84 92 H124 V118 Q124 140 104 150 Q84 140 84 118 Z'),
    R('shield-cross', 'Red cross', poly([[100, 92], [108, 92], [108, 112], [124, 112], [124, 120], [108, 120], [108, 148], [100, 148], [100, 120], [84, 120], [84, 112], [100, 112]])),
  ], ['M162 20 V44']),
  page('st-cuthbert-otters', 'St Cuthbert and the Otters', 'saints', [
    R('sky', 'Night sky', rect(0, 0, 200, 110)),
    R('moon', 'Moon', circle(160, 30, 14)),
    R('star', 'Star', star(40, 26, 8, 3.5)),
    R('sea', 'North Sea', sea(110)),
    R('sand', 'Sand', 'M0 160 Q100 146 200 160 V200 H0 Z'),
    ...figure('cuthbert', 'St Cuthbert', 100, 50),
    R('otter-1', 'Otter', ellipse(52, 172, 18, 8)),
    R('otter-1-head', 'Otter head', circle(36, 166, 7)),
    R('otter-2', 'Otter', ellipse(148, 172, 18, 8)),
    R('otter-2-head', 'Otter head', circle(164, 166, 7)),
  ]),
  page('st-hilda-whitby', 'St Hilda of Whitby', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 120)),
    R('cliff', 'Whitby cliff', 'M0 120 L120 112 L140 200 H0 Z'),
    R('abbey', 'Abbey', rect(20, 70, 70, 44)),
    R('abbey-arch', 'Abbey window', 'M46 112 V88 Q55 76 64 88 V112 Z'),
    R('sea', 'Sea', 'M120 112 Q160 106 200 112 V200 H140 Z'),
    ...figure('hilda', 'St Hilda', 110, 66, { h: 100 }),
    R('crozier', 'Abbess staff', rect(136, 70, 4, 96)),
    R('crozier-crook', 'Staff crook', 'M138 72 Q136 52 150 54 Q160 58 156 70 L152 68 Q154 62 149 61 Q142 62 142 72 Z'),
    R('gull', 'Seagull', 'M164 40 Q170 34 176 40 Q182 34 188 40 Q182 37 176 43 Q170 37 164 40 Z'),
  ]),
  page('st-bede-scholar', 'St Bede at his Desk', 'saints', [
    R('wall', 'Monastery wall', rect(0, 0, 200, 140)),
    R('window', 'Arched window', 'M140 90 V40 Q160 18 180 40 V90 Z'),
    R('window-sun', 'Sunlight', circle(160, 52, 8)),
    R('floor', 'Floor', rect(0, 140, 200, 60)),
    ...figure('bede', 'St Bede', 60, 50, { h: 110 }),
    R('desk', 'Writing desk', poly([[86, 110], [150, 100], [150, 108], [86, 118]])),
    R('desk-leg', 'Desk stand', rect(114, 112, 8, 48)),
    R('book', 'Book of history', poly([[96, 104], [124, 100], [124, 108], [96, 112]])),
    R('candle', 'Candle', rect(136, 82, 6, 18)),
    R('candle-flame', 'Candle flame', flame(139, 70, 11)),
  ]),
  page('st-thomas-more-family', 'St Thomas More and his Family', 'saints', [
    R('wall', 'Wall', rect(0, 0, 200, 130)),
    R('window', 'Window', rect(80, 20, 40, 44)),
    R('floor', 'Floor', rect(0, 130, 200, 70)),
    ...figure('thomas', 'St Thomas More', 50, 40, { h: 120 }),
    R('chain', 'Chain of office', 'M38 70 Q50 90 62 70 L60 68 Q50 84 40 68 Z'),
    ...figure('meg', 'Margaret his daughter', 150, 70, { halo: false, h: 90 }),
    R('book', 'Shared book', poly([[84, 120], [116, 116], [116, 128], [84, 132]])),
    R('table', 'Table', rect(76, 132, 48, 8)),
  ], ['M90 20 V64 M80 42 H120']),
  page('st-margaret-scotland', 'St Margaret of Scotland', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 130)),
    R('castle', 'Dunfermline tower', rect(150, 60, 40, 80)),
    R('battlement', 'Battlements', 'M150 60 V50 H158 V56 H166 V50 H174 V56 H182 V50 H190 V60 Z'),
    R('ground', 'Ground', ground(150)),
    ...figure('margaret', 'St Margaret', 80, 46, { h: 120 }),
    R('crown', 'Crown', 'M68 40 L70 26 L76 34 L80 24 L84 34 L90 26 L92 40 Z'),
    R('bread', 'Bread for the poor', ellipse(116, 120, 14, 8)),
    R('thistle', 'Thistle', circle(30, 160, 8)),
    R('thistle-top', 'Thistle flower', 'M22 154 L26 140 L30 152 L34 140 L38 154 Z'),
  ]),
  page('st-alban-britain', 'St Alban, First Martyr of Britain', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 140)),
    R('sun', 'Sun', circle(30, 30, 14)),
    R('hill', 'Hill at Verulamium', hills(140)),
    ...figure('alban', 'St Alban', 100, 36, { h: 120 }),
    R('cloak-red', 'Martyr red cloak', 'M112 60 Q130 100 122 156 H112 Q118 100 104 62 Z'),
    R('cross', 'Cross he holds', cross(140, 70, 50, 26, 5)),
    R('flower-1', 'Wild flower', star(30, 176, 8, 4, 5)),
    R('flower-2', 'Wild flower', star(176, 178, 8, 4, 5)),
  ]),
  page('st-kevin-blackbird', 'St Kevin and the Blackbird', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 120)),
    R('mountain', 'Glendalough mountains', 'M0 120 L50 60 L90 110 L140 50 L200 120 Z'),
    R('lake', 'Lake', ellipse(100, 160, 110, 26)),
    ...figure('kevin', 'St Kevin', 100, 50, { h: 100 }),
    R('arm-left', 'Open hand', rect(60, 76, 28, 8)),
    R('arm-right', 'Open hand', rect(112, 76, 28, 8)),
    R('nest', 'Nest', ellipse(66, 72, 10, 5)),
    R('blackbird', 'Blackbird', dove(56, 60, 0.5)),
  ]),
  page('st-john-henry-newman', 'St John Henry Newman, Kindly Light', 'saints', [
    R('sky', 'Evening sky', rect(0, 0, 200, 140)),
    R('star-1', 'Star', star(160, 30, 8, 3.5)),
    R('star-2', 'Star', star(30, 40, 6, 2.5)),
    R('ground', 'Path', ground(150)),
    ...figure('newman', 'St John Henry', 80, 40, { h: 120 }),
    R('biretta', 'Cardinal hat', rect(70, 24, 20, 8)),
    R('lantern', 'Lantern', rrect(124, 90, 20, 28, 4)),
    R('lantern-top', 'Lantern top', poly([[122, 90], [134, 80], [146, 90]])),
    R('lantern-light', 'Kindly light', flame(134, 96, 14)),
  ], ['M134 80 V70 M104 92 L124 100']),
  page('st-margaret-clitherow', 'St Margaret Clitherow of York', 'saints', [
    R('sky', 'Sky', rect(0, 0, 200, 110)),
    R('minster', 'York Minster', rect(10, 40, 50, 70)),
    R('minster-tower', 'Minster towers', rect(16, 20, 12, 20) + ' ' + rect(42, 20, 12, 20)),
    R('house', 'The Shambles house', rect(110, 50, 80, 90)),
    R('house-roof', 'Roof', poly([[104, 50], [150, 20], [196, 50]])),
    R('house-door', 'Door', rect(140, 106, 20, 34)),
    R('house-window', 'Window', rect(122, 64, 18, 18)),
    R('street', 'Cobbled street', rect(0, 140, 200, 60)),
    ...figure('clitherow', 'St Margaret', 74, 60, { h: 110 }),
  ]),
  // Bible stories
  page('creation-days', 'God Makes the World', 'creation', [
    R('sky', 'Sky', rect(0, 0, 200, 110)),
    R('sun', 'Sun', circle(40, 36, 18)),
    R('moon', 'Moon', 'M160 22 Q140 36 160 54 Q176 52 178 38 Q176 22 160 22 Z'),
    R('sea', 'Sea', 'M0 110 Q50 102 100 110 V200 H0 Z'),
    R('land', 'Land', 'M100 110 Q150 100 200 112 V200 H100 Z'),
    R('fish', 'Fish', fishShape(20, 150)),
    R('tree', 'Tree', circle(150, 120, 18)),
    R('trunk', 'Trunk', rect(146, 136, 8, 30)),
    R('bird', 'Bird', dove(80, 60, 0.6)),
    R('flower', 'Flower', star(180, 176, 9, 4, 6)),
  ]),
  page('abraham-stars', 'Abraham Counts the Stars', 'creation', [
    R('sky', 'Night sky', rect(0, 0, 200, 140)),
    R('star-1', 'Star', star(30, 30, 9, 4)),
    R('star-2', 'Star', star(80, 18, 7, 3)),
    R('star-3', 'Star', star(130, 40, 10, 4)),
    R('star-4', 'Star', star(176, 22, 7, 3)),
    R('star-5', 'Star', star(160, 80, 6, 2.5)),
    R('desert', 'Desert', 'M0 140 Q100 120 200 140 V200 H0 Z'),
    R('tent', 'Tent', poly([[130, 160], [160, 116], [190, 160]])),
    ...figure('abraham', 'Abraham', 60, 80, { halo: false, h: 96 }),
  ]),
  page('moses-red-sea', 'Moses Crosses the Sea', 'creation', [
    R('sky', 'Sky', rect(0, 0, 200, 90)),
    R('wall-left', 'Water wall', 'M0 90 Q30 70 60 90 L70 200 H0 Z'),
    R('wall-right', 'Water wall', 'M200 90 Q170 70 140 90 L130 200 H200 Z'),
    R('path', 'Dry path', 'M60 90 H140 L130 200 H70 Z'),
    ...figure('moses', 'Moses', 100, 70, { halo: false, h: 100 }),
    R('staff', 'Staff', rect(122, 50, 4, 120)),
    R('cloud-pillar', 'Pillar of cloud', 'M86 10 Q100 0 114 10 Q120 30 110 50 H90 Q80 30 86 10 Z'),
  ]),
  page('daniel-lions', 'Daniel in the Lions Den', 'creation', [
    R('wall', 'Den wall', rect(0, 0, 200, 150)),
    R('opening', 'Light above', circle(100, 20, 18)),
    R('floor', 'Den floor', rect(0, 150, 200, 50)),
    ...figure('daniel', 'Daniel', 100, 60, { halo: false, h: 100 }),
    R('lion-1', 'Lion', ellipse(40, 164, 26, 14)),
    R('lion-1-mane', 'Lion mane', star(22, 146, 16, 10, 10)),
    R('lion-1-face', 'Lion face', circle(22, 146, 8)),
    R('lion-2', 'Lion', ellipse(160, 164, 26, 14)),
    R('lion-2-mane', 'Lion mane', star(178, 146, 16, 10, 10)),
    R('lion-2-face', 'Lion face', circle(178, 146, 8)),
  ]),
  page('zacchaeus-tree', 'Zacchaeus up the Tree', 'creation', [
    R('sky', 'Sky', rect(0, 0, 200, 150)),
    R('ground', 'Road', rect(0, 150, 200, 50)),
    R('tree-top', 'Sycamore leaves', circle(140, 60, 44)),
    R('trunk', 'Trunk', rect(132, 96, 16, 70)),
    R('branch', 'Branch', poly([[140, 90], [176, 74], [178, 80], [144, 98]])),
    R('zacchaeus', 'Zacchaeus', circle(160, 66, 9)),
    R('zacchaeus-robe', 'Zacchaeus robe', poly([[152, 76], [168, 76], [170, 92], [150, 92]])),
    ...figure('jesus', 'Jesus', 60, 70, { h: 100 }),
  ]),
  page('wedding-cana', 'The Wedding at Cana', 'creation', [
    R('wall', 'Wall', rect(0, 0, 200, 130)),
    R('garland', 'Garland', 'M0 20 Q50 40 100 20 Q150 40 200 20 V28 Q150 48 100 28 Q50 48 0 28 Z'),
    R('floor', 'Floor', rect(0, 130, 200, 70)),
    ...figure('mary', 'Mary', 50, 50, { h: 110 }),
    ...figure('jesus', 'Jesus', 100, 46, { h: 114 }),
    R('jar-1', 'Water jar', 'M140 180 Q132 150 144 132 H160 Q172 150 164 180 Z'),
    R('jar-2', 'Water jar', 'M170 186 Q164 160 174 146 H188 Q198 160 192 186 Z'),
    R('wine', 'Wine', rect(144, 132, 16, 6)),
  ]),
  page('good-samaritan', 'The Good Samaritan', 'creation', [
    R('sky', 'Sky', rect(0, 0, 200, 130)),
    R('rocks', 'Rocky hills', 'M0 130 L40 90 L80 130 L130 80 L200 130 Z'),
    R('road', 'Road to Jericho', ground(150)),
    ...figure('samaritan', 'The Samaritan', 70, 56, { halo: false, h: 104 }),
    R('traveller', 'Hurt traveller', ellipse(124, 160, 26, 9)),
    R('bandage', 'Bandage', rect(116, 154, 10, 12)),
    R('donkey', 'Donkey', ellipse(170, 130, 22, 12)),
    R('donkey-head', 'Donkey head', ellipse(190, 116, 8, 6)),
  ]),
  // Liturgical seasons and customs
  page('crib-blessing', 'Blessing the Christmas Crib', 'seasons', [
    R('wall', 'Room wall', rect(0, 0, 200, 140)),
    R('star', 'Star', star(100, 24, 14, 6)),
    R('stable', 'Stable', poly([[40, 140], [40, 70], [100, 40], [160, 70], [160, 140]])),
    R('stable-inside', 'Inside the stable', poly([[54, 140], [54, 78], [100, 56], [146, 78], [146, 140]])),
    R('manger', 'Manger', poly([[80, 130], [120, 130], [114, 116], [86, 116]])),
    R('baby', 'Baby Jesus', ellipse(100, 112, 12, 6)),
    R('mary-mantle', 'Mary', poly([[60, 140], [66, 96], [80, 96], [80, 140]])),
    R('joseph-cloak', 'Joseph', poly([[120, 140], [120, 92], [136, 92], [142, 140]])),
    R('table', 'Family table', rect(20, 140, 160, 14)),
    R('candle', 'Candle', rect(172, 116, 8, 24)),
    R('candle-flame', 'Candle flame', flame(176, 102, 12)),
  ]),
  page('pancake-day', 'Shrove Tuesday Pancakes', 'seasons', [
    R('wall', 'Kitchen wall', rect(0, 0, 200, 130)),
    R('window', 'Window', rect(130, 20, 50, 40)),
    R('counter', 'Counter', rect(0, 130, 200, 70)),
    R('pan', 'Frying pan', ellipse(80, 120, 40, 10)),
    R('pan-handle', 'Pan handle', rect(118, 116, 50, 8)),
    R('pancake', 'Flying pancake', ellipse(80, 66, 26, 9)),
    R('lemon', 'Lemon', ellipse(30, 150, 12, 9)),
    R('jug', 'Batter jug', 'M150 170 Q144 146 152 136 H176 Q184 146 178 170 Z'),
  ], ['M70 92 Q74 82 72 76 M90 92 Q86 84 88 76']),
  page('mothering-sunday', 'Mothering Sunday Flowers', 'seasons', [
    R('wall', 'Wall', rect(0, 0, 200, 150)),
    R('table', 'Table', rect(0, 150, 200, 50)),
    R('vase', 'Vase', 'M80 150 Q70 120 84 100 H116 Q130 120 120 150 Z'),
    R('flower-1', 'Daffodil', star(74, 60, 14, 7, 6)),
    R('flower-2', 'Primrose', star(100, 44, 12, 6, 5)),
    R('flower-3', 'Tulip', 'M118 70 L120 50 L126 62 L132 50 L134 70 Q126 78 118 70 Z'),
    R('card', 'Card for Mum', poly([[140, 150], [146, 110], [182, 116], [178, 150]])),
    R('card-heart', 'Heart', heart(162, 132, 8)),
  ], ['M74 74 L90 100 M100 56 V100 M126 74 L110 100']),
  page('epiphany-chalking', 'Epiphany Door Chalking', 'seasons', [
    R('wall', 'House wall', rect(0, 0, 200, 200)),
    R('door', 'Front door', rrect(60, 60, 80, 140, 6)),
    R('lintel', 'Lintel', rect(50, 40, 100, 18)),
    R('knocker', 'Door knocker', ring(100, 120, 8, 4), true),
    R('star', 'Star', star(170, 30, 14, 6)),
    R('chalk', 'Chalk', rect(20, 160, 26, 8)),
    R('wreath', 'Wreath', ring(100, 90, 16, 10), true),
  ], ['M56 46 h8 M70 46 l4 8 l4 -8 M84 46 v8 M96 46 h8 M112 46 v8 M120 46 h8 M136 46 v8']),
  page('ascension', 'Jesus Goes Up to Heaven', 'seasons', [
    R('sky', 'Sky', rect(0, 0, 200, 140)),
    R('cloud', 'Cloud', 'M50 60 Q60 40 80 46 Q100 30 120 46 Q144 40 150 60 Q154 74 136 74 H64 Q46 74 50 60 Z'),
    ...figure('jesus', 'Jesus', 100, 6, { h: 54 }),
    R('hill', 'Mount of Olives', hills(150)),
    R('friend-1', 'Disciple', poly([[30, 190], [36, 150], [48, 150], [54, 190]])),
    R('friend-2', 'Disciple', poly([[146, 190], [152, 150], [164, 150], [170, 190]])),
    R('ray', 'Light', poly([[100, 80], [70, 140], [130, 140]])),
  ]),
  page('corpus-christi', 'Corpus Christi Procession', 'seasons', [
    R('sky', 'Sky', rect(0, 0, 200, 130)),
    R('street', 'Street', rect(0, 130, 200, 70)),
    R('canopy', 'Canopy', rect(50, 40, 100, 14)),
    R('pole-l', 'Canopy pole', rect(54, 54, 4, 100)),
    R('pole-r', 'Canopy pole', rect(142, 54, 4, 100)),
    R('monstrance-rays', 'Monstrance rays', star(100, 90, 24, 14, 16)),
    R('monstrance-host', 'Host', circle(100, 90, 9)),
    R('monstrance-stem', 'Monstrance stem', rect(97, 112, 6, 30)),
    R('petals', 'Flower petals', circle(30, 170, 5) + ' ' + circle(170, 176, 5) + ' ' + circle(80, 184, 4) + ' ' + circle(124, 180, 4)),
  ]),
  page('first-communion', 'First Holy Communion', 'sacraments', [
    R('wall', 'Church wall', rect(0, 0, 200, 150)),
    R('floor', 'Floor', rect(0, 150, 200, 50)),
    R('host', 'Host', circle(100, 50, 22)),
    R('host-rays', 'Light', ring(100, 50, 34, 24), true),
    R('chalice', 'Chalice', 'M70 90 H130 Q128 124 100 130 Q72 124 70 90 Z'),
    R('chalice-stem', 'Stem', rect(95, 130, 10, 20)),
    R('chalice-base', 'Base', ellipse(100, 154, 26, 7)),
    R('wheat', 'Wheat', ellipse(36, 120, 6, 20)),
    R('grapes', 'Grapes', circle(160, 110, 6) + ' ' + circle(170, 110, 6) + ' ' + circle(165, 120, 6)),
  ], [cross(100, 38, 24, 16, 3)]),
  page('confession-light', 'Reconciliation: Coming Home', 'sacraments', [
    R('wall', 'Church wall', rect(0, 0, 200, 200)),
    R('door', 'Confessional door', 'M40 200 V70 Q70 40 100 70 V200 Z'),
    R('door-window', 'Door window', 'M58 110 V82 Q70 70 82 82 V110 Z'),
    R('stole', 'Purple stole', poly([[130, 60], [146, 60], [140, 180], [126, 180]])),
    R('stole-cross', 'Stole cross', cross(136, 150, 22, 14, 4)),
    R('light', 'Light of mercy', circle(170, 40, 16)),
    R('heart', 'Heart', heart(170, 120, 14)),
  ]),
  page('anointing-sick', 'Anointing of the Sick', 'sacraments', [
    R('wall', 'Room wall', rect(0, 0, 200, 140)),
    R('window', 'Window', rect(140, 20, 44, 44)),
    R('bed', 'Bed', rect(20, 120, 120, 30)),
    R('pillow', 'Pillow', ellipse(40, 112, 18, 8)),
    R('blanket', 'Blanket', rect(56, 104, 84, 18)),
    R('oil', 'Holy oil', rrect(160, 110, 20, 30, 4)),
    R('oil-lid', 'Oil lid', rect(164, 102, 12, 8)),
    R('cross', 'Wall cross', cross(90, 20, 50, 30, 6)),
    R('floor', 'Floor', rect(0, 150, 200, 50)),
  ]),
  page('holy-orders', 'Holy Orders: Called to Serve', 'sacraments', [
    R('wall', 'Wall', rect(0, 0, 200, 150)),
    R('floor', 'Floor', rect(0, 150, 200, 50)),
    R('chasuble', 'Chasuble', 'M50 160 Q60 60 100 50 Q140 60 150 160 Z'),
    R('orphrey', 'Gold cross', cross(100, 70, 80, 50, 10)),
    R('stole', 'Stole', 'M84 50 L80 160 H90 L94 54 Z'),
    R('book', 'Book of the Gospels', rrect(150, 110, 34, 40, 3)),
    R('book-cross', 'Book cross', cross(167, 118, 22, 14, 4)),
    R('dove', 'Holy Spirit', dove(20, 30, 0.8)),
  ]),
  page('baptism-shell', 'Baptism Shell and Water', 'sacraments', [
    R('sky', 'Sky', rect(0, 0, 200, 120)),
    R('dove', 'Dove', dove(80, 20, 0.9)),
    R('shell', 'Scallop shell', 'M60 120 Q60 70 100 60 Q140 70 140 120 L100 140 Z'),
    R('water-1', 'Water drop', flame(80, 140, 16)),
    R('water-2', 'Water drop', flame(100, 146, 18)),
    R('water-3', 'Water drop', flame(120, 140, 16)),
    R('font', 'Font', 'M40 170 H160 Q150 196 100 198 Q50 196 40 170 Z'),
    R('candle', 'Baptism candle', rect(172, 120, 10, 50)),
    R('candle-flame', 'Candle flame', flame(177, 104, 13)),
  ], ['M100 140 L72 74 M100 140 L86 64 M100 140 V60 M100 140 L114 64 M100 140 L128 74']),
  // Sacred symbols
  page('celtic-cross', 'Celtic Cross', 'creation', [
    R('sky', 'Sky', rect(0, 0, 200, 150)),
    R('hill', 'Green hill', ground(160)),
    R('ring', 'Stone ring', ring(100, 70, 34, 24), true),
    R('cross', 'Stone cross', cross(100, 20, 160, 110, 22)),
    R('base', 'Base stone', rect(70, 170, 60, 22)),
    R('knot', 'Knot centre', circle(100, 70, 10)),
    R('shamrock', 'Shamrock', circle(30, 176, 6) + ' ' + circle(40, 176, 6) + ' ' + circle(35, 167, 6)),
  ]),
  page('paschal-candle', 'The Easter Candle', 'seasons', [
    R('wall', 'Wall', rect(0, 0, 200, 200)),
    R('candle', 'Paschal candle', rect(80, 50, 40, 120)),
    R('flame', 'Flame', flame(100, 18, 28)),
    R('cross', 'Cross', cross(100, 70, 60, 34, 6)),
    R('alpha', 'Alpha', poly([[84, 64], [90, 52], [96, 64]])),
    R('omega', 'Omega', 'M104 140 Q104 128 110 128 Q116 128 116 140 Z'),
    R('stand', 'Candle stand', 'M64 170 H136 L126 196 H74 Z'),
    R('lily', 'Easter lily', star(160, 150, 14, 6, 6)),
  ]),
];

/** Big shapes for ages 2-4: few, large regions with bold outlines for small fingers. */
export const PAGES_BIG: ColouringPage[] = [
  big('big-heart', 'Big Heart of Love', 'creation', [R('heart', 'Big heart', heart(100, 100, 60)), R('heart-middle', 'Little heart', heart(100, 100, 26)), R('star-l', 'Star', star(30, 30, 18, 8)), R('star-r', 'Star', star(170, 30, 18, 8)), R('ground', 'Grass', rect(0, 170, 200, 30))]),
  big('big-star', 'Big Christmas Star', 'seasons', [R('star', 'Big star', star(100, 90, 70, 30)), R('centre', 'Star middle', circle(100, 92, 18)), R('hill', 'Hill', ground(180)), R('moon', 'Moon', circle(30, 30, 16)), R('dot', 'Little star', star(170, 170, 12, 5))]),
  big('big-cross', 'Big Cross', 'creation', [R('cross', 'Cross', cross(100, 20, 150, 110, 30)), R('hill', 'Hill', ground(176)), R('sun', 'Sun', circle(170, 34, 20)), R('flower', 'Flower', star(34, 160, 16, 8, 6)), R('flower-middle', 'Flower middle', circle(34, 160, 6))]),
  big('big-dove', 'Big Dove of Peace', 'creation', [R('dove', 'Dove', dove(30, 100, 3)), R('wing', 'Wing', wing(50, 104, 2.4)), R('cloud', 'Cloud', cloud(120, 20)), R('sun', 'Sun', circle(30, 30, 18)), R('grass', 'Grass', rect(0, 170, 200, 30))]),
  big('big-fish', 'Big Fish', 'creation', [R('water', 'Water', sea(60)), R('fish', 'Fish', fishShape(30, 120, 4.2)), R('eye', 'Eye', circle(64, 114, 8)), R('bubble-1', 'Bubble', circle(170, 70, 12)), R('bubble-2', 'Bubble', circle(150, 40, 8)), R('weed', 'Seaweed', 'M170 200 Q160 170 176 150 Q190 170 182 200 Z')]),
  big('big-lamb', 'Big Gentle Lamb', 'creation', [R('grass', 'Grass', ground(160)), R('body', 'Woolly body', ellipse(100, 116, 56, 36)), R('head', 'Head', circle(156, 90, 22)), R('leg-1', 'Leg', rect(64, 146, 14, 34)), R('leg-2', 'Leg', rect(120, 146, 14, 34)), R('sun', 'Sun', circle(36, 36, 20))]),
  big('big-candle', 'Big Candle Light', 'seasons', [R('candle', 'Candle', rect(70, 80, 60, 110)), R('flame', 'Flame', flame(100, 14, 60)), R('drip', 'Wax drip', 'M70 80 H130 V96 Q120 110 110 96 Q100 110 90 96 Q80 110 70 96 Z'), R('glow-l', 'Glow', star(30, 60, 16, 7)), R('glow-r', 'Glow', star(170, 60, 16, 7))]),
  big('big-crown', 'Big Crown for Mary', 'creation', [R('crown', 'Crown', 'M30 150 L40 60 L70 110 L100 50 L130 110 L160 60 L170 150 Z'), R('band', 'Crown band', rect(30, 150, 140, 26)), R('jewel', 'Jewel', circle(100, 120, 14)), R('star-l', 'Star', star(30, 30, 14, 6)), R('star-r', 'Star', star(170, 30, 14, 6))]),
  big('big-church', 'Big Church', 'mass', [R('church', 'Church', rect(40, 90, 120, 90)), R('roof', 'Roof', poly([[30, 90], [100, 30], [170, 90]])), R('door', 'Door', 'M84 180 V140 Q100 120 116 140 V180 Z'), R('window', 'Round window', circle(100, 74, 12)), R('grass', 'Grass', rect(0, 180, 200, 20))]),
  big('big-angel', 'Big Guardian Angel', 'creation', [R('wing-l', 'Wing', 'M90 80 Q30 40 30 120 Q60 110 90 120 Z'), R('wing-r', 'Wing', 'M110 80 Q170 40 170 120 Q140 110 110 120 Z'), R('robe', 'Robe', poly([[70, 186], [88, 80], [112, 80], [130, 186]])), R('face', 'Face', circle(100, 60, 20)), R('halo', 'Halo', ring(100, 30, 22, 14), true)]),
  big('big-rose', 'Big Rose for Mary', 'creation', [R('rose', 'Rose', circle(100, 80, 46)), R('rose-middle', 'Rose middle', circle(100, 80, 20)), R('stem', 'Stem', rect(94, 126, 12, 64)), R('leaf-l', 'Leaf', ellipse(70, 160, 22, 10)), R('leaf-r', 'Leaf', ellipse(130, 150, 22, 10))]),
  big('big-boat', 'Big Fishing Boat', 'creation', [R('sea', 'Sea', sea(150)), R('boat', 'Boat', 'M20 130 H180 L156 170 H44 Z'), R('mast', 'Mast', rect(96, 40, 8, 90)), R('sail', 'Sail', poly([[104, 44], [104, 124], [160, 124]])), R('sun', 'Sun', circle(36, 36, 20))]),
  big('big-rainbow', 'Big Rainbow Promise', 'creation', [R('band-1', 'Rainbow band', 'M10 160 A90 90 0 0 1 190 160 H170 A70 70 0 0 0 30 160 Z'), R('band-2', 'Rainbow band', 'M30 160 A70 70 0 0 1 170 160 H150 A50 50 0 0 0 50 160 Z'), R('band-3', 'Rainbow band', 'M50 160 A50 50 0 0 1 150 160 H130 A30 30 0 0 0 70 160 Z'), R('cloud-l', 'Cloud', cloud(0, 150)), R('cloud-r', 'Cloud', cloud(156, 150)), R('ground', 'Grass', rect(0, 176, 200, 24))]),
  big('big-shell', 'Big Baptism Shell', 'sacraments', [R('shell', 'Shell', 'M30 130 Q30 40 100 30 Q170 40 170 130 L100 170 Z'), R('drop-l', 'Water drop', flame(50, 150, 30)), R('drop-r', 'Water drop', flame(150, 150, 30)), R('base', 'Base', ellipse(100, 186, 40, 10)), R('dot', 'Pearl', circle(100, 110, 14))]),
  big('big-bell', 'Big Church Bell', 'mass', [R('bell', 'Bell', 'M50 150 Q50 60 100 40 Q150 60 150 150 Z'), R('rim', 'Bell rim', rect(40, 150, 120, 18)), R('clapper', 'Clapper', circle(100, 178, 12)), R('top', 'Bell top', rect(90, 22, 20, 18)), R('note', 'Ringing star', star(172, 80, 14, 6))]),
  big('big-chalice', 'Big Chalice', 'mass', [R('cup', 'Cup', 'M40 50 H160 Q156 120 100 130 Q44 120 40 50 Z'), R('stem', 'Stem', rect(90, 130, 20, 30)), R('base', 'Base', ellipse(100, 172, 50, 14)), R('host', 'Host', circle(100, 30, 22)), R('jewel', 'Jewel', circle(100, 86, 12))]),
];

export const WAVE4_PAGE_IDS = PAGES_WAVE4.map((p) => p.id);
export const BIG_PAGE_IDS = PAGES_BIG.map((p) => p.id);
