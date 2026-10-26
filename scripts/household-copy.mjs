/**
 * Age-specific household prose. Citations only — no Scripture text.
 * Original wording for this app. Verified Year B files are not rewritten by the polish script.
 */

export const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];

const LABEL = {
  '2-4': 'Ages 2–4',
  '5-7': 'Ages 5–7',
  '8-11': 'Ages 8–11',
  '12-14': 'Ages 12–14',
  '15-18': 'Ages 15–18',
};

function prayerClose(age) {
  if (age === '2-4') return 'Close with the Sign of the Cross, hand over hand, from the prayer library. One Hail Mary only if the child is still willing.';
  if (age === '5-7') return 'Close with the Hail Mary from the prayer library, said slowly enough for the child to join the last line.';
  if (age === '8-11') return 'Close with the Glory Be from the prayer library, then one intention the child names in a single sentence.';
  if (age === '12-14') return 'Close with the Act of Contrition (simple) or the Evening prayer already in the prayer library. Do not invent a new text.';
  return 'Close with a night examen in your own words: thanks, a failure you will not hide, a request for mercy. Then the Our Father from the prayer library.';
}

export function massBody(meta) {
  const age = meta.age_group;
  const gospel = meta.scripture_refs?.[2] || meta.gospel || '';
  const first = meta.scripture_refs?.[0] || '';
  const second = meta.scripture_refs?.[1] || '';
  const title = meta.title?.replace(/^Mass Companion:\s*/i, '') || 'This Sunday';
  const passion = /PALM|PASSION/i.test(title);
  const lines = [
    `# ${title}`,
    `**Date:** ${meta.liturgical_date} (Sunday Year ${meta.year_cycle})`,
    `**Colour:** ${meta.color}`,
    `**Lectionary:** ${meta.lectionary_number}`,
    '',
    '## Readings',
    'These are citations from the USCCB calendar, not the text of Scripture.',
    `First: ${first} · Second: ${second} · Gospel: ${gospel}`,
    meta.procession ? `Procession Gospel: ${meta.procession}` : '',
    `The responsorial psalm is the one appointed under Lectionary ${meta.lectionary_number}. It is not reprinted here.`,
    meta.note ? `**Calendar note:** ${meta.note}` : '',
    '',
    `## For ${LABEL[age] || age}`,
    listenLine({ title, gospel, first, second, passion, age }),
    '',
    '## At home after Mass',
    activityLine({ season: meta.season, color: meta.color, gospel, first, lectionary: meta.lectionary_number, age, passion }),
    '',
    '## Talk',
    ...talkLines(age, gospel),
    '',
    '## Prayer',
    prayerClose(age),
    '',
    '## Calendar',
    'England and Wales may keep a different obligation. These dates follow the USCCB calendar. Confirm a holy day with your diocese.',
  ];
  return lines.filter((line) => line !== '').join('\n') + '\n';
}

function listenLine({ title, gospel, first, second, passion, age }) {
  if (passion && (age === '2-4' || age === '5-7')) {
    return `The Gospel citation is ${gospel}. With young children, do not describe violence. A parent may say, “Jesus loves us, and we walk with him today.” The Passion text is not printed here.`;
  }
  if (age === '2-4') return `The Gospel citation is ${gospel}. Listen for Jesus’ name. One sentence from a parent is enough. Do not retell the passage.`;
  if (age === '5-7') return `Before you leave home, say the Gospel citation once: ${gospel}. After Mass, ask what the child saw. Do not turn their answer into a quotation of the reading.`;
  if (age === '8-11') {
    return `Read from a Catholic Bible at home, not from memory: ${first}; ${second}; ${gospel}. Ask which citation was new. Do not copy the verses onto a sheet.`;
  }
  if (age === '12-14') {
    return `The Lectionary appoints ${first}; ${second}; ${gospel}. Let a hard line stand. Ask where it is difficult to live, without smoothing it into a slogan and without pasting the text.`;
  }
  return `Open a Catholic edition at ${gospel}, with ${first} and ${second}. The text is not in this app. Ask what question an adult faith still has after the homily, and what this Sunday’s celebration protects.`;
}

