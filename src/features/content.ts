/**
 * Content for the family features added in the transformation release.
 * Scripture is cited by reference only. Catechism (CCC) paragraphs are cited by number and were
 * checked against the Second Edition text. GIRM = General Instruction of the Roman Missal.
 */
import type { AgeBand } from '../content/types';

export type Roots = { scripture: string[]; ccc: number[]; other?: string[] };

export type DecoderItem = { id: string; moment: string; what: string; why: string; roots: Roots };

export const MASS_DECODER: DecoderItem[] = [
  { id: 'holy-water', moment: 'Holy water at the door', what: 'We dip our fingers in holy water and make the Sign of the Cross.', why: 'It recalls our Baptism, when we were washed and marked as God’s children in the name of the Father, the Son and the Holy Spirit.', roots: { scripture: ['Matthew 28:19'], ccc: [1668, 2157] } },
  { id: 'genuflect', moment: 'Genuflecting', what: 'We bend the right knee to the floor towards the tabernacle.', why: 'Jesus is truly present in the Blessed Sacrament kept there. Bending the knee is how the body says, “You are the Lord.”', roots: { scripture: ['Philippians 2:10'], ccc: [1378], other: ['GIRM 274'] } },
  { id: 'kyrie', moment: 'Lord, have mercy', what: 'Near the start we ask for mercy three times.', why: 'Before we listen and offer, we admit we need God. It echoes the people in the Gospels who called out to Jesus for mercy.', roots: { scripture: ['Luke 18:13', 'Matthew 20:30'], ccc: [2616] } },
  { id: 'gloria', moment: 'The Gloria', what: 'On Sundays outside Advent and Lent we sing “Glory to God in the highest”.', why: 'Its first line is the song of the angels over Bethlehem. We join their praise.', roots: { scripture: ['Luke 2:14'], ccc: [333] } },
  { id: 'sit-readings', moment: 'Sitting for the readings', what: 'We sit to listen to the first reading, the psalm and the second reading.', why: 'Sitting is the posture of a listener. God speaks to his people through Scripture read aloud.', roots: { scripture: ['Nehemiah 8:3'], ccc: [1346, 1349], other: ['GIRM 43'] } },
  { id: 'stand-gospel', moment: 'Standing for the Gospel', what: 'We stand and sing Alleluia before the Gospel.', why: 'The Gospel contains the words and deeds of Jesus himself, so we rise to greet him, as people stand when someone important enters.', roots: { scripture: ['John 1:14'], ccc: [125], other: ['GIRM 43'] } },
  { id: 'three-crosses', moment: 'Three small crosses', what: 'Before the Gospel we trace a small cross on forehead, lips and heart.', why: 'It is a silent prayer: may the Word of God be in my mind, on my lips and in my heart.', roots: { scripture: ['Deuteronomy 6:6', 'Romans 10:8'], ccc: [2157], other: ['GIRM 134'] } },
  { id: 'creed', moment: 'The Creed', what: 'We stand and say together what the Church believes.', why: 'The Creed is a summary of the faith handed down from the Apostles. Saying “I believe” is a personal yes to God.', roots: { scripture: ['Romans 10:9'], ccc: [185, 195] } },
  { id: 'gifts', moment: 'Bringing up the gifts', what: 'Bread and wine are carried to the altar.', why: 'They are “fruit of the earth and work of human hands”. With them we offer our own lives, which Christ will join to his offering.', roots: { scripture: ['Genesis 14:18'], ccc: [1350] } },
  { id: 'sanctus', moment: 'Holy, Holy, Holy', what: 'We sing the Sanctus before the Eucharistic Prayer.', why: 'The first part is the angels’ song in Isaiah’s vision of heaven. The second part is the crowd’s welcome to Jesus on Palm Sunday.', roots: { scripture: ['Isaiah 6:3', 'Matthew 21:9'], ccc: [1352] } },
  { id: 'kneel', moment: 'Kneeling at the consecration', what: 'We kneel as the priest repeats the words of Jesus at the Last Supper.', why: 'By the power of the Holy Spirit and the words of Christ, the bread and wine become his Body and Blood. Kneeling is adoration.', roots: { scripture: ['Luke 22:19-20'], ccc: [1353, 1376], other: ['GIRM 43'] } },
  { id: 'amen', moment: 'The Great Amen', what: 'At the end of the Eucharistic Prayer everyone sings “Amen”.', why: '“Amen” is a Hebrew word meaning “so be it” or “it is true”. The whole church signs its name to the prayer.', roots: { scripture: ['2 Corinthians 1:20'], ccc: [1065] } },
  { id: 'our-father', moment: 'The Our Father', what: 'We pray the prayer Jesus taught.', why: 'Right before Communion we ask for “our daily bread” and forgive others, as family members of one Father.', roots: { scripture: ['Matthew 6:9-13'], ccc: [2770] } },
  { id: 'peace', moment: 'The sign of peace', what: 'We offer a handshake or nod and say “Peace be with you”.', why: 'Jesus gave his peace to his disciples. We make peace with those near us before receiving him.', roots: { scripture: ['John 14:27', 'Matthew 5:23-24'], ccc: [], other: ['GIRM 82'] } },
  { id: 'lamb', moment: 'Lamb of God', what: 'We sing to Jesus as the Lamb of God, asking for his mercy and his peace.', why: 'John the Baptist called Jesus the Lamb of God. Like the Passover lamb, his sacrifice sets us free.', roots: { scripture: ['John 1:29', 'Exodus 12:21-23'], ccc: [608] } },
  { id: 'not-worthy', moment: 'Before Communion', what: 'We echo the humble words of a Roman centurion who trusted Jesus (Matthew 8:8).', why: 'The centurion trusted Jesus to heal his servant with a single word. We come to Communion with the same humble trust.', roots: { scripture: ['Matthew 8:8'], ccc: [1386] } },
  { id: 'communion', moment: 'Receiving Communion', what: 'The minister says “The Body of Christ” and we answer “Amen”.', why: 'We receive Jesus himself. Children who have not yet made First Communion can come forward for a blessing where that is the parish custom.', roots: { scripture: ['John 6:51', '1 Corinthians 11:27-29'], ccc: [1374, 1385] } },
  { id: 'dismissal', moment: 'Go forth', what: 'The deacon or priest sends us out.', why: 'The word “Mass” comes from the Latin dismissal, “Ite, missa est”. We are sent to live what we have received.', roots: { scripture: ['Matthew 28:19-20'], ccc: [1332] } },
  { id: 'sunday', moment: 'Why every Sunday?', what: 'Catholics go to Mass every Sunday and on holy days of obligation.', why: 'Sunday is the day of the Resurrection. Gathering for the Eucharist is the heart of the Lord’s Day.', roots: { scripture: ['Acts 20:7', 'Hebrews 10:24-25'], ccc: [2180, 2181] } },
];

