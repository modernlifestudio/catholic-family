import { useFamily } from '../state/FamilyContext';
import { normalizeLang } from './lang';
import { translate } from './strings';

export function useT(): (key: string) => string {
  const { family } = useFamily();
  const language = family?.language;
  return (key: string) => translate(language, key);
}

export function useLang() {
  const { family } = useFamily();
  return normalizeLang(family?.language);
}
