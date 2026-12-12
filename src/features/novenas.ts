/**
 * Nine-day family novenas, written in our own words. A novena recalls the nine days the apostles
 * prayed with Mary before Pentecost (Acts 1:14). Each day: a Scripture line, a short reflection,
 * a family intention prompt and a closing prayer. Catch-up is always fine; there are no streaks.
 */
export type NovenaDay = { day: number; title: string; ref: string; verse: string; reflection: string; intention: string; prayer: string };
export type Novena = { id: string; title: string; when: string; about: string; close: string; days: NovenaDay[] };

type Row = [string, string, string, string, string, string];

function build(id: string, title: string, when: string, about: string, close: string, rows: Row[]): Novena {
  return { id, title, when, about, close, days: rows.map((r, i) => ({ day: i + 1, title: r[0], ref: r[1], verse: r[2], reflection: r[3], intention: r[4], prayer: r[5] })) };
}

const CLOSE = 'Pray an Our Father, a Hail Mary and a Glory Be together.';

export const NOVENAS: Novena[] = [
  build('holy-spirit', 'Novena to the Holy Spirit', 'Begin on the Friday after Ascension Thursday, ending the eve of Pentecost. Lovely before Confirmation too.', 'The first novena: the apostles and Mary praying together for the Spirit Jesus promised.', CLOSE, [
    ['The promise', 'Acts 1:8', 'You will receive power when the Holy Spirit comes on you.', 'Jesus did not leave his friends alone. He promised a Helper who would stay with them for ever.', 'Who in our family needs help or comfort this week?', 'Come, Holy Spirit, fill our home with your love.'],
    ['Wisdom', 'James 1:5', 'If any of you lacks wisdom, ask God, who gives generously.', 'Wisdom helps us see what really matters, the way God sees it.', 'What big choice is someone in our family facing?', 'Holy Spirit, give us wisdom to choose what is good.'],
    ['Understanding', 'Psalm 119:34', 'Give me understanding, and I will keep your law with all my heart.', 'Understanding helps the truths of faith make sense deep inside us.', 'What question about God would we like to understand better?', 'Holy Spirit, open our minds to your truth.'],
    ['Counsel', 'Psalm 32:8', 'I will teach you and guide you in the way you should go.', 'Counsel is good advice from God, helping us know what to do next.', 'Where do we need God’s guidance right now?', 'Holy Spirit, guide our steps today.'],
    ['Fortitude', 'Philippians 4:13', 'I can do all things through him who strengthens me.', 'Fortitude is courage: doing the right thing even when it is hard or frightening.', 'Who needs courage at school, work or in illness?', 'Holy Spirit, make us brave and gentle.'],
    ['Knowledge', 'Psalm 19:1', 'The heavens tell the glory of God.', 'Knowledge helps us see God’s hand in the world he made and use things well.', 'What in creation makes us thankful today?', 'Holy Spirit, help us see you in everything.'],
    ['Piety', 'Romans 8:15', 'You received the Spirit that makes you God’s children, so we cry “Abba, Father”.', 'Piety is the warm love of a child for their Father. It makes prayer feel like home.', 'How can we make our family prayer more loving?', 'Holy Spirit, teach us to pray as God’s children.'],
    ['Wonder and awe', 'Psalm 111:10', 'The fear of the Lord is the beginning of wisdom.', 'Holy fear is not being scared. It is wonder at how great and good God is.', 'When did we last feel wonder at God?', 'Holy Spirit, fill us with wonder and love.'],
    ['The fruits of the Spirit', 'Galatians 5:22-23', 'The fruit of the Spirit is love, joy, peace, patience, kindness and more.', 'When the Spirit lives in us, good fruit grows in how we treat each other (CCC 1832).', 'Which fruit would we most like to grow as a family?', 'Holy Spirit, let your fruit grow in our home.'],
  ]),
  build('christmas', 'Christmas Novena', 'Pray from 16 to 24 December, the nine days before Christmas.', 'Getting our hearts ready to welcome Jesus, walking with the people who waited for him.', CLOSE, [
    ['The long wait', 'Isaiah 9:2', 'The people who walked in darkness have seen a great light.', 'God’s people waited a very long time for the Saviour. Waiting can be a kind of prayer.', 'What are we waiting for, and how can we wait with hope?', 'Come, Lord Jesus, be our light.'],
    ['Isaiah’s promise', 'Isaiah 7:14', 'The virgin will give birth to a son and call him Emmanuel.', 'Emmanuel means “God with us”. God did not stay far away; he came close.', 'Where do we need to know God is with us?', 'Emmanuel, stay close to our family.'],
    ['John the Baptist', 'Mark 1:3', 'Prepare the way of the Lord, make his paths straight.', 'John helped people get ready by turning away from sin. Confession is a great Advent gift.', 'Is there something we want to say sorry for before Christmas?', 'Jesus, make our hearts ready for you.'],
    ['Mary says yes', 'Luke 1:38', 'Mary says: I am the Lord’s servant.', 'Mary’s yes opened the door for Jesus to come into the world.', 'Where can we say yes to God this week?', 'Holy Mary, help us say yes like you.'],
    ['Joseph trusts', 'Matthew 1:24', 'Joseph woke up and did what the angel told him.', 'Joseph listened and acted quietly, protecting Mary and Jesus.', 'Who in our family quietly takes care of us? Let’s thank them.', 'Saint Joseph, protect our home.'],
    ['The journey', 'Luke 2:4-5', 'Joseph went up to Bethlehem with Mary, who was expecting a child.', 'Mary and Joseph travelled far and tired. Many families today are travelling or have no home.', 'Pray for refugees and families without a home.', 'Jesus, shelter all who travel tonight.'],
    ['No room', 'Luke 2:7', 'There was no room for them in the inn.', 'The busy inn had no room. Christmas can be so busy that Jesus gets squeezed out.', 'How can we make room for Jesus in our busy days?', 'Jesus, there is room for you in our home.'],
    ['The shepherds', 'Luke 2:10-11', 'Do not be afraid; I bring you good news of great joy.', 'God told the good news first to ordinary, working shepherds.', 'Who could we share Christmas joy with this year?', 'Jesus, make us bringers of joy.'],
    ['Christmas Eve', 'John 1:14', 'The Word became flesh and lived among us.', 'Tonight we remember God becoming a little baby so we could know his love (CCC 461).', 'What gift can we give Jesus tomorrow?', 'Welcome, Lord Jesus. We love you.'],
  ]),
  build('st-joseph', 'Novena to Saint Joseph', 'Pray from 10 to 18 March, before the Solemnity of Saint Joseph on 19 March.', 'Asking the protector of the Holy Family to watch over our family, our work and our home.', 'Pray an Our Father, a Hail Mary and the Prayer to Saint Joseph.', [
    ['A just man', 'Matthew 1:19', 'Joseph was a just man.', 'Joseph was fair and kind, even when he was confused and hurt.', 'Where do we need to be fair and kind at home?', 'Saint Joseph, help us be just and gentle.'],
    ['Listening in dreams', 'Matthew 1:20', 'Do not be afraid to take Mary as your wife.', 'Joseph listened to God, even in his sleep, and was not afraid.', 'What fear can we hand over to God?', 'Saint Joseph, help us listen to God.'],
    ['Guardian of Jesus', 'Luke 2:16', 'They found Mary and Joseph, and the baby lying in the manger.', 'God trusted Joseph with his own Son.', 'Pray for mums, dads, grandparents and carers.', 'Saint Joseph, guard our children.'],
    ['Flight to Egypt', 'Matthew 2:14', 'Joseph took the child and his mother by night and left for Egypt.', 'Joseph acted fast to keep his family safe in danger.', 'Pray for families who have had to flee their homes.', 'Saint Joseph, protect families in danger.'],
    ['The worker', 'Matthew 13:55', 'Is this not the carpenter’s son?', 'Joseph worked with his hands. All honest work can be offered to God (CCC 2427).', 'Pray for each person’s work or school this week.', 'Saint Joseph, bless our work.'],
    ['Home at Nazareth', 'Luke 2:51', 'Jesus went down with them to Nazareth and was obedient to them.', 'Ordinary family life in Nazareth was holy (CCC 533).', 'What ordinary job at home can we do with love?', 'Saint Joseph, make our home like Nazareth.'],
    ['Searching for Jesus', 'Luke 2:48', 'Your father and I have been searching for you anxiously.', 'Joseph knew worry. He kept searching until he found Jesus.', 'Is anyone we love far from God? Let’s pray for them.', 'Saint Joseph, lead the lost home.'],
    ['A quiet saint', 'Psalm 62:1', 'For God alone my soul waits in silence.', 'Not one word Joseph said is written down. His holiness was quiet.', 'Can we spend one minute in silence together?', 'Saint Joseph, teach us quiet prayer.'],
    ['Patron of a happy death', 'Psalm 23:4', 'Even in the darkest valley I fear no evil, for you are with me.', 'Tradition says Joseph died with Jesus and Mary beside him.', 'Pray for those who are dying and for those we miss.', 'Saint Joseph, be with all who are dying today.'],
  ]),
  build('divine-mercy', 'Divine Mercy Novena', 'Traditionally begun on Good Friday, ending the Saturday before Divine Mercy Sunday.', 'Each day brings a different group of people to the merciful heart of Jesus. Pray the Divine Mercy Chaplet if you can.', 'Pray the Divine Mercy Chaplet, or simply: Jesus, I trust in you.', [
    ['All people', 'John 3:16', 'God so loved the world that he gave his only Son.', 'Jesus’ mercy is for everyone in the whole world, with no one left out (CCC 1846).', 'Pray for the whole world.', 'Jesus, have mercy on all people.'],
    ['Priests and religious', 'Luke 10:2', 'The harvest is plentiful but the labourers are few.', 'Priests, sisters and brothers give their lives to share God’s mercy.', 'Pray for our parish priest by name.', 'Jesus, bless and strengthen our priests.'],
    ['Faithful Christians', 'John 15:9', 'Remain in my love.', 'We pray for all who try to love Jesus faithfully, that they keep going.', 'Pray for godparents and people who taught us the faith.', 'Jesus, keep us faithful.'],
    ['Those who do not yet know God', 'Acts 17:27', 'God is not far from any one of us.', 'Many people have never really heard of Jesus’ love.', 'Pray for friends or neighbours who do not know God.', 'Jesus, show your love to all who seek you.'],
    ['Separated Christians', 'John 17:21', 'That they may all be one.', 'Jesus prayed that all his followers would be united (CCC 821 hopes for this).', 'Pray for Christians of other churches we know.', 'Jesus, make all Christians one.'],
    ['The meek and little ones', 'Matthew 18:3', 'Unless you become like children you will not enter the kingdom.', 'Jesus loves the humble, gentle and small.', 'Pray for children everywhere, especially those who suffer.', 'Jesus, give us humble, trusting hearts.'],
    ['Those who spread mercy', 'Matthew 5:7', 'Blessed are the merciful, for they will receive mercy.', 'People who forgive and care for others show the face of Jesus (CCC 2447).', 'Who has shown us mercy? Let’s thank God for them.', 'Jesus, make us merciful.'],
    ['Souls in purgatory', '2 Maccabees 12:46', 'It is a holy thought to pray for the dead.', 'We pray for those who have died and are being made ready for heaven (CCC 1030-1032).', 'Name the people we miss who have died.', 'Eternal rest grant them, O Lord.'],
    ['Hearts grown cold', 'Revelation 3:20', 'I stand at the door and knock.', 'Jesus keeps knocking gently on hearts that have grown cold, even ours.', 'Pray for anyone who has drifted from faith.', 'Jesus, warm our hearts again.'],
  ]),
  build('immaculate-conception', 'Novena to Mary Immaculate', 'Pray from 29 November to 7 December, before the Immaculate Conception on 8 December.', 'Honouring Mary, kept free from sin from the first moment of her life (CCC 491), and asking her to pray for us.', 'Pray a Hail Mary and the Memorare.', [
    ['Full of grace', 'Luke 1:28', 'Hail, full of grace, the Lord is with you.', 'From the very start of her life Mary was filled with God’s grace (CCC 491).', 'Thank God for one grace he has given our family.', 'Mary Immaculate, pray for us.'],
    ['The new Eve', 'Genesis 3:15', 'God promises that the woman’s offspring will crush the serpent.', 'Long ago God promised a woman whose child would defeat evil.', 'Pray for anyone struggling with temptation.', 'Holy Mary, help us choose good.'],
    ['Mary’s yes', 'Luke 1:38', 'Let it be done to me according to your word.', 'Mary trusted God completely (CCC 494).', 'Where do we find it hard to trust God?', 'Mary, teach us to trust.'],
    ['Mary’s song', 'Luke 1:46-47', 'My soul proclaims the greatness of the Lord.', 'Mary praised God for his goodness to the humble.', 'Name three things to praise God for today.', 'Mary, help us praise God.'],
    ['Mother at the manger', 'Luke 2:19', 'Mary treasured all these things in her heart.', 'Mary kept God’s wonders in her heart and thought about them.', 'What happy memory can our family treasure?', 'Mary, teach us to treasure God’s gifts.'],
    ['Mother of sorrows', 'Luke 2:35', 'A sword will pierce your own soul too.', 'Mary knew sadness and stayed faithful.', 'Pray for anyone who is sad or grieving.', 'Mother of Sorrows, comfort the sad.'],
    ['At the foot of the cross', 'John 19:26-27', 'Jesus says to the disciple: here is your mother.', 'From the cross Jesus gave Mary to be our mother too (CCC 963).', 'Pray for mothers and those who care like mothers.', 'Mary, our mother, hold us close.'],
    ['With the apostles', 'Acts 1:14', 'They all prayed together with Mary the mother of Jesus.', 'Mary prayed with the first Church. She prays with ours too.', 'Pray for our parish family.', 'Mary, Mother of the Church, pray for us.'],
    ['Queen of heaven', 'Revelation 12:1', 'A woman clothed with the sun, crowned with twelve stars.', 'Mary already shares in Jesus’ glory and shows us where we are headed (CCC 966).', 'What do we hope heaven is like?', 'Mary, lead us to Jesus.'],
  ]),
  build('sacred-heart', 'Novena to the Sacred Heart', 'Pray in the nine days before the Solemnity of the Sacred Heart (the Friday after the Second Sunday after Pentecost), or any time in June.', 'Resting in the love of Jesus’ heart, which beats for every one of us (CCC 478).', 'Pray: Sacred Heart of Jesus, I place my trust in you.', [
    ['A heart that loves', 'John 15:9', 'As the Father has loved me, so I have loved you.', 'Jesus loves each of us with a real human heart (CCC 478).', 'Tell each person in the family one thing you love about them.', 'Sacred Heart of Jesus, we love you.'],
    ['Gentle and humble', 'Matthew 11:29', 'Learn from me, for I am gentle and humble in heart.', 'Jesus’ heart is gentle. He never pushes us away.', 'Where can we be gentler with each other?', 'Jesus, make our hearts like yours.'],
    ['Come and rest', 'Matthew 11:28', 'Come to me, all you who are weary, and I will give you rest.', 'Jesus wants to carry what is heavy for us.', 'What is making someone tired or stressed this week?', 'Jesus, give us rest in you.'],
    ['The Good Shepherd', 'John 10:11', 'I am the good shepherd; the good shepherd lays down his life for the sheep.', 'Jesus knows each of us by name and goes looking for the lost.', 'Pray for someone who feels lost or lonely.', 'Good Shepherd, find the lost.'],
    ['Mercy for sinners', 'Luke 15:20', 'While he was still far off, his father ran to him and embraced him.', 'God runs to meet us when we come back (CCC 1439 tells this story too).', 'Is there a sorry we need to say at home?', 'Jesus, thank you for always forgiving.'],
    ['Pierced for us', 'John 19:34', 'A soldier pierced his side, and blood and water flowed out.', 'The Church sees the sacraments flowing from Jesus’ open heart.', 'Thank Jesus for Baptism and the Eucharist.', 'Heart of Jesus, wounded for love, have mercy on us.'],
    ['Heart of the Eucharist', 'John 6:51', 'I am the living bread that came down from heaven.', 'Jesus gives us his whole self in Holy Communion (CCC 1374).', 'How can we prepare for Mass this Sunday?', 'Jesus in the Eucharist, we adore you.'],
    ['Loving others', 'John 13:34', 'Love one another as I have loved you.', 'A heart like Jesus’ reaches out to others (CCC 1822).', 'Plan one act of kindness for a neighbour.', 'Jesus, love others through us.'],
    ['Consecration', 'Joshua 24:15', 'As for me and my household, we will serve the Lord.', 'We give our home to the Sacred Heart and ask him to reign here.', 'Where could we place a picture of the Sacred Heart at home?', 'Sacred Heart of Jesus, reign in our home.'],
  ]),
];

export function novenaById(id: string): Novena | null {
  return NOVENAS.find((n) => n.id === id) ?? null;
}
