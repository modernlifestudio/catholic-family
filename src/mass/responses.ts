/**
 * What to do at each step, as gentle cues. The people's parts are not printed here: families join the
 * parish response from the missalette or the people around them. Where a response comes from Scripture,
 * the public-domain Douay-Rheims verse is given with its reference.
 */
export const RESPONSES: Record<string, string[]> = {
  greeting: ['Answer the priest’s greeting with the parish response.'],
  penitential: ['Join the response for mercy. Kyrie eleison means “Lord, have mercy”.'],
  gloria: ['Sing or say the Gloria from the missalette. It begins with the angels’ song: “Glory to God in the highest; and on earth peace to men of good will.” (Luke 2:14)'],
  collect: ['Answer “Amen” with everyone.'],
  'first-reading': ['Listen. At the end, give the parish response of thanks.'],
  psalm: ['Repeat the response line after the cantor.'],
  'second-reading': ['Listen. At the end, give the parish response of thanks.'],
  acclamation: ['Stand and sing the Gospel acclamation with everyone.'],
  gospel: ['Answer the greeting, then trace the three small crosses as the Gospel is announced.', 'At the end, join the parish response praising Christ.'],
  creed: ['Say the Creed with everyone from the missalette.'],
  faithful: ['After each intention, join the parish response.'],
  offertory: ['If the prayers are said aloud, join the response from the missalette.'],
  'eucharistic-prayer': ['Join the dialogue that begins “Lift up your hearts” (see Lamentations 3:41) from the missalette.', 'At the end, everyone sings the Great Amen.'],
  'our-father': ['Pray the Our Father together: “Our Father, who art in heaven, hallowed be thy name …” (Matthew 6:9-13)'],
  peace: ['Answer the priest’s wish of peace with the parish response, then offer peace to those near you.'],
  lamb: ['Sing the Lamb of God with everyone. It echoes John the Baptist: “Behold the Lamb of God, behold him who taketh away the sin of the world.” (John 1:29)'],
  communion: ['Before Communion we pray with the centurion’s humble words: “Lord, I am not worthy that thou shouldst enter under my roof: but only say the word …” (Matthew 8:8, Douay-Rheims). Use the parish wording.', 'Receiving: answer “Amen”.'],
  'after-communion': ['Answer “Amen” with everyone.'],
  blessing: ['Make the Sign of the Cross and answer “Amen”.', 'At the dismissal, give the parish response of thanks.'],
};

/** Which "Why do we do that?" decoder moments belong to each Mass step. */
export const STEP_DECODER: Record<string, string[]> = {
  entrance: ['holy-water', 'genuflect'],
  penitential: ['kyrie'],
  gloria: ['gloria'],
  'first-reading': ['sit-readings'],
  acclamation: ['stand-gospel'],
  gospel: ['three-crosses'],
  creed: ['creed'],
  offertory: ['gifts'],
  'eucharistic-prayer': ['sanctus', 'kneel', 'amen'],
};

/** Missal texts that must not be printed (checked by a test). */
export const MISSAL_ONLY_PHRASES = [
  'And with your spirit',
  'Lord, I am not worthy that you should enter',
  'It is right and just',
  'We lift them up to the Lord',
  'Glory to you, O Lord',
  'Praise to you, Lord Jesus Christ',
  'Lord, hear our prayer',
  'Blessed be God for ever',
  'For the kingdom, the power and the glory are yours',
  'Go forth, the Mass is ended',
  'The Lord be with you',
  'The peace of the Lord be with you always',
  'you take away the sins of the world',
];