export const ROSARY_DECODER: DecoderItem[] = [
  { id: 'beads', moment: 'Why beads?', what: 'The Rosary is counted on a loop of beads: five sets of ten, with larger beads between.', why: 'The beads free the mind from counting so the heart can rest on Jesus’ life with Mary.', roots: { scripture: ['Luke 2:19'], ccc: [971, 2708] } },
  { id: 'creed', moment: 'The Creed on the crucifix', what: 'We begin holding the cross and pray the Apostles’ Creed.', why: 'We start where our faith starts: the cross, and the faith of the Apostles.', roots: { scripture: ['1 Corinthians 15:3-4'], ccc: [194] } },
  { id: 'our-father', moment: 'Our Father on the large beads', what: 'Each decade begins with the Our Father.', why: 'Every mystery is a way to the Father, so we begin each one with the prayer Jesus gave us.', roots: { scripture: ['Matthew 6:9-13'], ccc: [2765] } },
  { id: 'hail-mary-1', moment: 'Hail Mary, first half', what: '“Hail Mary, full of grace… blessed is the fruit of your womb, Jesus.”', why: 'These lines are taken straight from Luke’s Gospel: the angel Gabriel’s greeting and Elizabeth’s words to Mary.', roots: { scripture: ['Luke 1:28', 'Luke 1:42'], ccc: [2676] } },
  { id: 'hail-mary-2', moment: 'Hail Mary, second half', what: '“Holy Mary, Mother of God, pray for us sinners…”', why: 'We ask Mary to pray for us, now and at the hour of our death. The title “Mother of God” was affirmed by the Council of Ephesus in 431.', roots: { scripture: ['John 19:26-27'], ccc: [495, 2677] } },
  { id: 'glory-be', moment: 'Glory Be', what: 'Each decade ends with “Glory be to the Father, and to the Son, and to the Holy Spirit”.', why: 'Every mystery ends in praise of the Trinity, the one God in three Persons.', roots: { scripture: ['Matthew 28:19'], ccc: [232, 233] } },
  { id: 'mysteries', moment: 'The mysteries', what: 'Each decade looks at one event: Joyful, Luminous, Sorrowful or Glorious.', why: 'The Rosary is a summary of the Gospel. St John Paul II added the Luminous Mysteries, from the public life of Jesus, in 2002.', roots: { scripture: ['Luke 1:26-38', 'Matthew 3:13-17'], ccc: [2708], other: ['St John Paul II, Rosarium Virginis Mariae (2002), 19'] } },
  { id: 'fatima', moment: 'O my Jesus', what: 'Many families add “O my Jesus, forgive us our sins…” after each decade.', why: 'This short prayer is associated with the 1917 apparitions of Our Lady at Fátima. It is an optional, approved custom.', roots: { scripture: ['Luke 23:42'], ccc: [], other: ['Fátima, Portugal, 1917'] } },
  { id: 'salve', moment: 'Hail, Holy Queen', what: 'We finish with the Salve Regina.', why: 'This prayer has been sung since the Middle Ages and is commonly attributed to Hermann of Reichenau (11th century).', roots: { scripture: ['Revelation 12:1'], ccc: [966] } },
];

export type SparReply = { text: string; best: boolean; feedback: string };
export type SparThread = { id: string; topic: string; messages: string[]; replies: SparReply[]; takeaway: string; roots: Roots };

