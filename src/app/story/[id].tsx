import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Reader } from '../../components/Reader';
import { ListenButton } from '../../components/Listen';
import { Button } from '../../components/ui';

const plainStory = (s: string) => s.replace(/[#*_>\[\]()`]/g, ' ').replace(/\s+/g, ' ').trim();
import { getBibleStory } from '../../content/catalog';
import { storyLocked } from '../../logic/premium';
import { storyWeekOf } from '../../logic/daily';
import { useFamily } from '../../state/FamilyContext';
import { useToday } from '../../state/useToday';
import { EmptyState } from '../../components/ui';
import { Screen } from '../../components/ui';

export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = id ? getBibleStory(id) : null;
  const { isPremium, saved, toggleSaved, markProgress } = useFamily();
  const today = useToday();
  const locked = story ? storyLocked(story.weekNumber, isPremium, story.id === today.storyId, storyWeekOf(today.storyId)) : false;

  useEffect(() => {
    if (story && !locked) markProgress('story', story.id, 'in_progress');
    // Record an open once per story. markProgress identity changes after the write.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story?.id, locked]);

  if (!story || story.kind !== 'bible-story') {
    return (
      <Screen back title="Story">
        <EmptyState title="This story is not in the library" body="It may have been opened from an old link." />
      </Screen>
    );
  }

  return (
    <Reader
      kicker={`Ages ${story.ageGroup} · ${story.readingMinutes} min`}
      title={story.title}
      body={story.body}
      locked={locked}
      saved={saved({ kind: 'story', id: story.id })}
      onToggleSaved={() => toggleSaved({ kind: 'story', id: story.id })}
      meta={{ scriptureRefs: story.scriptureRefs, cccRefs: story.cccRefs, sources: story.sources, status: story.reviewStatus }}
    >
      {!locked ? <ListenButton id={'story-' + story.id} text={story.title + '. ' + plainStory(story.body)} /> : null}
      {!locked ? (
        <Button label="Mark as read" tone="secondary" onPress={() => markProgress('story', story.id, 'completed')} />
      ) : null}
    </Reader>
  );
}
