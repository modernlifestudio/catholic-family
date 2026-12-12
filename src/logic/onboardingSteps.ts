/** Wave 2: no account step. Children, hopes, country, time; the email is optional in Settings. */
export const ONBOARDING_STEPS = 4;

/** BUG_CF_001: remove one draft child, always keeping at least one row. */
export function removeDraftChild<T>(children: T[], index: number): T[] {
  if (children.length < 2 || index < 0 || index >= children.length) return children;
  return children.filter((_, itemIndex) => itemIndex !== index);
}

/** BUG_CF_002: header Back steps back inside onboarding; only step 1 leaves the flow. */
export function previousStep(step: number): number | 'exit' {
  return step > 0 ? step - 1 : 'exit';
}