export const SPARRING: SparThread[] = [
  { id: 'science', topic: 'Science and God', messages: ['science explains everything now', 'so why do you still believe in God lol'], replies: [
    { text: 'Science tells us how the universe works. It can’t tell us why there’s anything at all. Faith and reason ask different questions, and the Church says they can’t truly contradict each other.', best: true, feedback: 'Calm and accurate. You named the real distinction without attacking your friend.' },
    { text: 'Science is just a theory, you can’t trust it.', best: false, feedback: 'This sells science short. The Church loves science. The priest who first proposed the Big Bang theory, Georges Lemaître, was a Catholic.' },
    { text: 'Whatever, you just have no faith.', best: false, feedback: 'This ends the conversation and sounds defensive. Respect the question.' },
  ], takeaway: 'Faith and science both come from the God of truth, so they cannot really contradict each other. Fr Georges Lemaître, a Belgian priest, first proposed what became the Big Bang theory.', roots: { scripture: ['Romans 1:20'], ccc: [159], other: ['Second Vatican Council, Gaudium et Spes 36'] } },
  { id: 'mass', topic: 'Why go to Mass?', messages: ['why do u waste sunday at church', 'u can pray at home'], replies: [
    { text: 'I do pray at home. But at Mass Jesus gives himself in the Eucharist, and we worship together as his family. You can’t get that alone on your phone.', best: true, feedback: 'You agreed with the true part and then explained what only Mass gives.' },
    { text: 'Because my parents make me.', best: false, feedback: 'Honest, maybe, but it tells your friend Mass is just a rule. What does it mean to you?' },
    { text: 'You’re going to hell if you don’t go.', best: false, feedback: 'Judging your friend shuts them down. Lead with what Mass is, not threats.' },
  ], takeaway: 'Sunday is the day of the Resurrection. The Eucharist is “the source and summit of the Christian life”, and Christians have gathered on the first day of the week since the Apostles.', roots: { scripture: ['Hebrews 10:24-25', 'Luke 22:19'], ccc: [1324, 2181] } },
  { id: 'suffering', topic: 'If God is good, why suffering?', messages: ['my cousin is really sick', 'if god was real and good this wouldnt happen'], replies: [
    { text: 'I’m really sorry. I don’t have a neat answer. Christians believe God didn’t stay away from suffering. Jesus went through it on the cross, and God can bring good even out of terrible things. Can I pray for your cousin?', best: true, feedback: 'Compassion first, then truth, then an offer to help. That is how saints answer pain.' },
    { text: 'Everything happens for a reason.', best: false, feedback: 'Said too quickly this can sound cold. Listen first.' },
    { text: 'Maybe your family did something wrong.', best: false, feedback: 'Jesus rejected this idea when his disciples asked about the man born blind (John 9:2-3).' },
  ], takeaway: 'The Church says no quick answer fully explains evil. The whole of the Christian faith is the answer: God became man, suffered, and rose, and he brings good out of evil.', roots: { scripture: ['Romans 8:28', 'John 9:2-3'], ccc: [309, 312, 324] } },
  { id: 'mary', topic: 'Do Catholics worship Mary?', messages: ['catholics worship mary right', 'and statues??'], replies: [
    { text: 'No. Worship is for God alone. We honour Mary because God chose her to be Jesus’ mother, and we ask her to pray for us, like asking a friend to pray. Statues are like family photos: reminders, not idols.', best: true, feedback: 'Clear distinction between worship and honour, with an everyday comparison.' },
    { text: 'Yeah kind of.', best: false, feedback: 'This is not what the Church teaches. Worship belongs to God alone.' },
    { text: 'Mary is more powerful than Jesus.', best: false, feedback: 'Not quite. Every honour we give Mary points to her Son.' },
  ], takeaway: 'Catholics give Mary special honour, not the adoration owed to God alone. Honour given to an image passes to the person it shows.', roots: { scripture: ['Luke 1:48'], ccc: [971, 2132] } },
  { id: 'confession', topic: 'Why confess to a priest?', messages: ['why tell a priest ur sins', 'just tell god'], replies: [
    { text: 'You can and should tell God directly. But Jesus gave the apostles power to forgive sins in his name, so in Confession I hear out loud that I’m forgiven. And the priest can never repeat anything he hears.', best: true, feedback: 'You used the Gospel and mentioned the seal of confession. Strong answer.' },
    { text: 'The priest forgives with his own power.', best: false, feedback: 'Not quite. The priest acts in the person of Christ. God forgives.' },
    { text: 'I don’t really go anyway.', best: false, feedback: 'Honest, and that matters. Next time you could also share why Mass is a gift.' },
  ], takeaway: 'After the Resurrection Jesus breathed on the apostles and gave them authority to forgive sins. Priests are bound by the absolute seal of confession.', roots: { scripture: ['John 20:22-23'], ccc: [1461, 1467] } },
  { id: 'bible', topic: 'Isn’t the Bible just myths?', messages: ['the bible is just old stories', 'u cant take it literally'], replies: [
    { text: 'The Bible is a library of different kinds of writing: history, poetry, letters, parables. Catholics read each part the way it was meant. That’s not the same as saying it’s made up.', best: true, feedback: 'Good. You named literary forms, which is exactly how the Church reads Scripture.' },
    { text: 'Every word is a science textbook.', best: false, feedback: 'The Church does not read Scripture as a science book. It teaches religious truth for our salvation.' },
    { text: 'Yeah it’s just stories.', best: false, feedback: 'Scripture is inspired by God and teaches truth without error for our salvation.' },
  ], takeaway: 'God is the author of Scripture through human authors. To read it well, look at what the writers meant and the kinds of writing they used.', roots: { scripture: ['2 Timothy 3:16'], ccc: [107, 110] } },
  { id: 'eucharist', topic: 'Is Communion just a symbol?', messages: ['communion is just bread', 'a symbol right?'], replies: [
    { text: 'Catholics believe it really becomes Jesus: Body, Blood, soul and divinity. In John 6 Jesus said “my flesh is true food”, and many followers left. He didn’t call them back to say it was only a symbol.', best: true, feedback: 'You quoted the Gospel and pointed to how Jesus responded.' },
    { text: 'It’s magic.', best: false, feedback: 'Not magic. It is the power of God and Christ’s own words.' },
    { text: 'I dunno, maybe.', best: false, feedback: 'This is the heart of Catholic faith. Learn John 6 and CCC 1374.' },
  ], takeaway: 'In the Eucharist Christ is truly, really and substantially present. This change is called transubstantiation.', roots: { scripture: ['John 6:53-55', '1 Corinthians 11:23-27'], ccc: [1374, 1376] } },
  { id: 'religions', topic: 'Aren’t all religions the same?', messages: ['all religions say be nice', 'so theyre all the same'], replies: [
    { text: 'Lots of religions have true and good things in them, and Catholics respect that. But they don’t all say the same thing about who God is. Christians believe Jesus is God himself who came to us.', best: true, feedback: 'Respectful and honest. You found common ground and still named what is unique.' },
    { text: 'Other religions are stupid.', best: false, feedback: 'The Church looks with respect on what is true and holy in other religions.' },
    { text: 'Yeah I guess they’re the same.', best: false, feedback: 'Being kind does not require pretending real differences don’t exist.' },
  ], takeaway: 'The Church recognises the search for God in other religions and treasures what is true in them, and also proclaims Christ, “the way, the truth and the life”.', roots: { scripture: ['John 14:6', 'Acts 17:22-28'], ccc: [843, 851] } },
];

