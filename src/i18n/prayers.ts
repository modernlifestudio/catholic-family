import { normalizeLang, type LangCode } from './lang';

type Bundle = Partial<Record<LangCode, string>>;

/** Traditional texts. English on the prayer screen stays the library copy. */
const PRAYERS: Record<string, Bundle> = {
  'sign-of-cross': {
    es: 'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
    pt: 'Em nome do Pai, e do Filho, e do Espírito Santo. Amém.',
    it: 'Nel nome del Padre e del Figlio e dello Spirito Santo. Amen.',
    la: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
  },
  'our-father': {
    es: 'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.',
    pt: 'Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
    it: 'Padre nostro, che sei nei cieli, sia santificato il tuo nome, venga il tuo regno, sia fatta la tua volontà, come in cielo così in terra. Dacci oggi il nostro pane quotidiano, e rimetti a noi i nostri debiti, come anche noi li rimettiamo ai nostri debitori, e non abbandonarci alla tentazione, ma liberaci dal male. Amen.',
    la: 'Pater noster, qui es in caelis, sanctificetur nomen tuum. Adveniat regnum tuum. Fiat voluntas tua, sicut in caelo et in terra. Panem nostrum cotidianum da nobis hodie, et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem, sed libera nos a malo. Amen.',
  },
  'hail-mary': {
    es: 'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
    pt: 'Ave Maria, cheia de graça, o Senhor é convosco. Bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.',
    it: 'Ave, o Maria, piena di grazia, il Signore è con te. Tu sei benedetta fra le donne, e benedetto è il frutto del tuo seno, Gesù. Santa Maria, Madre di Dio, prega per noi peccatori, adesso e nell’ora della nostra morte. Amen.',
    la: 'Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.',
  },
  'glory-be': {
    es: 'Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
    pt: 'Glória ao Pai, e ao Filho, e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',
    it: 'Gloria al Padre e al Figlio e allo Spirito Santo. Come era nel principio, e ora e sempre, nei secoli dei secoli. Amen.',
    la: 'Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
  },
  'guardian-angel': {
    es: 'Ángel de Dios, que eres mi custodio, pues la bondad divina me ha encomendado a ti, ilumíname, guárdame, defiéndeme y gobiérname. Amén.',
    pt: 'Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.',
    it: 'Angelo di Dio, che sei il mio custode, illumina, custodisci, reggi e governa me, che ti fui affidato dalla pietà celeste. Amen.',
    la: 'Angele Dei, qui custos es mei, me tibi commissum pietate superna, illumina, custodi, rege et guberna. Amen.',
  },
  'grace-before-meals': {
    es: 'Bendícenos, Señor, y bendice estos alimentos que por tu bondad vamos a tomar. Por Cristo nuestro Señor. Amén.',
    pt: 'Abençoai-nos, Senhor, e a estes dons que da vossa bondade vamos receber, por Cristo, Senhor nosso. Amém.',
    it: 'Benedici, Signore, noi e questi doni che dalla tua bontà stiamo per ricevere, per Cristo nostro Signore. Amen.',
    la: 'Benedic, Domine, nos et haec tua dona quae de tua largitate sumus sumpturi. Per Christum Dominum nostrum. Amen.',
  },
  'grace-after-meals': {
    es: 'Te damos gracias, Señor, por todos tus beneficios. Tú que vives y reinas por los siglos de los siglos. Amén.',
    pt: 'Nós vos damos graças, Senhor, por todos os vossos benefícios. Vós que viveis e reinais pelos séculos dos séculos. Amém.',
    it: 'Ti rendiamo grazie, Signore, per tutti i tuoi benefici. Tu che vivi e regni nei secoli dei secoli. Amen.',
    la: 'Agimus tibi gratias, omnipotens Deus, pro universis beneficiis tuis, qui vivis et regnas in saecula saeculorum. Amen.',
  },
  'jesus-prayer': {
    es: 'Señor Jesucristo, Hijo de Dios, ten piedad de mí, pecador.',
    pt: 'Senhor Jesus Cristo, Filho de Deus, tende piedade de mim, pecador.',
    it: 'Signore Gesù Cristo, Figlio di Dio, abbi pietà di me peccatore.',
    la: 'Domine Iesu Christe, Fili Dei, miserere mei peccatoris.',
  },
  'come-holy-spirit': {
    es: 'Ven, Espíritu Santo, llena los corazones de tus fieles y enciende en ellos el fuego de tu amor. Envía tu Espíritu y todo será creado, y renovarás la faz de la tierra. Amén.',
    pt: 'Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra. Amém.',
    it: 'Vieni, Santo Spirito, riempi i cuori dei tuoi fedeli e accendi in essi il fuoco del tuo amore. Manda il tuo Spirito e tutto sarà creato, e rinnoverai la faccia della terra. Amen.',
    la: 'Veni, Sancte Spiritus, reple tuorum corda fidelium, et tui amoris in eis ignem accende. Emitte Spiritum tuum, et creabuntur, et renovabis faciem terrae. Amen.',
  },
  'hail-holy-queen': {
    es: 'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra. Dios te salve. A ti llamamos los desterrados hijos de Eva. A ti suspiramos, gimiendo y llorando en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos, y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. Oh clemente, oh piadosa, oh dulce Virgen María. Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.',
    pt: 'Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve. A vós bradamos os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei, e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.',
    it: 'Salve, Regina, Madre di misericordia, vita, dolcezza e speranza nostra, salve. A te ricorriamo, esuli figli di Eva. A te sospiriamo, gementi e piangenti in questa valle di lacrime. Orsù dunque, avvocata nostra, rivolgi a noi gli occhi tuoi misericordiosi. E mostraci, dopo questo esilio, Gesù, il frutto benedetto del tuo seno. O clemente, o pia, o dolce Vergine Maria. Prega per noi, santa Madre di Dio, perché siamo resi degni delle promesse di Cristo. Amen.',
    la: 'Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, o pia, o dulcis Virgo Maria. Ora pro nobis, sancta Dei Genetrix, ut digni efficiamur promissionibus Christi. Amen.',
  },
  'fatima-decade': {
    es: 'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén.',
    pt: 'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu, principalmente as que mais precisarem da vossa misericórdia. Amém.',
    it: 'O mio Gesù, perdona le nostre colpe, preservaci dal fuoco dell’inferno, porta in cielo tutte le anime, specialmente le più bisognose della tua misericordia. Amen.',
    la: 'Domine Iesu, dimitte nobis debita nostra, libera nos ab igne inferni, conduc in caelum omnes animas, praesertim eas quae misericordiae tuae maxime indigent. Amen.',
  },
  'act-of-contrition-simple': {
    es: 'Señor mío Jesucristo, me pesa de haberte ofendido. Quiero enmendarme con tu gracia. Amén.',
    pt: 'Senhor meu Jesus Cristo, pesa-me de vos ter ofendido. Quero emendar-me com a vossa graça. Amém.',
    it: 'Signore mio Gesù Cristo, mi pento di averti offeso. Voglio correggermi con la tua grazia. Amen.',
    la: 'Domine mi Iesu Christe, paenitet me quod te offenderim. Gratia tua emendari volo. Amen.',
  },
  memorare: {
    es: 'Acordaos, oh piadosísima Virgen María, que jamás se ha oído decir que ninguno de los que han acudido a vuestra protección, implorado vuestra asistencia y reclamado vuestro socorro, haya sido abandonado. Animado por esta confianza, a Vos acudo, Madre, Virgen de las vírgenes, y gimiendo bajo el peso de mis pecados me atrevo a comparecer ante Vos. No desechéis mis súplicas, Madre del Verbo, antes bien escuchadlas y acogedlas benignamente. Amén.',
    pt: 'Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado eu, pois, com igual confiança, a vós, ó Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro aos vossos pés. Não rejeiteis as minhas súplicas, ó Mãe do Verbo de Deus, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.',
    it: 'Ricordati, o piissima Vergine Maria, che non si è mai udito al mondo che alcuno abbia ricorso alla tua protezione, implorato il tuo aiuto, chiesto il tuo patrocinio e sia stato abbandonato. Animato da tale confidenza, a te ricorro, o Madre, Vergine delle vergini, e gemendo sotto il peso dei miei peccati mi prostro ai tuoi piedi. Non voler disprezzare le mie suppliche, o Madre del Verbo, ma ascoltami benigna ed esaudiscimi. Amen.',
    la: 'Memorare, o piissima Virgo Maria, non esse auditum a saeculo, quemquam ad tua currentem praesidia, tua implorantem auxilia, tua petentem suffragia, esse derelictum. Ego tali animatus confidentia, ad te, Virgo Virginum, Mater, curro, ad te venio, coram te gemens peccator assisto. Noli, Mater Verbi, verba mea despicere, sed audi propitia et exaudi. Amen.',
  },
  'apostles-creed': {
    es: 'Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.',
    pt: 'Creio em Deus, Pai todo-poderoso, Criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado, desceu à mansão dos mortos, ressuscitou ao terceiro dia, subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, de onde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na santa Igreja católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.',
    it: 'Io credo in Dio, Padre onnipotente, Creatore del cielo e della terra, e in Gesù Cristo, suo unico Figlio, nostro Signore, il quale fu concepito di Spirito Santo, nacque da Maria Vergine, patì sotto Ponzio Pilato, fu crocifisso, morì e fu sepolto, discese agli inferi, il terzo giorno risuscitò da morte, salì al cielo, siede alla destra di Dio Padre onnipotente, di là verrà a giudicare i vivi e i morti. Credo nello Spirito Santo, la santa Chiesa cattolica, la comunione dei santi, la remissione dei peccati, la risurrezione della carne, la vita eterna. Amen.',
    la: 'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus, descendit ad inferos, tertia die resurrexit a mortuis, ascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis, inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.',
  },
  'nicene-creed': {
    es: 'El Credo niceno-constantinopolitano se reza con el texto del Misal Romano que usa vuestra parroquia. Esta pantalla no lo copia.',
    pt: 'O Credo niceno-constantinopolitano reza-se com o texto do Missal Romano que a vossa paróquia usa. Este ecrã não o copia.',
    it: 'Il Credo niceno-costantinopolitano si prega con il testo del Messale Romano che usa la vostra parrocchia. Questa schermata non lo copia.',
    la: 'Symbolum Nicaenum Constantinopolitanum oratur textu Missalis Romani quo parochia vestra utitur. Haec pagina illud non transcribit.',
  },
  'st-michael': {
    es: 'San Miguel Arcángel, defiéndenos en la batalla. Sé nuestro amparo contra la perversidad y asechanzas del demonio. Reprímale Dios, pedimos suplicantes, y tú, Príncipe de la Milicia Celestial, arroja al infierno a Satanás y a los demás espíritus malignos que andan dispersos por el mundo para la perdición de las almas. Amén.',
    pt: 'São Miguel Arcanjo, defendei-nos no combate. Sede o nosso refúgio contra as maldades e ciladas do demónio. Que Deus lhe imponha o seu domínio, instantemente o pedimos. E vós, Príncipe da milícia celeste, pelo poder divino, precipitai no inferno a Satanás e aos outros espíritos malignos que andam pelo mundo para perder as almas. Amém.',
    it: 'San Michele Arcangelo, difendici nella lotta. Sii il nostro aiuto contro la malvagità e le insidie del demonio. Che Dio eserciti il suo dominio su di lui, te ne supplichiamo. E tu, principe delle milizie celesti, con la forza di Dio ricaccia nell’inferno Satana e gli altri spiriti maligni che si aggirano per il mondo a perdizione delle anime. Amen.',
    la: 'Sancte Michael Archangele, defende nos in proelio. Contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur. Tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute in infernum detrude. Amen.',
  },
  angelus: {
    es: 'El ángel del Señor anunció a María. Y concibió por obra del Espíritu Santo. Dios te salve, María… He aquí la esclava del Señor. Hágase en mí según tu palabra. Dios te salve, María… Y el Verbo se hizo carne. Y habitó entre nosotros. Dios te salve, María… Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.',
    pt: 'O Anjo do Senhor anunciou a Maria. E ela concebeu pelo Espírito Santo. Ave Maria… Eis a serva do Senhor. Faça-se em mim segundo a vossa palavra. Ave Maria… E o Verbo se fez carne. E habitou entre nós. Ave Maria… Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.',
    it: 'L’angelo del Signore portò l’annuncio a Maria. Ed ella concepì per opera dello Spirito Santo. Ave, o Maria… Eccomi, sono la serva del Signore. Avvenga di me quello che hai detto. Ave, o Maria… E il Verbo si fece carne. E venne ad abitare in mezzo a noi. Ave, o Maria… Prega per noi, santa Madre di Dio, perché siamo resi degni delle promesse di Cristo. Amen.',
    la: 'Angelus Domini nuntiavit Mariae. Et concepit de Spiritu Sancto. Ave Maria… Ecce ancilla Domini. Fiat mihi secundum verbum tuum. Ave Maria… Et Verbum caro factum est. Et habitavit in nobis. Ave Maria… Ora pro nobis, sancta Dei Genetrix, ut digni efficiamur promissionibus Christi. Amen.',
  },
  'act-of-faith': {
    es: 'Dios mío, creo firmemente todo lo que crees y enseñas por medio de la santa Iglesia, porque tú lo has revelado y no puedes engañarte ni engañarnos. Amén.',
    pt: 'Meu Deus, creio firmemente tudo o que credes e ensinas pela santa Igreja, porque o revelaste e não podes enganar-te nem enganar-nos. Amém.',
    it: 'Mio Dio, credo fermamente tutto ciò che credi e insegni per mezzo della santa Chiesa, perché tu l’hai rivelato e non puoi ingannarti né ingannarci. Amen.',
    la: 'Domine Deus, firmiter credo omnia quae per sanctam Ecclesiam credis et doces, quia tu revelasti, qui nec falli nec fallere potes. Amen.',
  },
  'act-of-hope': {
    es: 'Dios mío, espero en tu bondad, por los méritos de Jesucristo, la vida eterna y las gracias necesarias para merecerla. Amén.',
    pt: 'Meu Deus, espero da vossa bondade, pelos méritos de Jesus Cristo, a vida eterna e as graças necessárias para a merecer. Amém.',
    it: 'Mio Dio, spero dalla tua bontà, per i meriti di Gesù Cristo, la vita eterna e le grazie necessarie per meritarla. Amen.',
    la: 'Domine Deus, spero ex tua bonitate, meritis Iesu Christi, vitam aeternam et gratias ad eam promerendam necessarias. Amen.',
  },
  'act-of-love': {
    es: 'Dios mío, te amo sobre todas las cosas, porque eres infinitamente bueno, y amo al prójimo como a mí mismo por amor a ti. Amén.',
    pt: 'Meu Deus, amo-vos sobre todas as coisas, porque sois infinitamente bom, e amo o próximo como a mim mesmo por amor de vós. Amém.',
    it: 'Mio Dio, ti amo sopra ogni cosa, perché sei infinitamente buono, e amo il prossimo come me stesso per amore tuo. Amen.',
    la: 'Domine Deus, amo te super omnia, quia infinite bonus es, et proximum meum sicut meipsum propter te amo. Amen.',
  },
  'morning-offering': {
    es: 'Señor mío y Dios mío, te ofrezco este día las obras, las alegrías y las penas, unidas al sacrificio de Jesús. Amén.',
    pt: 'Senhor meu e Deus meu, ofereço-vos este dia, as obras, as alegrias e as penas, unidas ao sacrifício de Jesus. Amém.',
    it: 'Signore mio e Dio mio, ti offro questo giorno, le opere, le gioie e le pene, unite al sacrificio di Gesù. Amen.',
    la: 'Domine mi et Deus meus, tibi offero hunc diem, opera, gaudia et dolores, sacrificio Iesu coniuncta. Amen.',
  },
  'divine-mercy': {
    es: 'Oh Sangre y Agua que brotaste del Corazón de Jesús como fuente de misericordia para nosotros, en ti confío.',
    pt: 'Ó Sangue e Água que jorrastes do Coração de Jesus como fonte de misericórdia para nós, em vós confio.',
    it: 'O Sangue e Acqua, che scaturisti dal Cuore di Gesù come fonte di misericordia per noi, in te confido.',
    la: 'O Sanguis et Aqua, quae ex Corde Iesu ut fons misericordiae pro nobis manasti, in te confido.',
  },
};

export function translatedPrayer(id: string, language: string | undefined | null): string | null {
  const code = normalizeLang(language);
  if (code === 'en') return null;
  return PRAYERS[id]?.[code] ?? null;
}

export function prayerTranslationCount(): number {
  return Object.keys(PRAYERS).length;
}
