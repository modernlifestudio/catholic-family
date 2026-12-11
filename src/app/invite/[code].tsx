import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { normaliseCode } from '../../features/logic';
import { savePendingReferral } from '../../features/ParentGate';

/** catholicfamily://invite/CODE stores the code until the family is set up, then opens the app. */
export default function InviteLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const clean = normaliseCode(String(code ?? ''));
  useEffect(() => {
    if (clean) void savePendingReferral(clean);
  }, [clean]);
  return <Redirect href="/" />;
}
