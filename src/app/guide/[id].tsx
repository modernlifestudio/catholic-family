import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { Banner, Button, EmptyState, Screen } from '../../components/ui';
import { getGuide } from '../../content/catalog';
import { guideLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = id ? getGuide(id) : null;
  const { isPremium, saved, toggleSaved, markProgress } = useFamily();
  if (!guide) {
    return (
      <Screen back title="Guide">
        <EmptyState title="Guide not found" body="This parent article is not in the library." />
      </Screen>
    );
  }
  const locked = guideLocked(guide.index, isPremium);
  return (
    <Reader
      kicker={guide.topic}
      title={guide.title}
      body={guide.body}
      locked={locked}
      saved={saved({ kind: 'guide', id: guide.id })}
      onToggleSaved={() => toggleSaved({ kind: 'guide', id: guide.id })}
      meta={{ cccRefs: guide.cccRefs, sources: guide.sources, status: guide.reviewStatus, scriptureRefs: guide.scriptureRefs }}
    >
      <Banner text="For parents. If a question needs a priest, catechist, doctor, or therapist, this article is not a substitute." />
      {!locked ? <Button label="Mark as read" tone="secondary" onPress={() => markProgress('guide', guide.id, 'completed')} /> : null}
    </Reader>
  );
}