export type YoungSaint = { id: string; name: string; years: string; feast: string; note: string };
export const YOUNG_SAINTS: YoungSaint[] = [
  { id: 'carlo-acutis', name: 'St Carlo Acutis', years: '1991–2006', feast: '12 October', note: 'Italian teenager who loved the Eucharist and computers. He built a website about Eucharistic miracles. Canonised on 7 September 2025.' },
  { id: 'pier-giorgio-frassati', name: 'St Pier Giorgio Frassati', years: '1901–1925', feast: '4 July', note: 'Student and mountaineer from Turin who quietly served the poor. His motto was “Verso l’alto” (to the heights). Canonised on 7 September 2025.' },
  { id: 'maria-goretti', name: 'St Maria Goretti', years: '1890–1902', feast: '6 July', note: 'Italian girl who forgave the young man who attacked her as she was dying. He later repented and attended her canonisation in 1950.' },
  { id: 'dominic-savio', name: 'St Dominic Savio', years: '1842–1857', feast: '9 March (6 May among Salesians)', note: 'Pupil of St John Bosco. His resolution was “Death rather than sin.” Canonised in 1954.' },
];

export type Dilemma = { id: string; title: string; situation: string; question: string; saintId: string; saintMoment: string; tryThis: string; roots: Roots };
export const DILEMMAS: Dilemma[] = [
  { id: 'gossip', title: 'The group chat', situation: 'Someone posts a screenshot mocking a classmate. Everyone is sending laughing emojis.', question: 'Do you add an emoji, stay silent, or say something?', saintId: 'carlo-acutis', saintMoment: 'Carlo was known for defending classmates who were picked on, including disabled pupils, and for befriending people others ignored.', tryThis: 'Don’t forward it. Send a private kind message to the person mocked. If you can, post “not cool” and change the subject.', roots: { scripture: ['Ephesians 4:29'], ccc: [2477] } },
  { id: 'pressure', title: 'Just this once', situation: 'At a party friends push you to try something you know is wrong.', question: 'How do you say no without losing your friends?', saintId: 'pier-giorgio-frassati', saintMoment: 'Pier Giorgio was popular and full of fun, and he never hid his faith or his standards. His friends respected him for it.', tryThis: 'Have one line ready (“Nah, I’m good”), stay near a friend who shares your values, and be ready to leave.', roots: { scripture: ['1 Timothy 4:12'], ccc: [1806] } },
  { id: 'fight', title: 'Standing up', situation: 'Two people in your year are about to fight and a crowd is filming.', question: 'What can a peacemaker actually do?', saintId: 'dominic-savio', saintMoment: 'Dominic once stepped between two boys about to fight with stones, held up a small crucifix and asked them to throw the first stone at him. They stopped.', tryThis: 'Don’t film. Get an adult. Speak calmly to whichever person you know best.', roots: { scripture: ['Matthew 5:9'], ccc: [2304] } },
  { id: 'screens', title: 'One more episode', situation: 'It’s 1am. You meant to stop gaming two hours ago.', question: 'Who is in charge: you or the screen?', saintId: 'carlo-acutis', saintMoment: 'Carlo loved video games but limited himself to about an hour a week so they would not take over his life.', tryThis: 'Set your own limit before you start, and charge your phone outside your bedroom.', roots: { scripture: ['Ephesians 5:15-16'], ccc: [1809] } },
  { id: 'forgive', title: 'When someone really hurts you', situation: 'A friend shared something you told them in confidence. You feel betrayed.', question: 'Does forgiving mean pretending it didn’t matter?', saintId: 'maria-goretti', saintMoment: 'Maria forgave the man who attacked her before she died. Years later he repented, and his life changed.', tryThis: 'Forgiveness is a choice, not a feeling. Pray for them by name. You can forgive and still set boundaries.', roots: { scripture: ['Matthew 6:14-15'], ccc: [2843] } },
  { id: 'poor', title: 'Doing good quietly', situation: 'You could help someone but nobody would ever know.', question: 'Is it still worth it?', saintId: 'pier-giorgio-frassati', saintMoment: 'Pier Giorgio gave away his money to the poor of Turin so quietly that his family only understood when crowds of poor people came to his funeral.', tryThis: 'Do one hidden good thing this week and tell no one.', roots: { scripture: ['Matthew 6:3-4'], ccc: [2447] } },
  { id: 'original', title: 'Fitting in', situation: 'You feel you have to copy everyone’s style, opinions and humour to be accepted.', question: 'Who are you when nobody is watching?', saintId: 'carlo-acutis', saintMoment: 'Carlo wrote: “All people are born as originals, but many die as photocopies.”', tryThis: 'Name one gift God gave you that’s different from your friends. Use it this week.', roots: { scripture: ['Psalm 139:14'], ccc: [357] } },
];