function activityLine({ season, color, gospel, first, lectionary, age, passion }) {
  if (age === '2-4') {
    if (passion) return 'Walk slowly to the prayer table. The child carries a small cross or a palm if you have one. No picture of suffering.';
    if (season === 'Advent') return 'Light one candle of the Advent wreath. The child blows a pretend candle and you light it again: we are waiting.';
    if (season === 'Christmas') return 'Kneel by the crib or a picture of the Holy Family. The child may place a piece of straw or kiss the image.';
    if (season === 'Lent') return 'The child carries a small stone or a purple cloth to the prayer table. Say “we are getting ready,” and stop.';
    if (season === 'Easter') return 'Say “Alleluia” three times and clap softly or ring a bell. Keep the news glad.';
    return `Find the colour ${color || 'of the day'} in the room. Then sit still for as long as one Hail Mary.`;
  }
  if (age === '5-7') {
    return `On a half sheet, the child writes or copies only the Gospel citation (${gospel}) and draws one object in the liturgical colour ${color || 'of the Sunday'}. The drawing is not a test and not a retelling.`;
  }
  if (age === '8-11') {
    return `Make a three-line card: Lectionary ${lectionary}. Gospel citation ${gospel}. One act this week. Read the citation from a Bible. Leave the verses in the book.`;
  }
  if (age === '12-14') {
    return `Two columns, no verse text. Left: what you will listen for in the first reading (${first}). Right: one honest question about the Gospel citation (${gospel}). Choose one private act before next Sunday.`;
  }
  return `A Mass-preparation card: Lectionary ${lectionary}, the three citations, and one sentence on what an adult might bring to the Eucharist. Do not transcribe the readings. If a homily line seems to fight the Catechism number on this page, ask a priest rather than settling it in the car.`;
}

function talkLines(age, gospel) {
  if (age === '2-4') return ['- Where did you see the church’s colour today?', '- Can you make the Sign of the Cross with me?'];
  if (age === '5-7') return [`- Can you say the Gospel citation we practised (${gospel})?`, '- What will we do at home before next Sunday?'];
  if (age === '8-11') return ['- Which citation was new to you?', '- What act did we write on the card?'];
  if (age === '12-14') return ['- What was hard to hear, without quoting the passage?', '- What private act did you choose, and will you tell anyone?'];
  return ['- What question are you willing to take to a priest or a parent?', '- Where does this Sunday ask something of study, work, or friendship?'];
}

export function printableBody({ theme, week, scripture, ccc, age }) {
  const cite = scripture || 'the virtue entry for this week';
  const catechism = ccc || 'the virtue entry';
  const pack = {
    '2-4': `## The sheet\nA colouring plate of a simple sacred shape, with the word “${theme}” in large letters. One box is for a parent to write a word the child says. There is no scene of suffering.\n\n## How to use it\nSit on the floor. Offer two crayons. Stop while they are still willing. The win is a calm page, not a finished picture.\n\n## Do not\nDo not ask a toddler to explain ${theme}. Do not use this sheet with a teenager as if it were their work.`,
    '5-7': `## The sheet\nTrace the word ${theme}. Colour the same plate if they want. One box says “I can do this” and the child draws a single action.\n\n## How to use it\nTell the aim in one sentence. The child marks the page. You hold the teaching. Ask only one question.\n\n## Do not\nDo not grade the drawing. Do not treat colouring as the whole of an older child’s faith.`,
    '8-11': `## The sheet\nA puzzle worksheet, not a colouring page. Three lines to match: what ${theme} is, where I saw it, what I will do. A reference line for the citation ${cite}, copied as a reference only.\n\n## How to use it\nFive minutes. Read the citation from a Bible in the house. Connect one line to Sunday Mass.\n\n## Do not\nDo not hand them a toddler colouring plate as the main work.`,
    '12-14': `## The sheet\nAn exam-style half page, not a colouring page. 1. What does CCC ${catechism} protect in ${theme}? 2. Where is this costly for me? 3. What is one next step I choose? 4. Which citation will I look up (${cite})?\n\n## How to use it\nOffer it as a conversation. They may write in private. Agree one act they will not announce to siblings.\n\n## Do not\nDo not mark it like school. Do not paste the Scripture text into the answers.`,
    '15-18': `## The sheet\nA prayer journal and a family discussion sheet. Not a colouring page. Examen on ${theme}: gratitude, a failure I will not hide, a request for mercy, a resolution. Then two discussion lines a household can use without anyone performing.\n\n## How to use it\nGive them the citation ${cite} and CCC ${catechism}. Trust them to read the Bible themselves. Leave room for a real objection.\n\n## Do not\nDo not force a share. Offer a priest, a catechist, or a parent as the next conversation.`,
  };
  return `# ${theme} — ${LABEL[age]}\n\nWeek ${week}. Citation to read in a Bible, not a quotation pasted here: ${cite}. Catechism: ${catechism}.\n\nThis pack is only for ${LABEL[age]}. The other ages receive a different kind of page for the same virtue.\n\n${pack[age]}\n\n## Close\n${prayerClose(age)}\n`;
}

