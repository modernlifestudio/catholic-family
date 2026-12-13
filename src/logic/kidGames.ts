import type { AgeBand } from '../content/types';
import { shuffle, type Rng } from './games';

/**
 * Build 20: bigger, curated pools for every picture game, so children do not meet the same round
 * again after two or three plays. Every entry is written for its age: short words for 2–4,
 * one clear sentence for 5–7, a fuller step for 8–11.
 */

export type SaintSymbol = { id: string; saint: string; picture: string; word: string; why: string };

/** Saint-and-symbol pairs for Saint Match (ages 2–4 and 5–7). Words are 1–3 long; each "why" is one short line. */
export const SAINT_SYMBOLS: SaintSymbol[] = [
  { id: 'francis', saint: 'St Francis', picture: '🐦', word: 'Birds', why: 'He loved God’s animals and called them brothers and sisters.' },
  { id: 'nicholas', saint: 'St Nicholas', picture: '🎁', word: 'Gifts', why: 'He gave secret gifts to children in need.' },
  { id: 'patrick', saint: 'St Patrick', picture: '☘️', word: 'Shamrock', why: 'He used a shamrock to explain the Holy Trinity.' },
  { id: 'peter', saint: 'St Peter', picture: '🔑', word: 'Keys', why: 'Jesus gave Peter the keys of the Kingdom.' },
  { id: 'joseph', saint: 'St Joseph', picture: '🔨', word: 'Hammer', why: 'He was a carpenter who looked after Jesus.' },
  { id: 'therese', saint: 'St Thérèse', picture: '🌹', word: 'Roses', why: 'She promised to let fall a shower of roses.' },
  { id: 'andrew', saint: 'St Andrew', picture: '🐟', word: 'Fish', why: 'He was a fisherman who followed Jesus.' },
  { id: 'cecilia', saint: 'St Cecilia', picture: '🎵', word: 'Music', why: 'She sang to God in her heart.' },
  { id: 'anthony', saint: 'St Anthony', picture: '🔍', word: 'Lost things', why: 'People ask his help to find lost things.' },
  { id: 'george', saint: 'St George', picture: '🐉', word: 'Dragon', why: 'Old stories show him bravely facing a dragon.' },
  { id: 'mary', saint: 'Mother Mary', picture: '💙', word: 'Blue', why: 'Mary is often shown wearing a blue mantle.' },
  { id: 'michael', saint: 'St Michael', picture: '🪽', word: 'Angel wings', why: 'He is the archangel who protects God’s people.' },
  { id: 'gabriel', saint: 'St Gabriel', picture: '📣', word: 'Good news', why: 'He brought Mary the good news about Jesus.' },
  { id: 'raphael', saint: 'St Raphael', picture: '🧭', word: 'Journeys', why: 'He guided young Tobias on a long journey.' },
  { id: 'bernadette', saint: 'St Bernadette', picture: '💧', word: 'Spring water', why: 'At Lourdes, Mary showed her a spring of water.' },
  { id: 'lucy', saint: 'St Lucy', picture: '🕯️', word: 'Candles', why: 'Her name means light, and her feast is in dark December.' },
  { id: 'benedict', saint: 'St Benedict', picture: '📖', word: 'Rule book', why: 'He wrote a rule to help monks pray and work.' },
  { id: 'jerome', saint: 'St Jerome', picture: '🦁', word: 'Lion', why: 'A story says he helped a lion with a sore paw.' },
  { id: 'john-baptist', saint: 'John the Baptist', picture: '🐚', word: 'Shell', why: 'He baptised people in the River Jordan.' },
  { id: 'matthew', saint: 'St Matthew', picture: '💰', word: 'Coins', why: 'He collected taxes until Jesus called him.' },
  { id: 'luke', saint: 'St Luke', picture: '🐂', word: 'Ox', why: 'His Gospel’s symbol is a strong ox.' },
  { id: 'john', saint: 'St John', picture: '🦅', word: 'Eagle', why: 'His Gospel’s symbol is an eagle flying high.' },
  { id: 'isidore', saint: 'St Isidore', picture: '🌾', word: 'Farming', why: 'He was a farmer who prayed while he worked.' },
  { id: 'christopher', saint: 'St Christopher', picture: '🧳', word: 'Travellers', why: 'A story says he carried a child across a river.' },
  { id: 'kateri', saint: 'St Kateri', picture: '🐢', word: 'Turtle', why: 'She belonged to the Turtle Clan and loved God’s world.' },
  { id: 'martin', saint: 'St Martin', picture: '🧹', word: 'Broom', why: 'He swept floors and cared for the sick.' },
  { id: 'elizabeth', saint: 'St Elizabeth', picture: '🍞', word: 'Bread', why: 'She gave bread to people who were hungry.' },
  { id: 'joan', saint: 'St Joan', picture: '🛡️', word: 'Shield', why: 'She bravely followed God’s call.' },
  { id: 'anne', saint: 'St Anne', picture: '👵', word: 'Grandma', why: 'She was Mary’s mother and Jesus’ grandmother.' },
  { id: 'columba', saint: 'St Columba', picture: '🕊️', word: 'Dove', why: 'His name means dove. He sailed to Iona.' },
  { id: 'dominic', saint: 'St Dominic', picture: '📿', word: 'Rosary', why: 'He helped families learn to pray with beads.' },
  { id: 'cuthbert', saint: 'St Cuthbert', picture: '🦦', word: 'Otters', why: 'A story says otters warmed his feet after he prayed.' },
  { id: 'brigid', saint: 'St Brigid', picture: '🌿', word: 'Rushes', why: 'Brigid’s cross is woven from rushes.' },
  { id: 'john-bosco', saint: 'St John Bosco', picture: '🤹', word: 'Juggling', why: 'He juggled and played games to teach boys about God.' },
];

export type PictureStep = { picture: string; text: string };
export type StoryPuzzle = { id: string; title: string; ref: string; steps: PictureStep[] };

