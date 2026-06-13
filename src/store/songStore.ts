import { create } from 'zustand'
import {
  type BassString,
  type Measure,
  type Song,
  type TimeSignature,
  BASS_STRINGS,
  beatsPerMeasure,
  notesPerMeasure,
} from '@/types/song'

function createEmptyMeasure(ts: TimeSignature): Measure {
  const noteCount = notesPerMeasure(ts)
  const strings = Object.fromEntries(
    BASS_STRINGS.map((s) => [s, Array.from({ length: noteCount }, () => ({ fret: null }))]),
  ) as Measure['strings']
  return {
    strings,
    chords: Array.from({ length: beatsPerMeasure(ts) }, () => ''),
    lyrics: '',
  }
}

function deepCopyMeasure(measure: Measure): Measure {
  return {
    strings: Object.fromEntries(
      BASS_STRINGS.map((s) => [s, measure.strings[s].map((n) => ({ ...n }))]),
    ) as Measure['strings'],
    chords: [...measure.chords],
    lyrics: measure.lyrics,
  }
}

function resizeMeasure(measure: Measure, ts: TimeSignature): Measure {
  const noteCount = notesPerMeasure(ts)
  const beatCount = beatsPerMeasure(ts)

  const strings = Object.fromEntries(
    BASS_STRINGS.map((s) => {
      const cur = measure.strings[s]
      if (cur.length === noteCount) return [s, cur]
      if (cur.length > noteCount) return [s, cur.slice(0, noteCount)]
      return [s, [...cur, ...Array.from({ length: noteCount - cur.length }, () => ({ fret: null }))]]
    }),
  ) as Measure['strings']

  const chords = [
    ...measure.chords.slice(0, beatCount),
    ...Array.from({ length: Math.max(0, beatCount - measure.chords.length) }, () => ''),
  ]

  return { ...measure, strings, chords }
}

const DEFAULT_TS: TimeSignature = '4/4'

function createDefaultSong(): Song {
  return {
    title: '',
    artist: '',
    key: 'C',
    timeSignature: DEFAULT_TS,
    measures: [createEmptyMeasure(DEFAULT_TS)],
  }
}

interface SongStore {
  song: Song
  savedId: string | null
  updateSongInfo: (info: Partial<Pick<Song, 'title' | 'artist' | 'key'>>) => void
  setTimeSignature: (ts: TimeSignature) => void
  addMeasure: (afterIndex?: number) => void
  deleteMeasure: (index: number) => void
  copyMeasure: (index: number) => void
  setNote: (measureIndex: number, string: BassString, position: number, fret: number | null) => void
  setChord: (measureIndex: number, beatIndex: number, chord: string) => void
  setLyrics: (measureIndex: number, lyrics: string) => void
  loadSong: (song: Song) => void
  setSavedId: (id: string | null) => void
  newSong: () => void
}

export const useSongStore = create<SongStore>((set) => ({
  song: createDefaultSong(),
  savedId: null,

  updateSongInfo: (info) =>
    set((state) => ({ song: { ...state.song, ...info } })),

  setTimeSignature: (ts) =>
    set((state) => ({
      song: {
        ...state.song,
        timeSignature: ts,
        measures: state.song.measures.map((m) => resizeMeasure(m, ts)),
      },
    })),

  addMeasure: (afterIndex) =>
    set((state) => {
      const measures = [...state.song.measures]
      const insertAt = afterIndex !== undefined ? afterIndex + 1 : measures.length
      measures.splice(insertAt, 0, createEmptyMeasure(state.song.timeSignature))
      return { song: { ...state.song, measures } }
    }),

  deleteMeasure: (index) =>
    set((state) => {
      if (state.song.measures.length <= 1) return state
      return { song: { ...state.song, measures: state.song.measures.filter((_, i) => i !== index) } }
    }),

  copyMeasure: (index) =>
    set((state) => {
      const measures = [...state.song.measures]
      measures.splice(index + 1, 0, deepCopyMeasure(measures[index]))
      return { song: { ...state.song, measures } }
    }),

  setNote: (measureIndex, string, position, fret) =>
    set((state) => ({
      song: {
        ...state.song,
        measures: state.song.measures.map((m, i) => {
          if (i !== measureIndex) return m
          const notes = m.strings[string].map((n, p) => (p === position ? { fret } : n))
          return { ...m, strings: { ...m.strings, [string]: notes } }
        }),
      },
    })),

  setChord: (measureIndex, beatIndex, chord) =>
    set((state) => ({
      song: {
        ...state.song,
        measures: state.song.measures.map((m, i) => {
          if (i !== measureIndex) return m
          const chords = m.chords.map((c, bi) => (bi === beatIndex ? chord : c))
          return { ...m, chords }
        }),
      },
    })),

  setLyrics: (measureIndex, lyrics) =>
    set((state) => ({
      song: {
        ...state.song,
        measures: state.song.measures.map((m, i) => (i === measureIndex ? { ...m, lyrics } : m)),
      },
    })),

  loadSong: (song) => set({ song }),

  setSavedId: (id) => set({ savedId: id }),

  newSong: () => set({ song: createDefaultSong(), savedId: null }),
}))