export function guideBody({ title, age, coaching, ccc }) {
  const refs = (ccc || []).join(', ') || 'the shared article';
  const tail = {
    '2-4': `## On the floor\n${coaching}\n\n## When it is finished\nThree minutes is the whole lesson. If they wander off, stop. It worked if “${title}” ended with a calm child, not a finished explanation.`,
    '5-7': `## One job for the child\n${coaching}\n\n## You hold the teaching\nThey may choose, repeat, or draw one thing. Ask a single question and accept a short answer. It worked if they can do their one job without you explaining ${title} as a doctrine.`,
    '8-11': `## Five minutes, then stop\n${coaching}\n\n## The citation stays in the Bible\nRead any scripture citation aloud from a book in the house. Invite one question, and say when you do not know. It worked if they can point to a citation and name one act for Sunday.`,
    '12-14': `## A conversation, not a grade\n${coaching}\n\n## Private\nName the hard part without sarcasm and without graphic detail. Agree one act they will not announce to siblings. It worked if they chose the act themselves.`,
    '15-18': `## Give them the sources\n${coaching}\n\n## When to stop talking\nLeave room for a real objection. Answer from the Church’s teaching, not from anxiety. If they ask for a priest, help them find one. It worked if they can name the Catechism numbers on this page and one choice they will make about ${title}.`,
  };
  return `# ${title}\n\nFor parents of ${LABEL[age]}. The doctrine is the same at every age. The way you sit with them is not.\n\n${tail[age]}\n\n## Stay inside the Church’s teaching\nThe Catechism numbers on the shared article still govern this page: ${refs}. If a question goes past them, say so and ask a priest or catechist. This page does not replace them.\n`;
}

const FEAST_NAME = {
  nicholas: 'Saint Nicholas',
  'immaculate-conception': 'The Immaculate Conception',
  'our-lady-guadalupe': 'Our Lady of Guadalupe',
  christmas: 'Christmas',
  'mary-mother-god': 'Mary, Mother of God',
  epiphany: 'The Epiphany',
  presentation: 'The Presentation of the Lord',
  'ash-wednesday': 'Ash Wednesday',
  patrick: 'Saint Patrick',
  joseph: 'Saint Joseph',
  'annunciation-note': 'The Annunciation (transferred)',
  annunciation: 'The Annunciation',
  easter: 'Easter',
  'divine-mercy': 'Divine Mercy Sunday',
  'ascension-thu': 'The Ascension (Thursday)',
  'ascension-sun': 'The Ascension (Sunday)',
  pentecost: 'Pentecost',
  'corpus-christi': 'Corpus Christi',
  'sacred-heart': 'The Sacred Heart',
  'john-baptist': 'The Nativity of Saint John the Baptist',
  'peter-paul': 'Saints Peter and Paul',
  kateri: 'Saint Kateri Tekakwitha',
  'joachim-anne': 'Saints Joachim and Anne',
  transfiguration: 'The Transfiguration',
  assumption: 'The Assumption',
  'exaltation-cross': 'The Exaltation of the Holy Cross',
  archangels: 'The Archangels',
  therese: 'Saint Thérèse of Lisieux',
  'francis-assisi': 'Saint Francis of Assisi',
  'our-lady-rosary': 'Our Lady of the Rosary',
};

