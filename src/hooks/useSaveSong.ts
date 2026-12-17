import { useMemo } from 'react'
import { isBlankSong, useSongStore } from '@/store/songStore'
import { useSongLibraryStore } from '@/store/songLibraryStore'

// 현재 곡을 목록에 저장하고, 저장되지 않은 변경이 있는지 알려준다
export function useSaveSong() {
  const { song, savedId, setSavedId } = useSongStore()
  const { entries, upsert } = useSongLibraryStore()

  const saved = entries.find((e) => e.id === savedId)
  const isDirty = useMemo(
    () => (saved ? JSON.stringify(saved.song) !== JSON.stringify(song) : !isBlankSong(song)),
    [saved, song],
  )

  const save = () => setSavedId(upsert(song, savedId ?? undefined))

  return { save, isDirty, isSaved: saved !== undefined && !isDirty }
}
