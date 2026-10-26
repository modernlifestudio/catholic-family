import { AppText, Card, EmptyState, Field, Screen } from '../components/ui';
import { labelFor } from '../content/catalog';
import { AGE_LABELS } from '../logic/age';
import { childNote } from '../logic/family';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';

export default function ProgressScreen() {
  const { family, setChildNote } = useFamily();
  const t = useT();
  if (!family) return null;
  return (
    <Screen back title={t('progress_title')} kicker={t('progress_kicker')}>
      {family.children.map((child) => {
        const rows = Object.entries(family.progress).filter(([, value]) => value.childId === child.id);
        return (
          <Card key={child.id}>
            <AppText variant="label">{AGE_LABELS[child.ageBand]}</AppText>
            <AppText variant="heading">{child.displayName}</AppText>
            <Field
              testID={`note-${child.id}`}
              label={t('family_note')}
              value={childNote(family, child.id)}
              onChangeText={(value) => setChildNote(child.id, value)}
              placeholder={t('family_note_ph')}
              multiline
            />
            {rows.length === 0 ? (
              <EmptyState title={t('progress_empty')} body={t('progress_empty_body')} />
            ) : (
              rows.map(([key, value]) => {
                const parts = key.split(':');
                const kind = parts[1] ?? '';
                const id = parts.slice(2).join(':');
                const title = humanTitle(labelFor(kind, id));
                const kindKey = `kind_${kind}`;
                const kindLabel = t(kindKey) === kindKey ? t('kind_activity') : t(kindKey);
                return (
                  <Card key={key}>
                    <AppText variant="label">{value.status === 'completed' ? t('progress_completed') : t('progress_opened')}</AppText>
                    <AppText variant="heading">{title}</AppText>
                    <AppText variant="small">{kindLabel}</AppText>
                  </Card>
                );
              })
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

function humanTitle(value: string): string {
  if (!value || /^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(value)) {
    return value
      .split('-')
      .filter((part) => !/^\d+$/.test(part) && part.length > 1)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
  return value.replace(/^Mass Companion:\s*/i, '');
}
