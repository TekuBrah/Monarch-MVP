import { useSyncExternalStore } from 'react'

/**
 * ──────────────────────── HAS THIS DEVICE SEEN THE WELCOME? — Gate 120 ────────────────────────
 *
 * R120-1. One `localStorage` key, beside the theme's: `'1'` once the welcome has
 * been finished, skipped or left through Log In. It is a DEVICE fact, the same
 * category as the theme (`theme/themePreference.ts`), so:
 *  - it is NOT in the IndexedDB store, so there is no schema change and no
 *    seed-fingerprint change, and no tester's data is reset by it;
 *  - Reset data does NOT clear it (`persistence/store.ts` never touches
 *    `localStorage`);
 *  - nothing in the app clears it. Settings' "Show the welcome again" opens the
 *    welcome over Settings and leaves the key alone (R120-1 as amended): a
 *    cleared key made the guard send Back to the welcome instead of Settings.
 *
 * Decision 79 = G: every existing tester sees the welcome once on the first
 * deploy, because nobody has the key yet.
 *
 * STORAGE CAN THROW (blocked site data, some private modes). A device that
 * cannot keep the key still must not see the welcome again on every route
 * change of the same session, so what this session set is remembered in memory:
 * a write that storage refused wins over what storage holds, and a read that
 * throws falls back to it. On such a device the welcome shows once per launch —
 * the honest outcome when nothing can be kept. (Measured: a write that succeeds
 * beside a read that throws sent Log In straight back to the welcome before
 * the read fell back to the session's own value.)
 */
export const ONBOARDED_STORAGE_KEY = 'monarch-mvp:onboarded'
const DONE = '1'

/** A write that storage refused, kept for this session only. */
let refused: boolean | null = null
/** The last value this session set, whether or not storage kept it. */
let written: boolean | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const l of listeners) l()
}

/** True once the welcome is done on this device (or in this session). */
export function readOnboarded(): boolean {
  if (refused !== null) return refused
  try {
    return window.localStorage.getItem(ONBOARDED_STORAGE_KEY) === DONE
  } catch {
    return written ?? false
  }
}

/** Finish, Skip and Log In all call this (Decisions 81 = L, 82 = N). */
export function markOnboarded(): void {
  written = true
  try {
    window.localStorage.setItem(ONBOARDED_STORAGE_KEY, DONE)
    refused = null
  } catch {
    refused = true
  }
  notify()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Another tab finishing the welcome. `key` is null when that tab cleared
  // storage outright.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === ONBOARDED_STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** The flag, re-rendering on a change in this tab or another. */
export function useOnboarded(): boolean {
  return useSyncExternalStore(subscribe, readOnboarded)
}