export type CoachQuestion = { id: string; question: string; scripts: Record<AgeBand, string>; tip: string; roots: Roots };
export const COACH: CoachQuestion[] = [
  { id: 'death', question: 'Where is Grandma now?', tip: 'Say “died”, not “went to sleep”. Gentle, true words are less frightening than vague ones.', roots: { scripture: ['John 14:2-3', 'Revelation 21:4'], ccc: [1020, 1030] }, scripts: {
    '2-4': 'Grandma’s body stopped working and she died. We miss her and it’s okay to be sad. We pray that she is with Jesus, who loves her very much.',
    '5-7': 'When someone dies, their body stops working, but the part of them that loves and thinks, their soul, lives on. We pray that Grandma is with Jesus, and one day we hope to see her again.',
    '8-11': 'Christians believe death is not the end. Grandma’s soul goes to God. We pray for her because the Church teaches that some souls are still being made ready for heaven, and our prayers help.',
    '12-14': 'We hope Grandma is with God. The Church teaches that after death we meet God, and some need purifying first, which is called purgatory. That’s why we pray for her. Your grief is love with nowhere to go, and that’s okay.',
    '15-18': 'Catholics believe in the resurrection of the body. Grandma’s soul meets God now, and at the end of time God will raise our bodies too. Praying for the dead is one of the oldest Christian practices. We grieve, but as people who have hope.',
  } },
  { id: 'suffering', question: 'Why does God let bad things happen?', tip: 'It’s fine to say “I don’t fully know.” Point to the cross: God shares our suffering.', roots: { scripture: ['Romans 8:28', 'John 11:35'], ccc: [309, 324] }, scripts: {
    '2-4': 'Sometimes sad things happen. God is always with us, and he gives us people to hug us and help us.',
    '5-7': 'God made people free to choose, and sometimes people choose wrong things. Some sad things, like illness, we don’t understand. But Jesus cried when his friend died, so he knows how we feel.',
    '8-11': 'That’s a question grown-ups ask too. God gave us freedom, and the world isn’t perfect yet. Jesus didn’t stay away from pain; he suffered on the cross. And God can bring good even out of bad things.',
    '12-14': 'The Church says there’s no quick answer. Freedom means people can do evil, and creation isn’t finished yet. What we do know is that God entered our suffering in Jesus and rose from it. We can be angry and still pray.',
    '15-18': 'The Catechism admits no single quick answer explains evil; the whole Christian faith is the answer. God allows freedom and brings greater good out of evil, as he did with the cross. Read Job with me if you like.',
  } },
  { id: 'mass', question: 'Why do we have to go to Mass?', tip: 'Talk about relationship, not rules. Point to one thing you love about Mass.', roots: { scripture: ['Luke 22:19', 'Hebrews 10:25'], ccc: [2180, 1324] }, scripts: {
    '2-4': 'Mass is Jesus’s special party for his family. We go to say thank you and to be with him.',
    '5-7': 'At Mass Jesus comes to us in a special way, in Holy Communion. Sunday is his day, because he rose on a Sunday.',
    '8-11': 'Jesus said, “Do this in memory of me.” At every Mass the Last Supper and the cross are made present, and Jesus gives us himself. That’s why Catholics keep Sunday for him.',
    '12-14': 'Love needs time together. Mass is where Jesus gives himself in the Eucharist and where we pray as one family. The Church asks us to come every Sunday because it’s that important.',
    '15-18': 'The Church calls the Eucharist the source and summit of Christian life. Mass isn’t a show to enjoy; it’s worship we offer and a gift we receive. Feelings vary week to week; the gift doesn’t.',
  } },
  { id: 'real', question: 'How do we know God is real?', tip: 'Show curiosity. Questions are part of faith, not the enemy of it.', roots: { scripture: ['Romans 1:20', 'Psalm 19:1'], ccc: [31, 36] }, scripts: {
    '2-4': 'Look at the flowers and the stars. God made them. He made you too!',
    '5-7': 'We can’t see God, like we can’t see the wind, but we can see what he does. Everything beautiful had to come from somewhere.',
    '8-11': 'People can come to know God in two ways: by thinking about the world he made, and through Jesus, who showed us exactly what God is like.',
    '12-14': 'The Church teaches we can know God exists by reason: the order of the universe, our conscience, our longing for meaning. Faith then trusts what God has revealed. Want to look at some of the arguments together?',
    '15-18': 'Thinkers like St Thomas Aquinas argued from motion, cause and order to a first cause. The Church says human reason can know God exists. Faith goes further by trusting God’s revelation in Christ. Doubt honestly; seek honestly.',
  } },
  { id: 'trinity', question: 'How can God be three and one?', tip: 'No analogy is perfect. It’s okay to call it a mystery: something true that is bigger than our minds.', roots: { scripture: ['Matthew 28:19', '2 Corinthians 13:14'], ccc: [232, 253] }, scripts: {
    '2-4': 'There is one God, and he is Father, Son and Holy Spirit. We say it when we make the Sign of the Cross.',
    '5-7': 'There is only one God, but God is three Persons: the Father, Jesus the Son, and the Holy Spirit. They love each other perfectly.',
    '8-11': 'It’s a mystery: something true that’s bigger than our minds. God isn’t three gods, and isn’t one person wearing three masks. He is one God in three Persons.',
    '12-14': 'The Trinity is the central mystery of our faith. God is love, and love needs a lover, a beloved and the love between them. Every comparison falls short, and that’s the point.',
    '15-18': 'The Church teaches one divine nature, three distinct Persons. The Creeds were carefully worded against errors that made Jesus less than God. It’s a mystery we couldn’t invent, revealed by Jesus himself.',
  } },
  { id: 'cross', question: 'Why did Jesus have to die?', tip: 'Focus on love freely given, not on a God who demands blood.', roots: { scripture: ['John 3:16', 'John 15:13'], ccc: [601, 609] }, scripts: {
    '2-4': 'Jesus loved us so much that he gave his life for us. Then he came alive again at Easter!',
    '5-7': 'Sin broke our friendship with God. Jesus loved us so much he died on the cross to fix it, and on Easter he rose again.',
    '8-11': 'Jesus chose to give his life to save us from sin and open heaven. No one took his life; he gave it out of love. The Resurrection shows love wins.',
    '12-14': 'Jesus said there is no greater love than to lay down your life for your friends. He freely took on the consequences of our sin so we could be forgiven and share his risen life.',
    '15-18': 'The Church sees the cross as Christ’s free, loving obedience that reconciles us with the Father. It fulfils the Suffering Servant of Isaiah 53. It isn’t God being cruel; it’s God being love to the end.',
  } },
  { id: 'made-up', question: 'My friend says religion is made up.', tip: 'Teach respect for the friend first. Then give one reason, not ten.', roots: { scripture: ['1 Peter 3:15'], ccc: [156, 2104] }, scripts: {
    '2-4': 'Some people don’t know Jesus yet. We can be kind to them and pray for them.',
    '5-7': 'People believe different things. We can still be good friends. We believe in Jesus, and we can tell them why if they ask.',
    '8-11': 'Jesus was a real person in history; even Roman writers mention him. Christians believe he rose from the dead, and the apostles were willing to die rather than deny it.',
    '12-14': 'Ask your friend what they mean, and listen. Then you can share why you believe: Jesus’ life in history, the witness of the apostles, and your own experience of prayer. St Peter says to give reasons “with gentleness and respect”.',
    '15-18': 'Faith isn’t blind. The Church says faith and reason work together. Look at the historical evidence for the Resurrection with them. You don’t have to win; you have to be honest and kind.',
  } },
  { id: 'confession', question: 'Why do we tell our sins to a priest?', tip: 'Share that you go too, if you can. Children copy what they see.', roots: { scripture: ['John 20:22-23'], ccc: [1461, 1467] }, scripts: {
    '2-4': 'When we do something wrong, we say sorry to God and to each other. Then we hug!',
    '5-7': 'Jesus gave priests a special job: to tell us in his name that we are forgiven. The priest never tells anyone what you said.',
    '8-11': 'After he rose, Jesus breathed on the apostles and said, “Whose sins you forgive are forgiven.” Priests continue that. You get to hear the words “I absolve you” out loud.',
    '12-14': 'Sin hurts our friendship with God and with the Church. Confession heals both. The priest acts in the person of Christ, and the seal of confession means he can never repeat anything.',
    '15-18': 'Confession is a sacrament Christ instituted (John 20). Saying sins aloud is humbling and freeing. The seal is absolute; a priest cannot break it even to save his own life.',
  } },
];

