import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppText, Banner, Button, Card, Screen } from '../../components/ui';
import { CATALOG_PRICES } from '../../config/subscription';
import { useParentGate } from '../../features/ParentGate';
import { packDetail } from '../../features/packs';
import { useStorePrices } from '../../logic/storePrices';
import { useFamily } from '../../state/FamilyContext';

export default function PackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { family, purchasePack, isPremium } = useFamily();
  const { requireParent } = useParentGate();
  const prices = useStorePrices();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pack = packDetail(String(id));
  if (!family || !pack) return null;
  const owned = (family.ownedPacks ?? []).includes(pack.id);
  const price = prices[pack.id] ?? CATALOG_PRICES.pack.gbp + ' · ' + CATALOG_PRICES.pack.usd;
  const total = pack.contents.reduce((sum, item) => sum + item.count, 0);
  return (
    <Screen back title={pack.title} kicker={pack.ages}>
      {note ? <Banner tone={note.includes('confirmed') ? 'sage' : 'danger'} text={note} /> : null}
      <AppText>{pack.description}</AppText>
      <Card>
        <AppText variant="label">What you get · {total} resources</AppText>
        {pack.contents.map((item) => (
          <AppText key={item.label}>• {item.count} × {item.label}</AppText>
        ))}
      </Card>
      <Card>
        <AppText variant="label">Previews</AppText>
        {pack.samples.map((item) => (
          <AppText key={item} variant="small">• {item}</AppText>
        ))}
      </Card>
      <Card>
        <AppText variant="label">What your family gains</AppText>
        {pack.outcomes.map((item) => (
          <AppText key={item} variant="small">• {item}</AppText>
        ))}
      </Card>
      <Card>
        <AppText variant="label">After purchase</AppText>
        <AppText variant="small">{pack.afterPurchase}</AppText>
        {isPremium ? <AppText variant="small">Premium already includes everything in this pack.</AppText> : null}
      </Card>
      <AppText variant="heading">{price}</AppText>
      <Button
        testID={'pack-buy-' + pack.id}
        label={owned ? 'Owned' : busy ? 'Contacting the App Store…' : 'Buy ' + pack.title}
        disabled={owned || busy}
        onPress={async () => {
          if (!(await requireParent())) return;
          setBusy(true);
          setNote(null);
          const result = await purchasePack(pack.id);
          setBusy(false);
          if (result.status === 'purchased') setNote('Purchase confirmed.');
          else if (result.status === 'cancelled') setNote('Purchase cancelled.');
          else if (result.status === 'pending') setNote('The purchase is pending. Nothing is unlocked yet.');
          else if (result.status === 'unavailable' || result.status === 'error') setNote(result.message);
        }}
      />
    </Screen>
  );
}