/** Story Order for ages 5–7: 4 steps, one sentence of 12 words or fewer each. */
export const STORY_ORDER_5_7: StoryPuzzle[] = [
  { id: 'creation', title: 'God makes the world', ref: 'Genesis 1', steps: [
    { picture: '🌑', text: 'In the beginning, everything was dark and empty.' },
    { picture: '☀️', text: 'God said, “Let there be light,” and there was light.' },
    { picture: '🌳', text: 'God made the land, the sea, plants and trees.' },
    { picture: '👫', text: 'Last of all, God made people and called it very good.' } ] },
  { id: 'noah', title: 'Noah and the ark', ref: 'Genesis 6–9', steps: [
    { picture: '🔨', text: 'God told Noah to build a huge ark.' },
    { picture: '🦒', text: 'The animals went into the ark, two by two.' },
    { picture: '🌧️', text: 'It rained for forty days and forty nights.' },
    { picture: '🌈', text: 'God put a rainbow in the sky as a promise.' } ] },
  { id: 'abraham', title: 'God’s promise to Abraham', ref: 'Genesis 12–21', steps: [
    { picture: '🏕️', text: 'God asked Abraham to leave home for a new land.' },
    { picture: '✨', text: 'God promised him a family as many as the stars.' },
    { picture: '⏳', text: 'Abraham and Sarah waited a very long time.' },
    { picture: '👶', text: 'At last, baby Isaac was born.' } ] },
  { id: 'joseph', title: 'Joseph and his brothers', ref: 'Genesis 37–45', steps: [
    { picture: '🧥', text: 'Jacob gave Joseph a coat of many colours.' },
    { picture: '😠', text: 'His jealous brothers sold him far away.' },
    { picture: '🌾', text: 'In Egypt, Joseph stored grain for a hungry land.' },
    { picture: '🤗', text: 'Joseph forgave his brothers and fed his family.' } ] },
  { id: 'baby-moses', title: 'Baby Moses', ref: 'Exodus 2', steps: [
    { picture: '🧺', text: 'Moses’ mother hid him in a basket by the river.' },
    { picture: '👀', text: 'His sister Miriam watched from the reeds.' },
    { picture: '👸', text: 'Pharaoh’s daughter found the baby and loved him.' },
    { picture: '🏛️', text: 'Moses grew up safely in the palace.' } ] },
  { id: 'red-sea', title: 'Crossing the Red Sea', ref: 'Exodus 14–15', steps: [
    { picture: '🏃', text: 'God’s people hurried out of Egypt.' },
    { picture: '🌊', text: 'They came to the edge of the Red Sea.' },
    { picture: '🌬️', text: 'God parted the water with a strong wind.' },
    { picture: '🎶', text: 'Everyone crossed safely and sang praise to God.' } ] },
  { id: 'david', title: 'David and Goliath', ref: '1 Samuel 17', steps: [
    { picture: '🐑', text: 'David was a young shepherd who trusted God.' },
    { picture: '🛡️', text: 'A giant called Goliath frightened the whole army.' },
    { picture: '🪨', text: 'David picked five smooth stones from a stream.' },
    { picture: '🎉', text: 'With God’s help, one small stone won the day.' } ] },
  { id: 'daniel', title: 'Daniel and the lions', ref: 'Daniel 6', steps: [
    { picture: '🙏', text: 'Daniel prayed to God three times every day.' },
    { picture: '📜', text: 'The king made a law against praying.' },
    { picture: '🦁', text: 'Daniel was thrown into a den of lions.' },
    { picture: '🌅', text: 'In the morning, God had kept him safe.' } ] },
  { id: 'jonah', title: 'Jonah and the big fish', ref: 'Jonah 1–3', steps: [
    { picture: '⛵', text: 'Jonah sailed away instead of doing what God asked.' },
    { picture: '🌊', text: 'A great storm shook the boat.' },
    { picture: '🐋', text: 'A big fish swallowed Jonah.' },
    { picture: '🏙️', text: 'Jonah went to Nineveh and shared God’s message.' } ] },
  { id: 'annunciation', title: 'The angel visits Mary', ref: 'Luke 1', steps: [
    { picture: '👼', text: 'The angel Gabriel came to Mary.' },
    { picture: '💬', text: 'He said she would be the mother of Jesus.' },
    { picture: '🙏', text: 'Mary said, “Let it be done to me.”' },
    { picture: '🏡', text: 'Mary hurried to visit her cousin Elizabeth.' } ] },
  { id: 'nativity', title: 'Jesus is born', ref: 'Luke 2', steps: [
    { picture: '🫏', text: 'Mary and Joseph travelled to Bethlehem.' },
    { picture: '🏚️', text: 'There was no room for them at the inn.' },
    { picture: '👶', text: 'Jesus was born and laid in a manger.' },
    { picture: '🐑', text: 'Shepherds came to worship the new baby.' } ] },
  { id: 'wise-men', title: 'The Wise Men', ref: 'Matthew 2', steps: [
    { picture: '⭐', text: 'Wise Men saw a bright new star.' },
    { picture: '🐪', text: 'They followed the star for many miles.' },
    { picture: '🏠', text: 'The star stopped over the house where Jesus was.' },
    { picture: '🎁', text: 'They gave gold, frankincense and myrrh.' } ] },
  { id: 'temple', title: 'Jesus in the Temple', ref: 'Luke 2:41–52', steps: [
    { picture: '🚶', text: 'Jesus went to Jerusalem with Mary and Joseph.' },
    { picture: '😟', text: 'On the way home, they could not find Him.' },
    { picture: '📜', text: 'They found Him in the Temple, asking questions.' },
    { picture: '🏡', text: 'Jesus went home and obeyed His parents.' } ] },
  { id: 'baptism', title: 'Jesus is baptised', ref: 'Matthew 3', steps: [
    { picture: '🏞️', text: 'John was baptising people in the River Jordan.' },
    { picture: '🚶', text: 'Jesus came and asked to be baptised.' },
    { picture: '💧', text: 'John baptised Jesus in the water.' },
    { picture: '🕊️', text: 'The Spirit came like a dove, and God spoke.' } ] },
  { id: 'cana', title: 'The wedding at Cana', ref: 'John 2', steps: [
    { picture: '🎊', text: 'Jesus and Mary went to a wedding.' },
    { picture: '🏺', text: 'The wine ran out.' },
    { picture: '🗣️', text: 'Mary said, “Do whatever He tells you.”' },
    { picture: '🍷', text: 'Jesus turned water into the best wine.' } ] },
  { id: 'storm', title: 'Jesus calms the storm', ref: 'Mark 4', steps: [
    { picture: '🚣', text: 'Jesus and His friends sailed across the lake.' },
    { picture: '😴', text: 'Jesus fell asleep in the boat.' },
    { picture: '🌊', text: 'A wild storm frightened the disciples.' },
    { picture: '😌', text: 'Jesus said, “Be still,” and all was calm.' } ] },
  { id: 'loaves', title: 'Bread for five thousand', ref: 'John 6', steps: [
    { picture: '👥', text: 'A huge crowd followed Jesus all day.' },
    { picture: '🧺', text: 'A boy shared five loaves and two fish.' },
    { picture: '🙏', text: 'Jesus gave thanks and broke the bread.' },
    { picture: '😋', text: 'Everyone ate, and twelve baskets were left over.' } ] },
  { id: 'samaritan', title: 'The Good Samaritan', ref: 'Luke 10', steps: [
    { picture: '🚶', text: 'A man was travelling down a lonely road.' },
    { picture: '🤕', text: 'Robbers hurt him and left him there.' },
    { picture: '🙈', text: 'A priest and a Levite walked past.' },
    { picture: '🫶', text: 'A Samaritan stopped, helped him and paid for his care.' } ] },
  { id: 'lost-sheep', title: 'The lost sheep', ref: 'Luke 15', steps: [
    { picture: '🐑', text: 'A shepherd had one hundred sheep.' },
    { picture: '❓', text: 'One little sheep wandered away and got lost.' },
    { picture: '🔦', text: 'The shepherd searched until he found it.' },
    { picture: '🎉', text: 'He carried it home and called his friends to celebrate.' } ] },
  { id: 'prodigal', title: 'The forgiving father', ref: 'Luke 15', steps: [
    { picture: '💰', text: 'A young son took his share of money and left.' },
    { picture: '🐖', text: 'He spent it all and ended up feeding pigs.' },
    { picture: '🚶', text: 'He decided to go home and say sorry.' },
    { picture: '🤗', text: 'His father ran to hug him and welcomed him home.' } ] },
  { id: 'zacchaeus', title: 'Zacchaeus', ref: 'Luke 19', steps: [
    { picture: '🌳', text: 'Zacchaeus climbed a tree to see Jesus.' },
    { picture: '👋', text: 'Jesus said, “Come down, I am coming to your house.”' },
    { picture: '🍽️', text: 'Jesus ate a meal with Zacchaeus.' },
    { picture: '💛', text: 'Zacchaeus promised to pay back four times what he took.' } ] },
  { id: 'holy-week', title: 'Holy Week and Easter', ref: 'Matthew 21–28', steps: [
    { picture: '🌿', text: 'People waved palms as Jesus rode into Jerusalem.' },
    { picture: '🍞', text: 'Jesus shared the Last Supper with His friends.' },
    { picture: '✝️', text: 'Jesus died on the cross for us.' },
    { picture: '🌅', text: 'On Easter morning, Jesus rose from the dead.' } ] },
  { id: 'emmaus', title: 'The road to Emmaus', ref: 'Luke 24', steps: [
    { picture: '🚶', text: 'Two sad friends walked to a village called Emmaus.' },
    { picture: '🧔', text: 'Jesus walked with them, but they did not know Him.' },
    { picture: '🍞', text: 'He broke the bread, and they recognised Him.' },
    { picture: '🏃', text: 'They ran back to tell the others.' } ] },
  { id: 'pentecost', title: 'Pentecost', ref: 'Acts 2', steps: [
    { picture: '🙏', text: 'Mary and the apostles prayed together.' },
    { picture: '🌬️', text: 'A sound like a mighty wind filled the house.' },
    { picture: '🔥', text: 'Tongues of fire rested on each of them.' },
    { picture: '🗣️', text: 'Peter told the crowd all about Jesus.' } ] },
  { id: 'saul', title: 'Saul meets Jesus', ref: 'Acts 9', steps: [
    { picture: '🛣️', text: 'Saul was on the road to Damascus.' },
    { picture: '💡', text: 'A bright light from heaven shone around him.' },
    { picture: '🗣️', text: 'Jesus spoke to him, and Saul could not see.' },
    { picture: '👀', text: 'Ananias prayed, and Saul could see again.' } ] },
];

