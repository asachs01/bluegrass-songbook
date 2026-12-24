/**
 * The setlist as React state: the list that shipped with the app, with this
 * phone's key changes laid over it. The list is imported at build time, as the
 * charts are, so nothing is fetched; it is read by cast because
 * `scripts/setlistFile.test.ts` checks it in CI. Only the key changes are saved,
 * against the list's identity, so a new list starts clean. `browserStorage`
 * falls back to memory when the browser blocks storage, and reading `window`
 * waits for the first render.
 */
import { useCallback, useMemo, useState } from "react";
import jamFile from "../../content/setlist.json";
import { listId, type JamList } from "../lib/jamList";
import {
  KEY_PICKS_STORAGE_KEY, parseKeyPicks, serializeKeyPicks, type KeyPicks,
} from "../lib/keyPicks";
import type { Key } from "../lib/pitch";
import { setlistFrom, type Setlist } from "../lib/setlist";
import { browserStorage } from "../lib/storage";

const LIST = jamFile as unknown as JamList;
const LIST_ID = listId(LIST);

export function useSetlist(): { setlist: Setlist; setKey: (id: string, key: Key) => void } {
  const storage = useMemo(() => browserStorage(KEY_PICKS_STORAGE_KEY), []);
  const [picks, setPicks] = useState<KeyPicks>(() => parseKeyPicks(storage.read(), LIST_ID));
  const setlist = useMemo(() => setlistFrom(LIST, picks), [picks]);
  const setKey = useCallback(
    (id: string, key: Key) => {
      const next = { ...picks, [id]: key };
      setPicks(next);
      storage.write(serializeKeyPicks(LIST_ID, next));
    },
    [picks, storage],
  );
  return { setlist, setKey };
}