export type ZeroPrepCard = { ref: string; ask: string };
export const ADVENT_CARDS: ZeroPrepCard[] = [
  { ref: 'Mark 13:33', ask: 'Jesus says “stay awake”. What helps us remember God during a busy day?' },
  { ref: 'Isaiah 2:4-5', ask: 'Isaiah dreams of swords turned into ploughs. Where could our family make peace this week?' },
  { ref: 'Romans 13:12', ask: 'What is one “dark” habit we could swap for a “light” one?' },
  { ref: 'Matthew 24:42', ask: 'How would we live today if we knew Jesus was coming tonight?' },
  { ref: 'Isaiah 9:2', ask: 'Who do we know who is in a dark time and needs some light?' },
  { ref: 'Psalm 25:4', ask: 'What do we want God to teach us this Advent?' },
  { ref: 'Luke 21:36', ask: 'When could we fit one more short prayer into tomorrow?' },
  { ref: 'Isaiah 40:3', ask: 'If we were making a road for Jesus, what rubbish would we clear out of the way?' },
  { ref: 'Luke 3:4-6', ask: 'John the Baptist got people ready. Who could we help get ready for Christmas?' },
  { ref: 'Mark 1:4', ask: 'Is there anything we need to say sorry for before Christmas?' },
  { ref: 'Isaiah 11:1-2', ask: 'A tiny shoot grew from a stump. What small good thing is growing in our family?' },
  { ref: 'Isaiah 11:6', ask: 'Wolf and lamb live together. Who is hard for us to get along with?' },
  { ref: 'Philippians 1:9-10', ask: 'St Paul prays our love will grow. Who will we pray for tonight?' },
  { ref: 'Matthew 3:1-3', ask: 'John lived simply. What is one thing we could do without this week?' },
  { ref: 'Philippians 4:4-5', ask: 'Gaudete: rejoice! What made each of us glad today?' },
  { ref: 'Zephaniah 3:14', ask: 'God sings over his people. What song could we sing together tonight?' },
  { ref: 'Isaiah 35:4-6', ask: 'Who do we know who is afraid? What could we say to them?' },
  { ref: 'James 5:7-8', ask: 'Farmers wait patiently. What are we finding hard to wait for?' },
  { ref: 'Luke 3:10-11', ask: 'Share your coat, says John. What could we give away?' },
  { ref: 'Matthew 11:2-6', ask: 'Jesus heals and helps. Where have we seen God at work lately?' },
  { ref: 'Isaiah 61:1', ask: 'Who in our town needs good news?' },
  { ref: 'Luke 1:26-38', ask: 'Mary said yes to God. What is God asking us to say yes to?' },
  { ref: 'Luke 1:39-45', ask: 'Mary hurried to help Elizabeth. Who could we visit or call?' },
  { ref: 'Luke 1:46-49', ask: 'Mary’s song is thank you. Each person: one thank-you to God.' },
  { ref: 'Matthew 1:18-24', ask: 'Joseph trusted God in the night. When is it hard to trust?' },
  { ref: 'Isaiah 7:14', ask: 'Emmanuel means “God with us”. Where do we need God with us?' },
  { ref: 'Micah 5:2', ask: 'Little Bethlehem was chosen. Why does God choose small things?' },
  { ref: 'Luke 2:1-7', ask: 'There was no room at the inn. How can we make room for Jesus tomorrow?' },
];
export const ADVENT_DOS = [
  'Switch off the main light and sit for one minute by one lamp or candle in silence.',
  'Each person does one hidden kindness before bedtime.',
  'Say the Hail Mary together, slowly.',
  'Pass the salt and say one thing you love about the person next to you.',
  'Turn off screens for the rest of dinner.',
  'Sing or hum one Advent carol together (“O Come, O Come, Emmanuel”).',
  'Make the Sign of the Cross on each other’s foreheads as a blessing.',
];

