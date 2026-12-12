import type { ReactNode } from 'react';
import { View } from 'react-native';
import { FavouriteButton, PremiumPanel, Screen, Sources } from './ui';
import { Markdown } from './Markdown';

type SourceProps = {
  scriptureRefs?: string[];
  cccRefs?: string[];
  sources?: string[];
  status?: string;
};

export function Reader({
  title,
  kicker,
  body,
  locked,
  saved,
  onToggleSaved,
  meta,
  children,
}: {
  title: string;
  kicker?: string;
  body?: string;
  locked?: boolean;
  saved?: boolean;
  onToggleSaved?: () => void;
  meta?: SourceProps;
  children?: ReactNode;
}) {
  return (
    <Screen back title={title} kicker={kicker}>
      {onToggleSaved ? (
        <View style={{ alignItems: 'flex-end', marginTop: -8 }}>
          <FavouriteButton saved={!!saved} onPress={onToggleSaved} />
        </View>
      ) : null}
      {children}
      {body ? <Markdown markdown={body} teaser={locked} hideTitle /> : null}
      {locked ? <PremiumPanel /> : null}
      {meta ? <Sources {...meta} /> : null}
    </Screen>
  );
}
