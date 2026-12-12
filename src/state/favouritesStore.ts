import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { createFavouritesStore, emptyCollections, type CollectionId, type Collections, type FavItem } from '../logic/uxWave3';

const store = createFavouritesStore(AsyncStorage);

/** Favourites collections (Saved, Bedtime, Sunday, Favourite Saints), on this device only. */
export function useCollections() {
  const [collections, setCollections] = useState<Collections>(emptyCollections());
  useEffect(() => {
    void store.load().then(setCollections);
  }, []);
  const toggle = useCallback(async (collection: CollectionId, item: FavItem) => {
    setCollections(await store.toggle(collection, item));
  }, []);
  return { collections, toggle };
}