export const LENT_CARDS: ZeroPrepCard[] = [
  { ref: 'Joel 2:12-13', ask: '“Return to me with all your heart.” What does it mean to come back to God?' },
  { ref: 'Matthew 6:1-6', ask: 'Jesus says pray and give in secret. Why does secret goodness matter?' },
  { ref: 'Matthew 6:16-18', ask: 'What are we each giving up or taking up this Lent?' },
  { ref: 'Isaiah 58:6-7', ask: 'God wants a fast that helps the hungry. Who could we help?' },
  { ref: 'Matthew 4:1-11', ask: 'Jesus was tempted too. What tempts us most?' },
  { ref: 'Mark 1:12-15', ask: '“Repent and believe.” What is one thing to turn away from?' },
  { ref: 'Matthew 4:4', ask: 'We don’t live on bread alone. What feeds our souls?' },
  { ref: 'Psalm 91:11', ask: 'God gives his angels charge over us. Thank your guardian angel tonight.' },
  { ref: 'Hebrews 4:15', ask: 'Jesus understands our weakness. Is that comforting? Why?' },
  { ref: 'Luke 11:9-10', ask: 'Ask, seek, knock. What do we want to ask God for?' },
  { ref: 'Matthew 6:9-13', ask: 'Which line of the Our Father is hardest to mean?' },
  { ref: 'Matthew 17:1-8', ask: 'The disciples saw Jesus shine. When have we felt close to God?' },
  { ref: 'Mark 9:7', ask: '“Listen to him.” When could we be quiet and listen to God?' },
  { ref: 'Genesis 12:1-4', ask: 'Abram left home trusting God. Is anything new or scary coming up for us?' },
  { ref: 'Genesis 22:1-14', ask: 'Abraham trusted God completely. What do we find hard to hand over?' },
  { ref: '2 Timothy 1:8-10', ask: 'St Paul says don’t be ashamed of the Gospel. When is it hard to say we’re Christian?' },
  { ref: 'Luke 6:36', ask: '“Be merciful.” Who needs mercy from us this week?' },
  { ref: 'Luke 6:37-38', ask: 'Don’t judge. Did we judge anyone today?' },
  { ref: 'John 4:5-14', ask: 'Jesus offers living water. What are we thirsty for?' },
  { ref: 'Exodus 17:1-7', ask: 'The people grumbled in the desert. Have we been grumbling? Swap one grumble for a thank-you.' },
  { ref: 'John 2:13-17', ask: 'Jesus cleared the Temple. What needs clearing out of our hearts?' },
  { ref: 'Luke 13:6-9', ask: 'The fig tree gets another chance. Where do we need another chance?' },
  { ref: 'Exodus 20:1-17', ask: 'Pick one commandment. How do we keep it at home?' },
  { ref: '1 Corinthians 13:4-7', ask: 'Love is patient. Where did we manage to be patient today?' },
  { ref: 'Matthew 18:21-22', ask: 'Forgive seventy times seven. Is there someone we keep needing to forgive?' },
  { ref: 'John 9:1-7', ask: 'Jesus heals the man born blind. What do we need God to help us see?' },
  { ref: 'Luke 15:11-24', ask: 'The father runs to his son. How does God welcome us back?' },
  { ref: 'John 3:16-17', ask: 'God so loved the world. Say this verse together from memory.' },
  { ref: 'Ephesians 5:8', ask: '“Live as children of light.” What does that look like at school or work?' },
  { ref: 'Luke 15:4-7', ask: 'The shepherd leaves 99 to find one. Who feels left out that we could find?' },
  { ref: 'Psalm 23:1-4', ask: 'The Lord is my shepherd. When do we need him to lead us?' },
  { ref: 'Ephesians 2:4-5', ask: 'God is rich in mercy. Thank him for one way he has been kind to us.' },
  { ref: 'John 11:25-27', ask: '“I am the resurrection and the life.” What does Jesus promise Martha?' },
  { ref: 'John 8:1-11', ask: 'Jesus doesn’t condemn the woman. How can we be gentle with people who mess up?' },
  { ref: 'John 12:24', ask: 'A seed must die to grow. What small sacrifice could grow into something good?' },
  { ref: 'Ezekiel 37:12-14', ask: 'God breathes new life. Where do we need new life?' },
  { ref: 'Isaiah 43:18-19', ask: '“I am doing a new thing.” What new start does our family need?' },
  { ref: 'Jeremiah 31:33', ask: 'God writes his law on our hearts. What does your conscience tell you?' },
  { ref: 'Hebrews 5:7-9', ask: 'Jesus prayed with tears. Is it okay to cry when we pray?' },
  { ref: 'Matthew 21:1-11', ask: 'Palm Sunday: the crowd cheered. Would we have stayed with Jesus on Friday?' },
  { ref: 'John 12:1-8', ask: 'Mary gave Jesus her best perfume. What is our best gift to him?' },
  { ref: 'John 13:36-38', ask: 'Peter promised and then failed. Has a promise been hard for us to keep?' },
  { ref: 'Matthew 26:14-16', ask: 'Judas sold out his friend for money. What tempts people to betray friends?' },
  { ref: 'John 13:1-15', ask: 'Holy Thursday: Jesus washes feet. Whose “feet” can we serve tomorrow?' },
  { ref: 'John 19:25-30', ask: 'Good Friday: Mary stayed by the cross. Keep a minute of silence together.' },
  { ref: 'Matthew 27:57-61', ask: 'Holy Saturday: the world waits. What are we waiting and hoping for?' },
];
export const LENT_DOS = [
  'Pray one Our Father slowly for someone who is suffering.',
  'Skip one treat today and put the coins aside for the poor.',
  'Each person says sorry for one thing, and the others say “I forgive you.”',
  'Eat dinner with no screens and no complaints.',
  'Fridays: no meat, and say one thank-you for Jesus’ sacrifice.',
  'Do one chore for someone else without being asked.',
  'Kneel together for one minute in silence before bed.',
];

