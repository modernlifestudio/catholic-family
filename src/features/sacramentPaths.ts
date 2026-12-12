/**
 * Sacrament preparation paths for families. Each step: a short lesson in our own words,
 * Scripture and Catechism references, a home practice idea and conversation prompts.
 * They support, never replace, the parish programme.
 */
export type PrepStep = { title: string; lesson: string; scripture: string[]; ccc: number[]; practice: string; talk: string[] };
export type SacramentPath = { id: 'baptism' | 'reconciliation' | 'communion' | 'confirmation'; title: string; forWho: string; intro: string; steps: PrepStep[] };

export const SACRAMENT_PATHS: SacramentPath[] = [
  {
    id: 'baptism',
    title: 'Baptism',
    forWho: 'Parents and godparents preparing for a baby’s Baptism, and families remembering Baptism days',
    intro: 'Baptism is the doorway to the Christian life: we are washed, made children of God and welcomed into the Church (CCC 1213).',
    steps: [
      { title: 'A new birth', lesson: 'Jesus told Nicodemus we must be born of water and the Spirit. Baptism is that new birth: God takes away original sin and makes us his children.', scripture: ['John 3:5'], ccc: [1213, 1262, 1265], practice: 'Find the family’s Baptism photos or candles and tell each child the story of their day.', talk: ['What do you think it means to be God’s child?', 'Who was at your Baptism?'] },
      { title: 'Why we baptise babies', lesson: 'The Church baptises infants because grace is a free gift, not something earned. Parents promise to raise the child in faith.', scripture: ['Acts 2:38-39'], ccc: [1250], practice: 'Parents: write down why you are asking for Baptism for your child.', talk: ['What promises will we make for our child?', 'How do we already share faith at home?'] },
      { title: 'The signs', lesson: 'Water, oil, the white garment and the lit candle all speak. Water washes and gives life; chrism marks us as belonging to Christ; the candle is the light of faith.', scripture: ['Matthew 5:14-16'], ccc: [1263, 1272], practice: 'Light a candle at home and say together: Jesus is our light.', talk: ['Which sign do you like best, and why?'] },
      { title: 'Godparents', lesson: 'Godparents help parents pass on the faith. They should be confirmed, practising Catholics who will pray for the child for life.', scripture: ['2 Timothy 1:5'], ccc: [1255], practice: 'Invite godparents to send a Baptism-day card or prayer each year.', talk: ['Who has helped your faith grow?'] },
      { title: 'One family in the Church', lesson: 'By Baptism we become members of the Church, the Body of Christ, and brothers and sisters to every Christian.', scripture: ['1 Corinthians 12:13'], ccc: [1213], practice: 'Visit the baptismal font at church and bless yourselves with holy water.', talk: ['Why do we bless ourselves with holy water as we go into church?'] },
      { title: 'Living our Baptism', lesson: 'Baptism is not a one-day event. We renew our baptismal promises every Easter and try to live as children of light.', scripture: ['Romans 6:4'], ccc: [1262], practice: 'Add each family member’s Baptism day to Our special dates and celebrate it like a birthday.', talk: ['How could we celebrate Baptism days in our family?'] },
    ],
  },
  {
    id: 'reconciliation',
    title: 'First Reconciliation',
    forWho: 'Families with a child preparing for First Confession (usually about age 7-8)',
    intro: 'In this sacrament God forgives our sins and heals our friendship with him and with others (CCC 1423).',
    steps: [
      { title: 'God is a loving Father', lesson: 'Begin with the parable of the Prodigal Son. The father runs to meet his son. Confession is about God’s mercy before it is about our sins.', scripture: ['Luke 15:11-24'], ccc: [1423, 1846], practice: 'Read the story together and act out the father running to hug his son.', talk: ['How did the son feel walking home? How did he feel after the hug?'] },
      { title: 'What is sin?', lesson: 'Sin is freely choosing what we know goes against God’s love, which hurts our friendship with God and others. Mistakes and accidents are not sins.', scripture: ['1 John 1:8-9'], ccc: [1847], practice: 'Sort a few examples into “accident” and “choice” together.', talk: ['What is the difference between an accident and a choice?'] },
      { title: 'Looking at our hearts', lesson: 'An examination of conscience is a gentle look back with Jesus, using the Ten Commandments or the Great Commandment.', scripture: ['Mark 12:30-31'], ccc: [1454], practice: 'Use the app’s Getting ready for Confession page together, quietly.', talk: ['When is it easy to be kind? When is it hard?'] },
      { title: 'Being truly sorry', lesson: 'Contrition means being sorry because we love God, and wanting to do better. Learn the simple Act of Contrition by heart.', scripture: ['Psalm 51:10'], ccc: [1451, 1452], practice: 'Pray the Act of Contrition each night this week.', talk: ['How do we show we are sorry at home?'] },
      { title: 'What happens in Confession', lesson: 'We greet the priest, make the Sign of the Cross, say our sins, listen to his advice, receive a penance, pray an act of contrition and hear the words of absolution.', scripture: ['John 20:22-23'], ccc: [1450, 1456], practice: 'Practise the steps at home with a parent playing the priest. Explain that the priest can never tell anyone what is said (the seal, CCC 1467).', talk: ['What feels exciting or worrying about going?'] },
      { title: 'Peace and celebration', lesson: 'After Confession we do our penance and celebrate. Heaven rejoices over one sinner who repents.', scripture: ['Luke 15:7'], ccc: [1460], practice: 'Plan a small family treat for the day of First Reconciliation.', talk: ['How do you think God feels when we come back to him?'] },
    ],
  },
  {
    id: 'communion',
    title: 'First Holy Communion',
    forWho: 'Families with a child preparing for First Holy Communion',
    intro: 'The Eucharist is the source and summit of the Christian life: Jesus himself, truly present (CCC 1324, 1374).',
    steps: [
      { title: 'Jesus feeds his people', lesson: 'From manna in the desert to the loaves and fish, God feeds his people. Jesus says he is the Bread of Life.', scripture: ['John 6:35', 'Exodus 16:15'], ccc: [1324], practice: 'Bake bread together and talk about why bread matters.', talk: ['What do we need food for? What does our soul need?'] },
      { title: 'The Last Supper', lesson: 'On the night before he died, Jesus took bread and wine and gave them to his friends as his Body and Blood, and told them to do this in memory of him.', scripture: ['Luke 22:19-20'], ccc: [1366, 1367], practice: 'Read the Last Supper and look for it in a picture or stained glass at church.', talk: ['Why do you think Jesus chose a meal?'] },
      { title: 'Really Jesus', lesson: 'At the consecration the bread and wine become the Body and Blood of Jesus, though they still look like bread and wine. The Church calls this transubstantiation.', scripture: ['John 6:51'], ccc: [1374, 1376], practice: 'Visit the church to spend two quiet minutes before the tabernacle.', talk: ['How can we show respect to Jesus in the tabernacle?'] },
      { title: 'The Mass, step by step', lesson: 'The Mass has two great parts: the Liturgy of the Word, where God speaks, and the Liturgy of the Eucharist, where Jesus gives himself.', scripture: ['Luke 24:30-32'], ccc: [1346, 1348], practice: 'Use Mass mode in the app together this Sunday.', talk: ['Which part of Mass do you understand best? Which is a mystery?'] },
      { title: 'Receiving well', lesson: 'We fast for one hour before Communion, come with a clean heart, bow, say Amen, and receive on the tongue or in the hand. Afterwards we talk to Jesus in our heart.', scripture: ['1 Corinthians 11:27-28'], ccc: [1387, 1378], practice: 'Practise walking up, bowing and saying Amen at home.', talk: ['What will you say to Jesus after your First Communion?'] },
      { title: 'Every Sunday after', lesson: 'First Communion is the first of many. Sunday Mass keeps us close to Jesus all our lives.', scripture: ['Acts 2:42'], ccc: [2177], practice: 'Choose a family Sunday habit, such as breakfast together after Mass.', talk: ['How can we make Sundays special as a family?'] },
    ],
  },
  {
    id: 'confirmation',
    title: 'Confirmation',
    forWho: 'Families with a young person preparing for Confirmation',
    intro: 'Confirmation completes Baptism, giving the strength of the Holy Spirit to live and share the faith (CCC 1285, 1304).',
    steps: [
      { title: 'Who is the Holy Spirit?', lesson: 'The Holy Spirit is the third Person of the Trinity, the love of the Father and Son, who Jesus promised would guide us.', scripture: ['John 14:26'], ccc: [233, 692], practice: 'Pray Come, Holy Spirit together each day this week.', talk: ['When have you felt guided or strengthened?'] },
      { title: 'Pentecost', lesson: 'At Pentecost the Spirit came on the apostles like wind and fire and they went out boldly. Confirmation is our Pentecost.', scripture: ['Acts 2:1-4'], ccc: [731, 1285], practice: 'Read Acts 2 together and talk about what changed in the apostles.', talk: ['What would being bold for your faith look like at school?'] },
      { title: 'Seven gifts', lesson: 'Wisdom, understanding, counsel, fortitude, knowledge, piety and fear of the Lord make us open to the Spirit’s guidance.', scripture: ['Isaiah 11:2-3'], ccc: [1830, 1831], practice: 'Each person picks the gift they most need and prays for it.', talk: ['Which gift do you think you most need right now, and why?'] },
      { title: 'Choosing a name and a sponsor', lesson: 'The candidate chooses a saint’s name as a model and friend, and a sponsor who will support them in faith.', scripture: ['Hebrews 12:1'], ccc: [1304], practice: 'Browse the Saints together and shortlist three names.', talk: ['What do you admire in the saint you are drawn to?'] },
      { title: 'The anointing', lesson: 'The bishop lays hands and anoints the forehead with chrism, saying: be sealed with the gift of the Holy Spirit. The seal marks us as Christ’s for ever.', scripture: ['2 Corinthians 1:21-22'], ccc: [1304], practice: 'Look at the holy oils at church if they are displayed, or ask the parish to see them.', talk: ['What does it mean to belong to Christ for ever?'] },
      { title: 'Living as a witness', lesson: 'The Spirit’s fruit shows in how we live: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control. Confirmed Christians serve.', scripture: ['Galatians 5:22-23'], ccc: [1832], practice: 'Plan one act of service as a family before Confirmation day.', talk: ['How could you use your gifts to serve the parish or your school?'] },
    ],
  },
];

export function sacramentPathById(id: string): SacramentPath | null {
  return SACRAMENT_PATHS.find((p) => p.id === id) ?? null;
}