/** Story Order for ages 8–11: 5 steps, Bible and saint stories, each step 16 words or fewer. */
export const STORY_ORDER_8_11: StoryPuzzle[] = [
  { id: 'joseph', title: 'Joseph in Egypt', ref: 'Genesis 37–45', steps: [
    { picture: '💭', text: 'Joseph dreams that his family will one day bow down to him.' },
    { picture: '🪙', text: 'His jealous brothers sell him to traders heading for Egypt.' },
    { picture: '⛓️', text: 'In prison, Joseph explains the dreams of two of Pharaoh’s servants.' },
    { picture: '👑', text: 'Pharaoh puts Joseph in charge of storing grain before the famine.' },
    { picture: '🤗', text: 'His brothers come for food, and Joseph forgives them.' } ] },
  { id: 'exodus', title: 'Moses and the Exodus', ref: 'Exodus 3–20', steps: [
    { picture: '🔥', text: 'God speaks to Moses from a bush that burns but is not burnt up.' },
    { picture: '🐸', text: 'Pharaoh refuses to free the people, and plagues strike Egypt.' },
    { picture: '🐑', text: 'The Israelites eat the first Passover meal.' },
    { picture: '🌊', text: 'God opens a path through the Red Sea.' },
    { picture: '📜', text: 'At Mount Sinai, God gives Moses the Ten Commandments.' } ] },
  { id: 'ruth', title: 'Ruth’s loyalty', ref: 'Ruth 1–4', steps: [
    { picture: '😢', text: 'Naomi loses her husband and both of her sons.' },
    { picture: '🤝', text: 'Ruth says, “Your people shall be my people, and your God my God.”' },
    { picture: '🌾', text: 'Ruth gathers leftover grain in the field of Boaz.' },
    { picture: '💍', text: 'Boaz marries Ruth and takes care of Naomi too.' },
    { picture: '👑', text: 'Their great-grandson is David, who becomes king.' } ] },
  { id: 'samuel', title: 'God calls Samuel', ref: '1 Samuel 1–3', steps: [
    { picture: '🙏', text: 'Hannah prays in the Temple for a child.' },
    { picture: '👶', text: 'Samuel is born, and Hannah brings him to serve with Eli.' },
    { picture: '🌙', text: 'One night, Samuel hears a voice calling his name.' },
    { picture: '🏃', text: 'Twice he runs to Eli, who has not called him.' },
    { picture: '👂', text: 'Samuel answers, “Speak, Lord, your servant is listening.”' } ] },
  { id: 'david', title: 'David becomes king', ref: '1 Samuel 16 – 2 Samuel 5', steps: [
    { picture: '🫗', text: 'Samuel anoints the shepherd boy David with oil.' },
    { picture: '🎶', text: 'David plays the harp to calm King Saul.' },
    { picture: '🪨', text: 'David defeats Goliath with a sling and a stone.' },
    { picture: '🕳️', text: 'In a cave, David spares Saul’s life.' },
    { picture: '👑', text: 'David is crowned king over all Israel.' } ] },
  { id: 'elijah', title: 'Elijah on Mount Carmel', ref: '1 Kings 17–18', steps: [
    { picture: '🐦', text: 'During a drought, ravens bring Elijah food.' },
    { picture: '🫙', text: 'A widow’s flour and oil do not run out while she shares them.' },
    { picture: '⛰️', text: 'Elijah challenges the prophets of Baal on Mount Carmel.' },
    { picture: '🔥', text: 'Fire from heaven burns up Elijah’s offering.' },
    { picture: '🌧️', text: 'At last, rain falls and the drought ends.' } ] },
  { id: 'esther', title: 'Queen Esther', ref: 'Esther 2–8', steps: [
    { picture: '👑', text: 'Esther is chosen as queen of Persia.' },
    { picture: '📜', text: 'Haman plots to destroy all of Esther’s people.' },
    { picture: '🙏', text: 'Mordecai asks Esther to help, and the people fast and pray.' },
    { picture: '🚪', text: 'Esther risks her life to go to the king uninvited.' },
    { picture: '🎉', text: 'Her people are saved, and the plot fails.' } ] },
  { id: 'daniel', title: 'Daniel in the lions’ den', ref: 'Daniel 6', steps: [
    { picture: '🏛️', text: 'King Darius makes Daniel one of his most trusted leaders.' },
    { picture: '📜', text: 'Jealous officials trick the king into banning prayer.' },
    { picture: '🙏', text: 'Daniel keeps praying at his open window.' },
    { picture: '🦁', text: 'Daniel is thrown into the lions’ den overnight.' },
    { picture: '🌅', text: 'At dawn the king finds Daniel safe and praises God.' } ] },
  { id: 'jonah', title: 'Jonah’s second chance', ref: 'Jonah 1–3', steps: [
    { picture: '🗺️', text: 'God sends Jonah to Nineveh, but he boards a ship the other way.' },
    { picture: '🌊', text: 'A storm hits, and the sailors throw Jonah overboard.' },
    { picture: '🐋', text: 'A great fish swallows Jonah for three days and nights.' },
    { picture: '🙏', text: 'Jonah prays, and the fish spits him onto dry land.' },
    { picture: '🏙️', text: 'Jonah preaches in Nineveh, and the city turns back to God.' } ] },
  { id: 'visitation', title: 'Mary says yes', ref: 'Luke 1', steps: [
    { picture: '👼', text: 'The angel Gabriel greets Mary in Nazareth.' },
    { picture: '🙏', text: 'Mary says, “Let it be done to me according to your word.”' },
    { picture: '🛣️', text: 'Mary travels to the hill country to visit Elizabeth.' },
    { picture: '👶', text: 'The baby John leaps for joy inside Elizabeth.' },
    { picture: '🎶', text: 'Mary sings the Magnificat: “My soul proclaims the greatness of the Lord.”' } ] },
  { id: 'nativity', title: 'From Bethlehem to the Temple', ref: 'Luke 2', steps: [
    { picture: '📜', text: 'A census sends Joseph and Mary to Bethlehem.' },
    { picture: '👶', text: 'Jesus is born and laid in a manger.' },
    { picture: '👼', text: 'Angels announce the good news to shepherds.' },
    { picture: '🐑', text: 'The shepherds hurry to find the baby.' },
    { picture: '🕯️', text: 'In the Temple, Simeon holds Jesus and praises God.' } ] },
  { id: 'ministry', title: 'Jesus begins His mission', ref: 'Matthew 3–8', steps: [
    { picture: '💧', text: 'Jesus is baptised by John in the Jordan.' },
    { picture: '🏜️', text: 'Jesus fasts for forty days in the desert and resists temptation.' },
    { picture: '🎣', text: 'Jesus calls the fishermen: “Follow me.”' },
    { picture: '⛰️', text: 'On a mountain, Jesus teaches the Beatitudes.' },
    { picture: '🤲', text: 'Coming down, Jesus heals a man with leprosy.' } ] },
  { id: 'jairus', title: 'Jairus’s daughter', ref: 'Mark 5', steps: [
    { picture: '🙇', text: 'Jairus begs Jesus to come and heal his dying daughter.' },
    { picture: '🧥', text: 'On the way, a woman touches Jesus’ cloak and is healed.' },
    { picture: '📨', text: 'Messengers say the girl has died.' },
    { picture: '💬', text: 'Jesus says, “Do not be afraid; only believe.”' },
    { picture: '🌸', text: 'Jesus takes her hand and says, “Little girl, get up.”' } ] },
  { id: 'water', title: 'Bread and the storm', ref: 'Matthew 14', steps: [
    { picture: '👥', text: 'A great crowd follows Jesus to a lonely place.' },
    { picture: '🍞', text: 'Jesus feeds five thousand with five loaves and two fish.' },
    { picture: '🧺', text: 'Twelve baskets of leftovers are gathered.' },
    { picture: '🌊', text: 'That night, Jesus walks on the water towards the boat.' },
    { picture: '🤝', text: 'Peter begins to sink, and Jesus catches him.' } ] },
  { id: 'lazarus', title: 'Lazarus', ref: 'John 11', steps: [
    { picture: '🤒', text: 'Martha and Mary send word that their brother Lazarus is ill.' },
    { picture: '⏳', text: 'Jesus waits two more days before setting out.' },
    { picture: '🪦', text: 'Lazarus has been in the tomb for four days.' },
    { picture: '😢', text: 'Jesus weeps with His friends.' },
    { picture: '🚪', text: 'Jesus calls, “Lazarus, come out!” and he walks out alive.' } ] },
  { id: 'prodigal', title: 'The prodigal son', ref: 'Luke 15', steps: [
    { picture: '💰', text: 'A younger son asks for his inheritance and leaves home.' },
    { picture: '🎲', text: 'He wastes it all in a distant country.' },
    { picture: '🐖', text: 'Hungry, he feeds pigs and longs for their food.' },
    { picture: '🚶', text: 'He returns home, ready to ask to be a servant.' },
    { picture: '🎉', text: 'His father runs to meet him and throws a feast.' } ] },
  { id: 'holy-week', title: 'Holy Week', ref: 'Matthew 21–28', steps: [
    { picture: '🌿', text: 'Crowds wave palms as Jesus enters Jerusalem.' },
    { picture: '🍞', text: 'At the Last Supper, Jesus gives us the Eucharist.' },
    { picture: '🌳', text: 'Jesus prays in the Garden of Gethsemane and is arrested.' },
    { picture: '✝️', text: 'Jesus is crucified and laid in the tomb.' },
    { picture: '🌅', text: 'On the third day, Jesus rises from the dead.' } ] },
  { id: 'peter', title: 'Peter is forgiven', ref: 'Mark 14; John 21', steps: [
    { picture: '🗣️', text: 'Peter promises he will never leave Jesus.' },
    { picture: '⛓️', text: 'Jesus is arrested in the garden.' },
    { picture: '🔥', text: 'By a fire, Peter denies knowing Jesus three times.' },
    { picture: '🐓', text: 'The cock crows, and Peter weeps.' },
    { picture: '🌊', text: 'After Easter, Jesus asks Peter three times, “Do you love me?”' } ] },
  { id: 'easter', title: 'From Easter to the Ascension', ref: 'John 20; Acts 1', steps: [
    { picture: '🪨', text: 'The women find the stone rolled away and the tomb empty.' },
    { picture: '🌷', text: 'Jesus speaks to Mary Magdalene in the garden.' },
    { picture: '🤔', text: 'Thomas says he will not believe unless he sees.' },
    { picture: '✋', text: 'Thomas sees Jesus’ wounds and says, “My Lord and my God!”' },
    { picture: '☁️', text: 'Forty days after Easter, Jesus ascends into heaven.' } ] },
  { id: 'pentecost', title: 'The Church is born', ref: 'Acts 1–2', steps: [
    { picture: '🙏', text: 'The apostles pray together with Mary in the upper room.' },
    { picture: '🌬️', text: 'A rushing wind fills the house on Pentecost.' },
    { picture: '🔥', text: 'Tongues of fire rest on each of them.' },
    { picture: '🗣️', text: 'They speak, and visitors hear them in their own languages.' },
    { picture: '💧', text: 'Peter preaches, and about three thousand people are baptised.' } ] },
  { id: 'paul', title: 'Saul becomes Paul', ref: 'Acts 9–28', steps: [
    { picture: '📜', text: 'Saul sets out to arrest followers of Jesus.' },
    { picture: '💡', text: 'On the road to Damascus, a light from heaven blinds him.' },
    { picture: '🤲', text: 'Ananias lays hands on Saul, and he can see again.' },
    { picture: '💧', text: 'Saul is baptised and begins to preach about Jesus.' },
    { picture: '⛵', text: 'Paul sails on long journeys and writes letters to the churches.' } ] },
  { id: 'patrick', title: 'Saint Patrick', ref: 'From his Confession', steps: [
    { picture: '⛵', text: 'At sixteen, Patrick is kidnapped from Britain and taken to Ireland.' },
    { picture: '🐑', text: 'Working as a shepherd, he prays many times every day.' },
    { picture: '🏃', text: 'After six years, he escapes and returns home.' },
    { picture: '💭', text: 'In a dream, he hears the Irish calling him back.' },
    { picture: '☘️', text: 'He returns as a bishop and shares the Gospel across Ireland.' } ] },
  { id: 'francis', title: 'Saint Francis', ref: 'From the early lives of Francis', steps: [
    { picture: '💰', text: 'Francis is the son of a rich cloth merchant in Assisi.' },
    { picture: '🤝', text: 'He overcomes his fear and embraces a man with leprosy.' },
    { picture: '✝️', text: 'At San Damiano, he hears, “Francis, rebuild my Church.”' },
    { picture: '🧥', text: 'He gives up his wealth, even the clothes he is wearing.' },
    { picture: '🐦', text: 'Brothers join him, living simply and preaching joyfully.' } ] },
  { id: 'bernadette', title: 'Saint Bernadette', ref: 'Lourdes, 1858', steps: [
    { picture: '🪵', text: 'Bernadette goes to gather firewood near the grotto at Lourdes.' },
    { picture: '✨', text: 'She sees a beautiful Lady dressed in white.' },
    { picture: '💧', text: 'The Lady asks her to dig, and a spring of water appears.' },
    { picture: '💬', text: 'The Lady says, “I am the Immaculate Conception.”' },
    { picture: '⛪', text: 'Bernadette later becomes a sister and lives quietly at Nevers.' } ] },
  { id: 'therese', title: 'Saint Thérèse', ref: 'From her Story of a Soul', steps: [
    { picture: '👧', text: 'Thérèse is the youngest of five sisters in a French family.' },
    { picture: '🙏', text: 'At fourteen, she asks the Pope if she may enter Carmel young.' },
    { picture: '⛪', text: 'At fifteen, she joins the Carmelite sisters in Lisieux.' },
    { picture: '🌹', text: 'She teaches the Little Way: small things done with great love.' },
    { picture: '📖', text: 'She dies at twenty-four, and her story inspires the world.' } ] },
];

