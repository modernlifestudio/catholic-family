import { router } from 'expo-router';
import { AppText, Button, Card, Screen } from '../components/ui';
import { CHARITIES, MORE_FROM_US, SEASONAL_PACKS } from '../config/offers';
import { CATALOG_PRICES } from '../config/subscription';
import { useStorePrices } from '../logic/storePrices';
import { useT } from '../i18n/useT';
import { openExternal } from '../logic/deviceActions';
import { useFamily } from '../state/FamilyContext';

export default function ShopScreen() {
  const { family, purchasePack } = useFamily();
  const storePrices = useStorePrices();
  const t = useT();
  const packPrice = CATALOG_PRICES.pack;
  if (!family) return null;
  const owned = new Set(family.ownedPacks ?? []);
  return (
    <Screen back title={t('shop_title')} kicker={t('shop_kicker')}>
      <AppText variant="heading">{t('shop_packs')}</AppText>
      <AppText variant="small">{t('shop_packs_body')}</AppText>
      {SEASONAL_PACKS.map((pack) => {
        const has = owned.has(pack.id);
        return (
          <Card key={pack.id}>
            <AppText variant="heading">{pack.title}</AppText>
            <AppText variant="small">{pack.blurb}</AppText>
            <AppText>
              {storePrices[pack.id] ??
                (family.country === 'Ireland'
                  ? `${packPrice.eur} · ${packPrice.gbp} · ${packPrice.usd}`
                  : `${packPrice.gbp} · ${packPrice.usd}`)}
            </AppText>
            {has ? <AppText variant="label">{t('shop_owned')}</AppText> : null}
            <Button
              testID={`pack-${pack.id}`}
              label={has ? t('shop_owned') : `${t('shop_add')} · ${pack.title}`}
              tone={has ? 'secondary' : 'primary'}
              onPress={() => purchasePack(pack.id)}
            />
          </Card>
        );
      })}

      <AppText variant="heading">{t('shop_downloads')}</AppText>
      <AppText>{t('shop_downloads_body')}</AppText>
      <Button testID="shop-printables" label={t('shop_open_print')} tone="secondary" onPress={() => router.push('/library/printables')} />

      <AppText variant="heading">{t('shop_donate')}</AppText>
      <AppText>{t('shop_donate_body')}</AppText>
      {CHARITIES.map((charity) => (
        <Card key={charity.name} onPress={() => void openExternal(charity.url)}>
          <AppText variant="heading">{charity.name}</AppText>
          <AppText variant="small">{charity.detail}</AppText>
        </Card>
      ))}

      <AppText variant="heading">{t('shop_more')}</AppText>
      <AppText variant="small">{t('shop_more_body')}</AppText>
      {MORE_FROM_US.map((item) => (
        <Card key={item.title} onPress={() => void openExternal(item.url)}>
          <AppText variant="heading">{item.title}</AppText>
          <AppText variant="small">{item.blurb}</AppText>
        </Card>
      ))}
      <Button label={t('subscription')} tone="secondary" onPress={() => router.push('/paywall')} />
    </Screen>
  );
}