/** Distinct activity per feast and age. The household focus from the master file is named, not copied as the whole page. */
const FEAST_ACT = {
  nicholas: [
    'Leave a pair of shoes by the door. In the morning the child finds one small kindness in a shoe, given in secret. Say “Saint Nicholas liked to give without being seen.”',
    'The child draws a shoe and decides one secret gift for someone in the house. They do not tell who it is for until tomorrow.',
    'Write three secret givings that cost little and need no audience. Put the feast date 6 December on the list. Do the first one today.',
    'Talk about giving that is not posted anywhere. Choose one gift of time or money this week that you will not announce.',
    'Write whether secret charity is still possible when everything is photographed. Do one unadvertised gift. The feast remembers a bishop who gave in secret; do not invent a miracle story.',
  ],
  'immaculate-conception': [
    'A blue cloth on the table and one Hail Mary, if the child will stay. Say “We go to Mass for Mary today” if it is a holy day in your diocese.',
    'Colour a simple mantle shape blue. Learn the first line of the Hail Mary only.',
    'A worksheet: holy day or not in our diocese, the citation we will hear, one Marian prayer from the library. Look the obligation up; do not guess.',
    'Discuss what “prepared for Christ” means without turning Mary into a classmate. Read CCC 490–493 only as far as a parent can explain plainly.',
    'Mass if it is a holy day where you live. Journal one question about grace and freedom. Do not paste a dogmatic definition you cannot explain.',
  ],
  'our-lady-guadalupe': [
    'Smell a rose or look at a picture of roses. Say “Mary came close to people.” A short Hail Mary.',
    'Make a paper rose and put it by a picture of Mary. Point to it and say the name Guadalupe once.',
    'List three countries of the Americas you can find on a map. Pray one Hail Mary for people there. No craft that copies a sacred image you do not have rights to print.',
    'Talk about why a feast for the Americas belongs in a family that may live elsewhere. One concrete prayer for migrants or neighbours.',
    'Read a short parish account of the feast if you have one. Journal what devotion asks of solidarity. This app does not reproduce the tilma image.',
  ],
  christmas: [
    'The child places the figure of the child Jesus in the crib, or kisses a picture of the Holy Family. Kneel for a moment.',
    'Draw the crib with three figures only. Sing one verse of a carol you already know. Do not add a violent detail from anywhere else.',
    'Order the figures: Mary, Joseph, the child. Write the date of the Mass you will attend. Read the Gospel citation from a Bible at home.',
    'A discussion card: what changes in a house because God came near, and what is only decoration. One act of hospitality.',
    'Journal the difference between a gift exchange and the feast. Mass, then a quiet thanksgiving. No new prayer text.',
  ],
  'mary-mother-god': [
    'Hold a picture of Mary and the child. Say “Mary is Jesus’ mother.” A kiss or a wave is enough.',
    'Draw Mary and the child. Say the first line of the Hail Mary.',
    'Write “Mother of God” and the date 1 January. One sentence: why the Church begins the year at Mass. Check whether the day is a holy day this year in your country.',
    'Discuss peace in the house, not as a slogan. One apology or one reconciled plan for January.',
    'If the obligation is lifted this year, say so from the USCCB note rather than inventing a rule. Journal one way this house will seek peace.',
  ],
  epiphany: [
    'Walk to the door together. A parent traces a cross with a finger. The child says “welcome.”',
    'Chalk a small cross on paper, not necessarily the door. The child copies 20 and the year if they can.',
    'Copy the house blessing marks your parish uses (often 20 + C + M + B + the year). Learn that C, M, and B are traditionally the names of the magi and also a blessing. Do not invent a new formula.',
    'Discuss hospitality: who would actually be welcome at this door. One real invitation or one withheld grudge.',
    'Write whether a chalk blessing is superstition or prayer. Use a parish formula. Pray for people who have no safe door.',
  ],
  presentation: [
    'Light a candle the parent holds. The child may blow it out. Say “Jesus was brought to the Temple.”',
    'Draw a candle. Learn the word Candlemas. One sentence of thanks.',
    'A three-box page: candle, Temple, one person we will pray for who is older than we are. Read the Gospel citation from a Bible.',
    'Discuss growing up and being presented to God. What would you want an older person to bless in you?',
    'If you can, attend a Candlemas blessing. Journal what you are willing to dedicate this year. No invented rite.',
  ],
  'ash-wednesday': [
    'A grey mark on paper, not on the child unless they want to come to church. Say “we are getting ready.” No talk of death.',
    'Choose one small thing to wait for during Lent: a sweet, a screen, or a complaint. Draw it and cross it lightly.',
    'Write a Lenten plan of three lines: prayer, a giving-up, a kindness. Ashes at church if you go. The child may skip the mark.',
    'A private Lenten resolution that is not posted. Name what penance is for, using CCC 1434–1439 only as a pointer to look up.',
    'Receive ashes if you will. Write a rule of life for forty days that you could tell a confessor. Do not negotiate the fast into nothing.',
  ],
  patrick: [
    'A green cloth and the Sign of the Cross. Say “Patrick taught people about the Trinity.” No snakes story required.',
    'Draw a shamrock as three leaves on one stem. Say “three, and one God” once.',
    'Copy the Sign of the Cross and the word Trinity. A parent may read one line of the Lorica from a book you own. This app does not paste that prayer.',
    'Discuss mission: who taught you the faith, and whom you could invite once without pressure.',
    'Pray for the Church’s mission from the prayer library. Journal one honest limit of cultural celebration versus baptismal faith.',
  ],
  joseph: [
    'The child holds a small tool or a wooden spoon. A father or another adult says “Saint Joseph worked and cared.”',
    'Draw a hammer or a house. Thank someone who works for the family, out loud.',
    'List three kinds of work in this house. Write one way to help without being asked. Feast of Saint Joseph: 19 March, unless the calendar transfers it.',
    'Discuss work, protection, and silence. What does a guardian do when words would only show off?',
    'Journal vocation and work. If 19 March is a Sunday of Lent, the calendar may move the feast — check the year you have open before you announce the date.',
  ],
  'annunciation-note': [
    'Say “Mary said yes” and hug. If the feast is moved this year, tell the child “we will keep it on another day.”',
    'Draw a speech bubble with the word yes. Explain that the Church sometimes moves the day when it falls in Holy Week.',
    'Look up the date in the open liturgical year. Write both the usual date and the transferred date if the file names one. Do not guess.',
    'Discuss obedience to a calendar you did not design. Why does the Church move a feast rather than stack it on a greater day?',
    'Read the calendar note for the year. Journal what “let it be” asks of an adult when plans move. Cite the date from the USCCB file, not from memory if you are unsure.',
  ],
  annunciation: [
    'Whisper “yes” together. A white cloth. One Hail Mary if they will stay.',
    'Fold a paper angel with no face details needed. The child says “Mary said yes.”',
    'Write the Gospel citation your Bible uses for the Annunciation and the word fiat as “Mary’s yes.” Read the passage from the book.',
    'Discuss a yes that costs something. One decision this week you will not delay.',
    'Journal consent, vocation, and fear. The narrative is in the Gospel citation, which you read in a Bible. This page does not retell it.',
  ],
  easter: [
    'Say Alleluia three times. Clap. Show an empty box or a plastic egg with nothing inside. “Jesus is alive” is the whole sentence.',
    'Make a small banner that says Alleluia. The child colours it. Tell them the sad part is over.',
    'Order three words: cross, tomb, Alleluia. Write the Easter date from the calendar you have open. Read the Gospel citation at home.',
    'A discussion card: what would actually change this week if the resurrection were true in this house?',
    'Journal doubt and hope without mocking either. Mass. A thank-you said aloud. No pasted Easter sequence.',
  ],
  'divine-mercy': [
    'A parent traces a cross on the child’s hand and says “Jesus is kind.” Stop.',
    'Draw a large heart and a small cross. Learn “Jesus, I trust in you” as a single line, not a whole chaplet.',
    'The chaplet is for families who already know it from a prayer book. Otherwise, three times: “Jesus, I trust in you.” Write one person you will forgive.',
    'Discuss trust when you have been hurt. One concrete mercy that is not a performance.',
    'Pray the chaplet from a book you own if you wish. This app does not paste the chaplet. Journal one person you are not ready to forgive, and what mercy would look like anyway.',
  ],
  'ascension-thu': [
    'Point up and wave, then point to the people in the room. “Jesus sends us to each other.” Only if your province keeps Thursday.',
    'Ask a parent whether your city keeps Thursday or Sunday. Draw a calendar square around the right day.',
    'Write the two dates from the calendar file: Thursday in some provinces, Sunday in most of the United States. Circle the one your diocese keeps.',
    'Discuss why obedience to a local calendar is part of being Catholic, not a quirk.',
    'Confirm the obligation with the diocese before you skip work or school. Journal the mission you will actually accept this week.',
  ],
  'ascension-sun': [
    'Wave upward, then hold hands. “We are sent.” A short walk to the door and back.',
    'Draw a road and two stick people walking. Say “go and tell.”',
    'Copy the Sunday’s Gospel citation. List one person you could invite to something this week. No speech.',
    'Discuss the difference between a feeling of mission and a task you will do.',
    'Journal “go into the whole world” as a citation to look up, not as a slogan. Name one real sending: a skill, a friendship, a parish job.',
  ],
  pentecost: [
    'Wear something red if you have it. Blow gently on the child’s hands. “The Holy Spirit is like a helper.”',
    'Draw a flame or a red cloth. Learn one fruit of the Spirit you can show today: kindness.',
    'List three fruits of the Spirit from a catechism list a parent reads. Circle one you will practise. Wear red to Mass if you can.',
    'Discuss the difference between a mood and a gift. Which fruit is actually missing in your friendships?',
    'Read the Pentecost citation in a Bible. Journal one charism you might be avoiding because it would cost status. Wear red or not; the Mass is the point.',
  ],
  'corpus-christi': [
    'A parent holds bread at the table, makes the Sign of the Cross, and says “Jesus is with us at Mass.” The child eats ordinary bread only as a meal.',
    'Draw a host as a simple circle and a chalice as a cup. Say “we receive Jesus at Mass when we are ready.”',
    'A worksheet: what we do before Communion, who may receive, and the citation to look up. No one pretends a drawn host is the Sacrament.',
    'Discuss reverence and boredom. What would it mean to believe the Eucharist is Christ and still be distracted?',
    'Spiritual communion only with a prayer you already know if you cannot receive. Journal CCC 1324–1327 after you look it up. Do not debate the Real Presence as if both sides were Catholic.',
  ],
  'sacred-heart': [
    'A paper heart the child can hold. Say “Jesus loves.” A hug.',
    'Draw a heart with a small cross. One kind act before supper.',
    'Write one way this house has been loved and one way it will love back. First Friday only if that devotion is already in your parish.',
    'Discuss reparation without gloom. What apology is still unfinished?',
    'If you keep First Fridays, use your parish’s practice. Journal love that is loyal when feelings drop. No new litany invented here.',
  ],
  'john-baptist': [
    'A parent says “John told people to get ready for Jesus.” Point to a picture of Jesus. No story of a death.',
    'Draw a river as a blue line. The child says “prepare.”',
    'Write one true sentence you need to say kindly at home. The feast remembers a man who spoke the truth. Leave violent details out.',
    'Discuss truth and charity together. Where have you been honest and cruel, or kind and false?',
    'He died for his witness. Say that plainly, without the graphic scene. Journal a truth you owe someone, and how to say it without humiliation.',
  ],
  'peter-paul': [
    'Two fingers, two names: Peter and Paul. “They loved Jesus.” Hold hands. No story of how they died.',
    'Draw two keys or two figures. Pray “bless our parish.”',
    'A unity worksheet: one thing our parish does well, one prayer for the pope by his office not as a celebrity. Read a citation a parent chooses from a Bible.',
    'Discuss unity when Catholics disagree. What still binds you to the parish?',
    'They were martyrs. Say they died for Christ and omit the manner of death. Journal one act that makes the Church’s unity visible where you study or work.',
  ],
  kateri: [
    'Step outside or look out a window. Name one living thing. “Thank you, God.”',
    'A short walk. Collect one leaf and say thank you. No craft that needs a sacred image.',
    'A nature list of five things, and one way this house will not waste. Write her feast as the Church’s memory of a young saint.',
    'Discuss care for the body and the land without a lecture. One habit you will change this month.',
    'Journal creation as a gift and as a duty. Do not romanticise a saint’s suffering. One practical stewardship.',
  ],
  'joachim-anne': [
    'Phone or wave to a grandparent, or look at their photo if they have died. Say their name kindly.',
    'Draw the people who cared for Mary’s family as stick figures. A child may mail a picture.',
    'Write a three-line letter to a grandparent or to the memory of one. Say what you are grateful for. No invented family drama.',
    'Discuss what you received from an older generation and what you will not pass on.',
    'Call or write an elder this week. Journal honour and honesty together: gratitude without pretending a family was perfect.',
  ],
  transfiguration: [
    'Turn a lamp on in a dim room, then sit quietly. “Jesus shone.” Ten seconds is enough.',
    'Draw a bright hill with three figures as simple shapes. No need to name a vision in detail.',
    'Read the Gospel citation from a Bible. Write one sentence: holiness is for ordinary days, not only for a bright moment.',
    'Discuss a spiritual high and the next ordinary Tuesday. What practice survives the feeling?',
    'Journal glory and the cross together. Look up the citation. Do not chase an experience.',
  ],
  assumption: [
    'A white or blue cloth and a Hail Mary. Say “Mary is with God.” If it is a holy day, a parent goes to Mass.',
    'Draw Mary and a simple cloud or light. Learn that the Church keeps a feast, not a guess.',
    'Check whether today is a holy day in your country. Write the answer you verified. One Marian hymn you already know, or a Hail Mary.',
    'Discuss hope about death without graphic detail. What does it mean that a human person is with God?',
    'Mass if it is a holy day where you live. Journal bodily hope. Read CCC 966 only if you will look it up, and do not paraphrase it as if you had memorised it.',
  ],
  'exaltation-cross': [
    'Kiss or touch a cross gently. Say “Jesus loves us.” No wounds described.',
    'Draw a cross and colour it. Pray the Sign of the Cross.',
    'Write why a cross is in a church and in a house. Look up the feast’s Gospel citation. Leave the suffering text for an adult to read aside if the child is young.',
    'Discuss glory and suffering without a dare. Where do you avoid the cross by being merely nice?',
    'Pray before a crucifix. Journal one costly obedience. The narrative of the Passion stays in the Bible, not on this sheet.',
  ],
  archangels: [
    'A parent prays the first line of the Guardian Angel prayer from the library. The child may say “angel.”',
    'Learn the names Michael, Gabriel, and Raphael as three words. Match them to “protect,” “message,” “heal” only as the household roster already says.',
    'A matching card: three names, three roles taken from the saint pages in this library, not from a film. Pray the Saint Michael prayer only if it is already in your book; this app may not include the full text.',
    'Discuss spiritual combat without fascination. What temptation is actually yours this month?',
    'Pray for protection, for a true message, and for healing, using prayers in the library. Journal one false “sign” you will not chase.',
  ],
  therese: [
    'Hold one real flower. Say “Saint Thérèse liked little kindness.” The child sets it by the cross. Stop.',
    'Make a paper rose. On it, draw one kind act to hide today. A Hail Mary.',
    'Write her name, 1 October, and three hidden kindnesses small enough to finish today. Do not copy a biography from the internet.',
    'Where do you do good so someone will notice? Choose one hidden act and do it before you tell anyone.',
    'Can a hidden life be a vocation? The feast is the Church’s memory of her. Do not invent a childhood. One hidden act, then a page if you want.',
  ],
  'francis-assisi': [
    'Look at a pet or a picture of an animal. Say thank you. A gentle pat. No story of injuries.',
    'Draw an animal you know. Thank God for it by name.',
    'A care list: water, food, quiet, or a walk, for a real creature in this house or a neighbour’s. Do one thing on the list.',
    'Discuss poverty and joy without play-acting rags. What could you live without this month?',
    'Journal creation, poverty, and the Church. Bless animals only with a prayer you already have. Do not romanticise his stigmata; do not describe it.',
  ],
  'our-lady-rosary': [
    'One bead or one berry in the child’s hand. A parent says one Hail Mary. Stop.',
    'Count ten fingers for one decade, or ten beads. The child may only say “Holy Mary” if the whole prayer is too long.',
    'Pray one decade from the prayer library slowly. Write which mystery set the family chose and why, in one sentence.',
    'Discuss rote prayer and attention. When is repetition faith, and when is it hiding?',
    'One decade, or the whole Rosary if that is already your practice. Journal a mystery that confronts your actual life. Use the library text, not a paraphrase.',
  ],
};