export type WhoCard = { id: string; picture: string; question: string; answer: string; other: string };

/** Who is this? for ages 2–4: one big picture, a question of 8 words or fewer, exactly two choices. */
export const TODDLER_WHO: WhoCard[] = [
  { id: 'noah', picture: '🚢', question: 'Who built a big boat?', answer: 'Noah', other: 'Moses' },
  { id: 'jonah', picture: '🐋', question: 'Who was swallowed by a big fish?', answer: 'Jonah', other: 'David' },
  { id: 'david', picture: '🪨', question: 'Who beat the giant with a stone?', answer: 'David', other: 'Noah' },
  { id: 'baby-jesus', picture: '👶', question: 'Who is the baby in the manger?', answer: 'Jesus', other: 'Jonah' },
  { id: 'mary', picture: '💙', question: 'Who is Jesus’ mother?', answer: 'Mary', other: 'Ruth' },
  { id: 'joseph', picture: '🔨', question: 'Who is the carpenter in Jesus’ family?', answer: 'Joseph', other: 'Peter' },
  { id: 'peter', picture: '🔑', question: 'Who did Jesus give the keys to?', answer: 'Peter', other: 'Paul' },
  { id: 'francis', picture: '🐦', question: 'Which saint loved birds and animals?', answer: 'St Francis', other: 'St Patrick' },
  { id: 'patrick', picture: '☘️', question: 'Which saint used a shamrock?', answer: 'St Patrick', other: 'St George' },
  { id: 'nicholas', picture: '🎁', question: 'Which saint gave secret presents?', answer: 'St Nicholas', other: 'St Joseph' },
  { id: 'george', picture: '🐉', question: 'Which saint faced a dragon?', answer: 'St George', other: 'St Francis' },
  { id: 'therese', picture: '🌹', question: 'Which saint loved little roses?', answer: 'St Thérèse', other: 'St Peter' },
  { id: 'andrew', picture: '🐟', question: 'Which fisherman was Peter’s brother?', answer: 'St Andrew', other: 'St Paul' },
  { id: 'cecilia', picture: '🎵', question: 'Which saint is the friend of music?', answer: 'St Cecilia', other: 'St Nicholas' },
  { id: 'anthony', picture: '🔍', question: 'Who helps us find lost things?', answer: 'St Anthony', other: 'St George' },
  { id: 'michael', picture: '🪽', question: 'Which angel fights for God?', answer: 'St Michael', other: 'St Gabriel' },
  { id: 'gabriel', picture: '📣', question: 'Which angel brought Mary good news?', answer: 'St Gabriel', other: 'St Michael' },
  { id: 'daniel', picture: '🦁', question: 'Who was safe with the lions?', answer: 'Daniel', other: 'Jonah' },
  { id: 'moses', picture: '🧺', question: 'Which baby floated in a basket?', answer: 'Moses', other: 'David' },
  { id: 'rainbow', picture: '🌈', question: 'Who saw God’s rainbow promise?', answer: 'Noah', other: 'Daniel' },
  { id: 'john-baptist', picture: '💧', question: 'Who baptised Jesus in the river?', answer: 'John the Baptist', other: 'St Peter' },
  { id: 'zacchaeus', picture: '🌳', question: 'Who climbed a tree to see Jesus?', answer: 'Zacchaeus', other: 'Jonah' },
  { id: 'shepherd', picture: '🐑', question: 'Who is the Good Shepherd?', answer: 'Jesus', other: 'Noah' },
  { id: 'wise-men', picture: '⭐', question: 'Who followed the star to Jesus?', answer: 'The Wise Men', other: 'The fishermen' },
  { id: 'boy-bread', picture: '🍞', question: 'Who shared his bread and fish?', answer: 'A little boy', other: 'A big giant' },
  { id: 'anne', picture: '👵', question: 'Who is Jesus’ grandma?', answer: 'St Anne', other: 'St Lucy' },
  { id: 'lucy', picture: '🕯️', question: 'Which saint wears a crown of candles?', answer: 'St Lucy', other: 'St Anne' },
  { id: 'donkey', picture: '🫏', question: 'Who rode a donkey on Palm Sunday?', answer: 'Jesus', other: 'Moses' },
  { id: 'father', picture: '🤗', question: 'Who welcomed the lost son home?', answer: 'His father', other: 'A giant' },
  { id: 'cross', picture: '✝️', question: 'Who died on the cross for us?', answer: 'Jesus', other: 'Peter' },
  { id: 'easter', picture: '🌅', question: 'Who rose on Easter morning?', answer: 'Jesus', other: 'Jonah' },
  { id: 'harp', picture: '🎶', question: 'Who sang to God with a harp?', answer: 'King David', other: 'Noah' },
  { id: 'apostles', picture: '👥', question: 'Who are Jesus’ twelve special friends?', answer: 'The Apostles', other: 'The soldiers' },
  { id: 'bosco', picture: '🤹', question: 'Which saint juggled to teach boys?', answer: 'St John Bosco', other: 'St Peter' },
];

