import { useCallback } from 'react'
import { type MusicKey, type Song, BASS_STRINGS } from '@/types/song'
import { useSongStore } from '@/store/songStore'

const KEY_SEMITONE: Record<MusicKey, number> = {
  C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
  'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
}

function transposeFret(fret: number, semitones: number): number {
  const result = fret + semitones
  if (result < 0) return result + 12
  if (result > 24) return result - 12
  return result
}

export function useTranspose() {
  const { loadSong } = useSongStore()

  const transpose = useCallback(
    (song: Song, fromKey: MusicKey, toKey: MusicKey) => {
      const diff = KEY_SEMITONE[toKey] - KEY_SEMITONE[fromKey]

      const measures = song.measures.map((measure) => ({
        ...measure,
        strings: Object.fromEntries(
          BASS_STRINGS.map((s) => [
            s,
            measure.strings[s].map((note) =>
              note.fret === null ? note : { fret: transposeFret(note.fret, diff) },
            ),
          ]),
        ) as typeof measure.strings,
      }))

      loadSong({ ...song, key: toKey, measures })
    },
    [loadSong],
  )

  return transpose
}