export function feastBody({ feastId, dateLine, age }) {
  const name = FEAST_NAME[feastId] || feastId;
  const acts = FEAST_ACT[feastId];
  const index = AGES.indexOf(age);
  const act = acts ? acts[index] : `Keep this feast with the prayer texts already in the library.`;
  const martyr = feastId === 'peter-paul' || feastId === 'john-baptist';
  return `# ${name}\n\n${dateLine}\n\n## For ${LABEL[age]}\n${act}\n\n## Prayer\n${prayerClose(age)}\n\n## Keep\nUse prayers already in the library. Do not paste a new text.${martyr ? ' If you speak of martyrdom, say they died for Christ and leave out wounds and blood, especially under age 12.' : ''}\n\nEngland and Wales may keep a different obligation or transfer. The dates in this file follow the U.S. calendar.\n`;
}

const SEASON_ACT = {
  advent: {
    '2-4': 'One candle, lit by an adult, at the same time each Sunday. The child blows a pretend candle. The sentence is “we are waiting.” No prophecy lecture.',
    '5-7': 'A paper chain. Add one loop only on a day you prayed or were kind. The child counts the Sundays on fingers.',
    '8-11': 'Four Sunday cards. Each card has that Sunday’s Gospel citation, copied as a reference, and one sentence heard at Mass. The verses stay in the Bible.',
    '12-14': 'An Advent examen each Sunday: what you are actually waiting for, and what you are using to avoid it. One hidden kindness a week.',
    '15-18': 'Read the Sunday citation yourself. Once in the season, look up the O Antiphons in a missal you own. Journal what waiting asks of desire, work, and prayer.',
  },
  christmas: {
    '2-4': 'The crib stays up. Each day the child kisses the figure or the picture and you say “Jesus is here.”',
    '5-7': 'One carol verse you already know, then the child places straw or a paper strip for a kind act.',
    '8-11': 'Keep a list of the Christmas-season saints’ feast dates from this app’s calendar. Visit one of them with a Hail Mary.',
    '12-14': 'Hospitality that costs: one meal, one visit, or one gift that is not for show. Talk once about the difference between the feast and the noise.',
    '15-18': 'Mass on the holy days your diocese keeps. Journal the Incarnation against a life that treats bodies and the poor as optional.',
  },
  'ordinary-1': {
    '2-4': 'The same chair, the same Sign of the Cross, most days. Ordinary is a gift at this age.',
    '5-7': 'A weekday sticker only when you actually prayed. Missing a day is not a failure speech.',
    '8-11': 'Pick one Gospel citation from the coming Sunday on Monday and read it Wednesday. Two sentences in a notebook.',
    '12-14': 'One ordinary obedience that nobody praised. Name it on Sunday.',
    '15-18': 'A rule of life for these weeks: sleep, prayer, study, one work of mercy. Review it every Sunday without a performance.',
  },
  lent: {
    '2-4': 'A purple cloth. One thing the house waits for. No talk of punishment. Ashes only if the child is unafraid.',
    '5-7': 'Three jars drawn on paper: prayer, kindness, waiting. A mark in one jar each day you really did it.',
    '8-11': 'A Lenten plan of three lines written in week one and reread each Sunday beside the Gospel citation.',
    '12-14': 'Fast from one real comfort. Give the equivalent time or money away without posting it. Confession if you are ready, never as a dare.',
    '15-18': 'Choose a penance you could tell a confessor. Stations or a weekday Mass if the parish offers them. Journal the vice you are actually avoiding naming.',
  },
  easter: {
    '2-4': 'Alleluia at the prayer table every Sunday of the season. Clap. Keep the news short and glad.',
    '5-7': 'A fifty-day paper path. Colour one stone each Sunday you went to Mass.',
    '8-11': 'Learn the Easter season’s colour and one Gospel citation each Sunday. Write what the parish looked like.',
    '12-14': 'One work of mercy each week of Easter, told to God and maybe one parent, not to a group chat.',
    '15-18': 'Read a Sunday Gospel citation as an adult. Ask what the resurrection accuses in your habits. Confession in the season if you need it.',
  },
  'ordinary-2': {
    '2-4': 'Green cloth if you have one. The same one-minute prayer. Saints’ pictures only as “friends of Jesus.”',
    '5-7': 'Each month, one saint from the calendar. Draw their symbol from this app’s mark, not from a film.',
    '8-11': 'A Sunday notebook that lasts until Christ the King: citation, one act, one question.',
    '12-14': 'Pick a work of mercy for the long green season and keep a private tally.',
    '15-18': 'A monthly examen using the Sunday you actually heard. Ask what ordinary time is training in you: patience, or drift.',
  },
};