export type MilestoneId = 'first-reconciliation' | 'first-communion' | 'confirmation';
export type Milestone = { id: MilestoneId; title: string; typicalAge: string; summary: string; guideIndex: number; steps: string[]; roots: Roots };
export const MILESTONES: Milestone[] = [
  { id: 'first-reconciliation', title: 'First Reconciliation', typicalAge: 'Usually around age 7–8', guideIndex: 8, summary: 'The Church asks children to make their first confession at the age of reason, before First Communion.', steps: [
    'Week 1 · God’s love: read Luke 15:11-24 (the forgiving father). Ask: how did the father feel?',
    'Week 2 · What sin is: talk about choices that hurt our friendship with God and others.',
    'Week 3 · Conscience: practise a simple examination of conscience at bedtime.',
    'Week 4 · The steps: walk through what happens in the confessional, including the Act of Contrition.',
    'Week 5 · Role-play: practise at home, with a parent playing the priest, without real sins.',
    'Week 6 · Celebrate: plan a small treat for after the first confession.',
  ], roots: { scripture: ['Luke 15:11-24', 'John 20:22-23'], ccc: [1457, 1422], other: ['Code of Canon Law, can. 914'] } },
  { id: 'first-communion', title: 'First Holy Communion', typicalAge: 'Usually around age 7–8', guideIndex: 9, summary: 'Children with sufficient knowledge and careful preparation receive the Eucharist for the first time, after first confession.', steps: [
    'Week 1 · The Last Supper: read Luke 22:19-20 together.',
    'Week 2 · Bread of Life: read John 6:35 and 6:51. Jesus gives us himself.',
    'Week 3 · The Mass: use the “Why do we do that?” Mass guide in this app before Sunday.',
    'Week 4 · Reverence: practise how to receive, on the tongue or in the hand, and the “Amen”.',
    'Week 5 · The fast: explain the one-hour Eucharistic fast.',
    'Week 6 · Thanksgiving: learn a short prayer to say after Communion.',
  ], roots: { scripture: ['Luke 22:19-20', 'John 6:51'], ccc: [1322, 1387], other: ['Code of Canon Law, can. 913–914'] } },
  { id: 'confirmation', title: 'Confirmation', typicalAge: 'Often between 13 and 16, depending on the diocese', guideIndex: 10, summary: 'Confirmation completes baptismal grace and strengthens the young person with the gifts of the Holy Spirit.', steps: [
    'Week 1 · Pentecost: read Acts 2:1-4. What changed in the apostles?',
    'Week 2 · The gifts: Isaiah 11:2-3. Which gift do you most need?',
    'Week 3 · Choosing a saint’s name: research two or three saints.',
    'Week 4 · Choosing a sponsor: a confirmed, practising Catholic who will walk with them.',
    'Week 5 · Owning the faith: talk through the Creed line by line.',
    'Week 6 · Mission: plan one way to serve the parish or the poor.',
  ], roots: { scripture: ['Acts 2:1-4', 'Isaiah 11:2-3'], ccc: [1285, 1303, 1307] } },
];

export const GIFT_KINDS = [
  { id: 'patience', label: 'Patience', hint: 'Waited calmly or kept their temper' },
  { id: 'help', label: 'Helping', hint: 'An extra chore without being asked' },
  { id: 'sharing', label: 'Sharing', hint: 'Shared toys, time or pocket money' },
  { id: 'kindness', label: 'Kindness', hint: 'A kind word or including someone' },
  { id: 'prayer', label: 'Prayer', hint: 'Prayed for someone else' },
  { id: 'forgiving', label: 'Forgiving', hint: 'Forgave or said sorry first' },
] as const;
export type GiftKind = (typeof GIFT_KINDS)[number]['id'];