export type TeenScene = { id: string; virtue: string; prompt: string; choices: { label: string; fit: boolean }[]; note: string };

/** Virtue scenarios for ages 12–18. Real situations, one choice that fits the virtue, a short reason. */
export const TEEN_VIRTUE_SCENES: TeenScene[] = [
  { id: 'charity-chat', virtue: 'charity', prompt: 'A classmate is being mocked in a chat you are in. What fits charity?', choices: [{ label: 'Refuse the joke in the chat, and speak to the person later in private.', fit: true }, { label: 'Stay silent so the pile-on moves on.', fit: false }, { label: 'Post a long correction so everyone sees your virtue.', fit: false }], note: 'Charity is not a performance and not a shrug.' },
  { id: 'charity-homework', virtue: 'charity', prompt: 'A younger sibling wants help with homework just as you sit down to play a game. What fits charity?', choices: [{ label: 'Help properly for ten minutes, then go back to your game.', fit: true }, { label: 'Say you are busy and shut the door.', fit: false }, { label: 'Do the homework for them so it is over quickly.', fit: false }], note: 'Charity gives real time, and helps them learn rather than doing it for them.' },
  { id: 'charity-lunch', virtue: 'charity', prompt: 'A new student sits alone at lunch every day. What fits charity?', choices: [{ label: 'Invite them to sit with your group.', fit: true }, { label: 'Wait for a teacher to sort it out.', fit: false }, { label: 'Share a post about loneliness instead.', fit: false }], note: 'Charity crosses the room, not just the feed.' },
  { id: 'mercy-apology', virtue: 'charity', prompt: 'A friend apologises for something that really hurt you. What fits mercy?', choices: [{ label: 'Accept it, and be honest that trust may take a little time.', fit: true }, { label: 'Pretend it never mattered.', fit: false }, { label: 'Accept it, then bring it up in every argument.', fit: false }], note: 'Mercy forgives without pretending the hurt was nothing.' },
  { id: 'charity-foodbank', virtue: 'charity', prompt: 'You get birthday money, and the parish is collecting for the food bank. What fits generosity?', choices: [{ label: 'Give some of it gladly and enjoy the rest.', fit: true }, { label: 'Give nothing; it is your money.', fit: false }, { label: 'Give it all, then resent it for weeks.', fit: false }], note: 'Generosity is a cheerful gift, not a grudging one.' },
  { id: 'hope-result', virtue: 'hope', prompt: 'A result you worked for did not come. What fits hope?', choices: [{ label: 'Grieve it honestly, then ask what faithfulness looks like next week.', fit: true }, { label: 'Call the effort pointless and drop the practice.', fit: false }, { label: 'Tell yourself you did not care.', fit: false }], note: 'Hope can tell the truth about a loss without quitting the good.' },
  { id: 'hope-mock', virtue: 'hope', prompt: 'You failed a mock exam you revised hard for. What fits hope?', choices: [{ label: 'Look at what went wrong and plan your next block of revision.', fit: true }, { label: 'Decide you are just bad at the subject.', fit: false }, { label: 'Stop revising, because effort clearly does not work.', fit: false }], note: 'Hope takes the next faithful step.' },
  { id: 'hope-illness', virtue: 'hope', prompt: 'Someone you love is seriously ill, and your prayers seem unanswered. What fits hope?', choices: [{ label: 'Keep praying, and tell God honestly how hard it is.', fit: true }, { label: 'Stop praying because it obviously does not work.', fit: false }, { label: 'Pretend you are fine so no one worries.', fit: false }], note: 'Hope can pray through tears, as the Psalms do.' },
  { id: 'justice-credit', virtue: 'justice', prompt: 'You were credited for work a friend did. What fits justice?', choices: [{ label: 'Correct the record, even if it costs you the credit.', fit: true }, { label: 'Say nothing unless someone asks.', fit: false }, { label: 'Thank them in private and keep the public credit.', fit: false }], note: 'Justice is not only avoiding a lie. It is also not keeping what is not yours.' },
  { id: 'justice-change', virtue: 'justice', prompt: 'A shop gives you £10 too much change. What fits justice?', choices: [{ label: 'Go back and return it.', fit: true }, { label: 'Keep it; it was their mistake.', fit: false }, { label: 'Give it to charity so it does not count.', fit: false }], note: 'Justice gives each person what is theirs.' },
  { id: 'justice-project', virtue: 'justice', prompt: 'Your project partner did almost nothing, and the teacher asks how it went. What fits justice?', choices: [{ label: 'Say fairly who did what, without insults.', fit: true }, { label: 'Say everyone worked equally to avoid drama.', fit: false }, { label: 'Exaggerate so they get the lowest mark.', fit: false }], note: 'Justice tells the truth fairly, without revenge.' },
  { id: 'truth-song', virtue: 'truth', prompt: 'A friend asks if you like their song, and it is not great. What fits honesty?', choices: [{ label: 'Praise something you genuinely like and suggest one improvement.', fit: true }, { label: 'Say it is amazing.', fit: false }, { label: 'Tell them it is terrible and laugh.', fit: false }], note: 'Truth and kindness belong together.' },
  { id: 'truth-rumour', virtue: 'truth', prompt: 'Everyone in your year is sharing a rumour no one can check. What fits honesty?', choices: [{ label: 'Do not pass it on, and say you do not know if it is true.', fit: true }, { label: 'Share it with “apparently” in front.', fit: false }, { label: 'Add your own guess to make it more interesting.', fit: false }], note: 'Refusing to spread rumours protects someone’s good name.' },
  { id: 'faith-teaching', virtue: 'faith', prompt: 'A friend says you should drop a teaching you cannot yet explain. What fits faith?', choices: [{ label: 'Keep the teaching, and look up the source before you argue.', fit: true }, { label: 'Drop it until it feels obvious.', fit: false }, { label: 'Invent an easier version for the chat.', fit: false }], note: 'Faith seeks understanding. It does not start by editing the doctrine.' },
  { id: 'faith-sunday', virtue: 'faith', prompt: 'You are staying with friends over a Sunday morning. What fits faith?', choices: [{ label: 'Find a Mass time and ask if someone can take you.', fit: true }, { label: 'Skip it; no one will know.', fit: false }, { label: 'Go, but complain the whole time.', fit: false }], note: 'Faith keeps the Lord’s Day, even when it is inconvenient.' },
  { id: 'faith-science', virtue: 'faith', prompt: 'A teacher says religion and science always contradict each other. What fits faith?', choices: [{ label: 'Respectfully mention that the Big Bang theory was first proposed by a Catholic priest, Georges Lemaître.', fit: true }, { label: 'Agree so you do not stand out.', fit: false }, { label: 'Argue loudly until the lesson stops.', fit: false }], note: 'Faith and reason are friends, and a calm example speaks well.' },
  { id: 'prudence-plan', virtue: 'prudence', prompt: 'A plan is popular and you have not checked the consequences. What fits prudence?', choices: [{ label: 'Ask what it will cost, then decide.', fit: true }, { label: 'Join so you are not the last.', fit: false }, { label: 'Refuse every plan on principle.', fit: false }], note: 'Prudence is a decision after you have looked, not a delay for ever.' },
  { id: 'prudence-online', virtue: 'prudence', prompt: 'Someone you only know online asks for a photo and the name of your school. What fits prudence?', choices: [{ label: 'Say no, block them if needed, and tell a trusted adult.', fit: true }, { label: 'Send it; they seem nice.', fit: false }, { label: 'Send a fake photo as a joke.', fit: false }], note: 'Prudence protects you before trouble starts.' },
  { id: 'prudence-essay', virtue: 'prudence', prompt: 'A big essay is due on Friday, and you are invited to a party on Thursday. What fits prudence?', choices: [{ label: 'Finish the essay first, then decide about the party.', fit: true }, { label: 'Go, and hope to write it at midnight.', fit: false }, { label: 'Refuse all parties for ever.', fit: false }], note: 'Prudence plans so that good things fit in their right place.' },
  { id: 'fortitude-truth', virtue: 'fortitude', prompt: 'Telling the truth will cost you the group’s approval. What fits fortitude?', choices: [{ label: 'Say it once, plainly, and stay.', fit: true }, { label: 'Wait until it costs nothing.', fit: false }, { label: 'Say it as an insult so you win the room.', fit: false }], note: 'Fortitude is steady. It is not a speech about being brave.' },
  { id: 'fortitude-vape', virtue: 'fortitude', prompt: 'Friends keep pressuring you to try vaping behind the sports hall. What fits fortitude?', choices: [{ label: 'Say a clear no and walk away.', fit: true }, { label: 'Try it once so they stop asking.', fit: false }, { label: 'Make excuses and avoid them for a month.', fit: false }], note: 'Fortitude says a calm no and stays steady.' },
  { id: 'fortitude-reading', virtue: 'fortitude', prompt: 'You are asked to read at Mass, and you feel nervous. What fits fortitude?', choices: [{ label: 'Say yes, practise the reading, and ask the Holy Spirit for help.', fit: true }, { label: 'Say no in case you stumble.', fit: false }, { label: 'Say yes, but do not prepare.', fit: false }], note: 'Courage acts while it is still afraid.' },
  { id: 'temperance-scroll', virtue: 'temperance', prompt: 'You can keep scrolling, or stop while the work is still unfinished. What fits temperance?', choices: [{ label: 'Stop at the time you already chose.', fit: true }, { label: 'Keep going and call it rest.', fit: false }, { label: 'Announce a ban you will not keep.', fit: false }], note: 'Temperance is a limit you keep, not a speech about limits.' },
  { id: 'temperance-gaming', virtue: 'temperance', prompt: 'You have been gaming for three hours and dinner is ready. What fits temperance?', choices: [{ label: 'Save the game and come to the table now.', fit: true }, { label: 'Ask for “five more minutes” for the fourth time.', fit: false }, { label: 'Eat in your room while you play.', fit: false }], note: 'Temperance puts good things in their right place, including people.' },
  { id: 'temperance-anger', virtue: 'temperance', prompt: 'You are angry and about to send a harsh message. What fits self-control?', choices: [{ label: 'Wait an hour, then decide what is worth saying.', fit: true }, { label: 'Send it now while you feel it.', fit: false }, { label: 'Send it to someone else to vent.', fit: false }], note: 'Temperance governs anger too.' },
  { id: 'meek-group', virtue: 'gentleness', prompt: 'Someone is wrong in a group you are in, and you can answer. What fits meekness?', choices: [{ label: 'Correct the fact in a few words, without the insult.', fit: true }, { label: 'Pile on so they learn.', fit: false }, { label: 'Let the insult stand because it is popular.', fit: false }], note: 'Meekness is not silence, and it is not a performance.' },
  { id: 'patience-sibling', virtue: 'patience', prompt: 'Your younger sibling keeps interrupting your phone call. What fits patience?', choices: [{ label: 'Ask them to wait, then give them your attention afterwards.', fit: true }, { label: 'Shout at them to go away.', fit: false }, { label: 'Ignore them until they cry.', fit: false }], note: 'Patience makes room for people who are not on your timetable.' },
  { id: 'humility-award', virtue: 'humility', prompt: 'You win an award, and your friend who also tried hard does not. What fits humility?', choices: [{ label: 'Say thank you, and genuinely praise your friend’s work.', fit: true }, { label: 'Post about it again and again.', fit: false }, { label: 'Pretend the award means nothing to you.', fit: false }], note: 'Humility is the truth about yourself, without boasting or false modesty.' },
  { id: 'humility-mistake', virtue: 'humility', prompt: 'A parent points out a mistake you made, and they are right. What fits humility?', choices: [{ label: 'Admit it and put it right.', fit: true }, { label: 'Argue the details until they give up.', fit: false }, { label: 'Say “whatever” and leave the room.', fit: false }], note: 'Humility can say “I was wrong” and move on.' },
  { id: 'purity-chat', virtue: 'purity', prompt: 'A group chat starts sharing inappropriate images. What fits purity of heart?', choices: [{ label: 'Leave the chat, and tell a trusted adult if needed.', fit: true }, { label: 'Stay in, but do not look.', fit: false }, { label: 'Pass it on so you seem relaxed.', fit: false }], note: 'Purity of heart sees others as people, never as objects.' },
  { id: 'faithful-choice', virtue: 'fortitude', prompt: 'A faithful choice will be misunderstood by people whose opinion you want. What fits?', choices: [{ label: 'Make the choice and keep the explanation short.', fit: true }, { label: 'Wait until it costs nothing.', fit: false }, { label: 'Do it loudly so the misunderstanding cannot stick.', fit: false }], note: 'Fortitude and prudence both refuse a performance.' },
];