export function seasonBody({ slug, season, theme, age, spans }) {
  const act = SEASON_ACT[slug]?.[age] || 'Go to Sunday Mass and use the Mass companion for this age.';
  return `# ${season} — ${LABEL[age]}\n\n**Theme:** ${theme}\n\nDates from the USCCB calendars in this library:\n- Year A: ${spans.a}\n- Year B: ${spans.b}\n- Year C: ${spans.c}\n\n## This age, this season\n${act}\n\nThe other ages do not receive this same practice. Open the child’s age before you print or plan.\n\n## Each Sunday\nGo to Mass. Open that Sunday’s Mass companion for ${LABEL[age]}. One virtue act. ${prayerClose(age)}\n\nEngland and Wales may observe different obligations. These spans are the U.S. calendar.\n`;
}

export function monthlyBody({ title, theme, scripture, ym, cycle, age }) {
  const challenge = {
    '2-4': `Every day this month, at the same minute, do one tiny thing that fits “${theme}”: a candle an adult lights, a hug, or the Sign of the Cross. Under a minute. Stop when they are done.`,
    '5-7': `A jar or a paper chain for “${theme}.” Add one mark only on a day you really prayed or were kind. Count them on the last Sunday.`,
    '8-11': `Four Sundays. Four sentences in a notebook about “${theme},” each tied to that Sunday’s Gospel citation. Look the citation up. Do not copy the verses.`,
    '12-14': `One hidden work of mercy each week that serves “${theme}.” Chosen by the young person. Not posted. Told, if at all, to one parent.`,
    '15-18': `A monthly examen on “${theme}” using CCC 2221–2231 as the family question: how this house taught the faith, and what should change. Write it. Do one thing the writing names.`,
  };
  return `# ${title} (${ym}, Year ${cycle})\n\n**Theme:** ${theme}\n**Citation to read in a Bible:** ${scripture}\n\n## For ${LABEL[age]}\n${challenge[age]}\n\nThis is not the challenge written for the other ages.\n\n## Check-in on the last Sunday\n1. What did we actually do?\n2. Where did we meet Christ, without inventing a vision?\n3. What will we carry into next month?\n\n${prayerClose(age)}\n`;
}
