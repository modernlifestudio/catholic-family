/**
 * The people's short spoken parts, as printed in the English Roman Missal used in parishes.
 * Only the short responses are given; longer texts (Gloria, Creed) point to the parish missalette.
 */
export const RESPONSES: Record<string, string[]> = {
  greeting: ['Priest: The Lord be with you.', 'All: And with your spirit.'],
  penitential: ['Lord, have mercy.', 'Christ, have mercy.', 'Lord, have mercy.'],
  gloria: ['Sing or say the Gloria together (it is in the parish missalette).'],
  collect: ['All: Amen.'],
  'first-reading': ['Reader: The word of the Lord.', 'All: Thanks be to God.'],
  psalm: ['Repeat the response line after the cantor.'],
  'second-reading': ['Reader: The word of the Lord.', 'All: Thanks be to God.'],
  acclamation: ['Sing the Gospel acclamation with everyone.'],
  gospel: ['Priest: The Lord be with you.', 'All: And with your spirit.', 'All: Glory to you, O Lord.', 'At the end: Praise to you, Lord Jesus Christ.'],
  creed: ['Say the Creed together (it is in the parish missalette).'],
  faithful: ['All: Lord, hear our prayer.'],
  offertory: ['All: Blessed be God for ever.'],
  'eucharistic-prayer': ['Priest: Lift up your hearts.', 'All: We lift them up to the Lord.', 'Priest: Let us give thanks to the Lord our God.', 'All: It is right and just.', 'At the end, all sing: Amen.'],
  'our-father': ['All: For the kingdom, the power and the glory are yours now and for ever.'],
  peace: ['Priest: The peace of the Lord be with you always.', 'All: And with your spirit.'],
  lamb: ['Lamb of God, you take away the sins of the world, have mercy on us.', '… grant us peace.'],
  communion: ['All: Lord, I am not worthy that you should enter under my roof, but only say the word and my soul shall be healed.', 'Receiving: Amen.'],
  'after-communion': ['All: Amen.'],
  blessing: ['All: Amen.', 'Priest: Go forth, the Mass is ended.', 'All: Thanks be to God.'],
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
