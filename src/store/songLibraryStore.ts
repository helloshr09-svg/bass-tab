import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Song } from '@/types/song'

export interface LibraryEntry {
  id: string
  savedAt: string
  song: Song
}

interface SongLibraryStore {
  entries: LibraryEntry[]
  upsert: (song: Song, id?: string) => string  // create or overwrite, returns id
  remove: (id: string) => void
}

export const useSongLibraryStore = create<SongLibraryStore>()(
  persist(
    (set, get) => ({
      entries: [],

      upsert: (song, id) => {
        const savedAt = new Date().toISOString()

        if (id && get().entries.some((e) => e.id === id)) {
          set((state) => ({
            entries: state.entries.map((e) =>
              e.id === id ? { ...e, song, savedAt } : e,
            ),
          }))
          return id
        }

        const newId = crypto.randomUUID()
        set((state) => ({
          entries: [...state.entries, { id: newId, savedAt, song }],
        }))
        return newId
      },

      remove: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),
    }),
    { name: 'bass-tab-songs' },
  ),
)