const VIRTUE_TAGS: { test: RegExp; tag: string }[] = [
  { test: /charity|love|kind|mercy|generos/i, tag: 'charity' },
  { test: /hope/i, tag: 'hope' },
  { test: /justice/i, tag: 'justice' },
  { test: /truth|honest/i, tag: 'truth' },
  { test: /gentle|meek/i, tag: 'gentleness' },
  { test: /faith/i, tag: 'faith' },
  { test: /prudenc|wisdom/i, tag: 'prudence' },
  { test: /fortitud|courage|brave/i, tag: 'fortitude' },
  { test: /temperan|moderat|self-control/i, tag: 'temperance' },
  { test: /humil/i, tag: 'humility' },
  { test: /patien/i, tag: 'patience' },
  { test: /pur|chast/i, tag: 'purity' },
];

export function virtueTag(title: string): string | null {
  return VIRTUE_TAGS.find((item) => item.test.test(title))?.tag ?? null;
}

/* ---------------- Fresh rounds: never the same set twice in a row ---------------- */

/**
 * Picks count items, skipping anything played recently. When the fresh pool runs short it tops up
 * with the items played longest ago, so a child walks through the whole pool before anything repeats.
 */
export function pickFresh<T>(pool: T[], idOf: (item: T) => string, recent: string[], count: number, rng: Rng, prefer?: (item: T) => boolean): T[] {
  const fresh = pool.filter((item) => !recent.includes(idOf(item)));
  const preferred = prefer ? shuffle(fresh.filter(prefer), rng) : [];
  const rest = shuffle(fresh.filter((item) => !preferred.includes(item)), rng);
  const chosen = [...preferred, ...rest].slice(0, count);
  if (chosen.length < count) {
    const oldest = pool
      .filter((item) => !chosen.includes(item))
      .sort((a, b) => recent.indexOf(idOf(a)) - recent.indexOf(idOf(b)));
    chosen.push(...oldest.slice(0, count - chosen.length));
  }
  return chosen;
}

/** How many recent ids to keep so there is always a full fresh round left in the pool. */
export function recentCap(poolSize: number, perRound: number): number {
  return Math.max(perRound, poolSize - perRound);
}

/** Adds ids to the end of the recent list (oldest first) and trims it to the cap. */
export function rememberRecent(recent: string[], ids: string[], cap: number): string[] {
  const next = [...recent.filter((id) => !ids.includes(id)), ...ids];
  return next.slice(Math.max(0, next.length - cap));
}

/** The curated Story Order pool for an age, or null for ages that do not play Story Order. */
export function storyOrderPool(age: AgeBand): StoryPuzzle[] | null {
  if (age === '5-7') return STORY_ORDER_5_7;
  if (age === '8-11') return STORY_ORDER_8_11;
  return null;
}

/** Pairs on the picture Saint Match board for ages 5–7, by level. */
export function pictureMatchPairs(level: 'gentle' | 'standard' | 'stretch'): number {
  return level === 'gentle' ? 2 : level === 'stretch' ? 4 : 3;
}
