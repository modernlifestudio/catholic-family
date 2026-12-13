import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { devicePreviewEndDue, loadPreview, markPreviewEndShown, previewLoaded, subscribeConversion } from '../state/conversionStore';
import { useFamily } from '../state/FamilyContext';

/** Build 21: when the free device Premium preview ends, show the Premium page once (Yearly is picked there by default). */
export function PreviewEndGate() {
  const { family, storePremium, ready } = useFamily();
  const pathname = usePathname();
  const [, setTick] = useState(0);
  useEffect(() => subscribeConversion(() => setTick((n) => n + 1)), []);
  useEffect(() => {
    void loadPreview();
  }, []);
  useEffect(() => {
    if (!ready || !family || !family.onboarded || !previewLoaded()) return;
    if (storePremium) return;
    if (pathname === '/trial' || pathname === '/paywall' || pathname === '/welcome' || pathname === '/onboarding') return;
    if (!devicePreviewEndDue()) return;
    void markPreviewEndShown().then(() => router.push('/paywall'));
  });
  return null;
}
