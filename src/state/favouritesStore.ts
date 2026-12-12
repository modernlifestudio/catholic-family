import { useCallback, useEffect, useState } from 'react';
import { onRemoteApplied, syncedStorage } from './syncSignal';
import { createFavouritesStore, emptyCollections, FAVOURITES_KEY, type CollectionId, type Collections, type FavItem } from '../logic/uxWave3';

const store = createFavouritesStore(syncedStorage);

/** Saved in AsyncStorage (mirrored to iCloud by syncedStorage). Favourites collections (Saved, Bedtime, Sunday, Favourite Saints) saved on this device and in iCloud. */
export function useCollections() {
  const [collections, setCollections] = useState<Collections>(emptyCollections());
  useEffect(() => {
    void store.load().then(setCollections);
    return onRemoteApplied((keys) => {
      if (keys.includes(FAVOURITES_KEY)) void store.load().then(setCollections);
    });
  }, []);
  const toggle = useCallback(async (collection: CollectionId, item: FavItem) => {
    setCollections(await store.toggle(collection, item));
  }, []);
  return { collections, toggle };
}
