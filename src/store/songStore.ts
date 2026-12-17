import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  type BassString,
  type Measure,
  type Song,
  type TimeSignature,
  BASS_STRINGS,
  beatsPerMeasure,
  notesPerMeasure,
} from '@/types/song'
import { transposeSong } from '@/utils/transpose'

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

// 저장할 내용이 전혀 없는 곡인지 (새 곡 상태 그대로인지)
export function isBlankSong(song: Song): boolean {
  return (
    !song.title &&
    !song.artist &&
    song.measures.every(
      (m) =>
        !m.lyrics &&
        m.chords.every((c) => !c) &&
        BASS_STRINGS.every((s) => m.strings[s].every((n) => n.fret === null)),
    )
  )
}

const HISTORY_LIMIT = 100
const COALESCE_MS = 1000  // 같은 입력칸의 연속 타이핑은 실행취소 한 번으로 묶는다

interface SongStore {
  song: Song
  savedId: string | null
  past: Song[]
  future: Song[]
  updateSongInfo: (info: Partial<Pick<Song, 'title' | 'artist'>>) => void
  setTimeSignature: (ts: TimeSignature) => void
  addMeasure: (afterIndex?: number) => void
  deleteMeasure: (index: number) => void
  copyMeasure: (index: number) => void
  setNote: (measureIndex: number, string: BassString, position: number, fret: number | null) => void
  setChord: (measureIndex: number, beatIndex: number, chord: string) => void
  setLyrics: (measureIndex: number, lyrics: string) => void
  loadSong: (song: Song, savedId: string | null) => void
  setSavedId: (id: string | null) => void
  newSong: () => void
  transpose: (semitones: number) => void
  undo: () => void
  redo: () => void
}

export const useSongStore = create<SongStore>()(
  persist(
    (set) => {
      let lastTag: string | null = null
      let lastAt = 0

      // 곡을 바꾸는 모든 편집은 여기를 거쳐 실행취소 기록을 남긴다
      const edit = (fn: (song: Song) => Song, tag: string | null = null) =>
        set((state) => {
          const song = fn(state.song)
          if (song === state.song) return state
          const now = Date.now()
          const merge = tag !== null && tag === lastTag && now - lastAt < COALESCE_MS
          lastTag = tag
          lastAt = now
          return {
            song,
            past: merge ? state.past : [...state.past, state.song].slice(-HISTORY_LIMIT),
            future: [],
          }
        })

      const editMeasure = (index: number, fn: (m: Measure) => Measure, tag: string | null = null) =>
        edit((song) => {
          const current = song.measures[index]
          if (!current) return song
          const next = fn(current)
          if (next === current) return song
          return { ...song, measures: song.measures.map((m, i) => (i === index ? next : m)) }
        }, tag)

      // 다른 곡으로 바뀌면 이전 곡의 기록은 버린다
      const open = (song: Song, savedId: string | null) => {
        lastTag = null
        set({ song, savedId, past: [], future: [] })
      }

      return {
        song: createDefaultSong(),
        savedId: null,
        past: [],
        future: [],

        updateSongInfo: (info) =>
          edit((song) => ({ ...song, ...info }), `info:${Object.keys(info).join()}`),

        setTimeSignature: (ts) =>
          edit((song) =>
            song.timeSignature === ts
              ? song
              : { ...song, timeSignature: ts, measures: song.measures.map((m) => resizeMeasure(m, ts)) },
          ),

        addMeasure: (afterIndex) =>
          edit((song) => {
            const measures = [...song.measures]
            const insertAt = afterIndex !== undefined ? afterIndex + 1 : measures.length
            measures.splice(insertAt, 0, createEmptyMeasure(song.timeSignature))
            return { ...song, measures }
          }),

        deleteMeasure: (index) =>
          edit((song) =>
            song.measures.length <= 1
              ? song
              : { ...song, measures: song.measures.filter((_, i) => i !== index) },
          ),

        copyMeasure: (index) =>
          edit((song) => {
            const measures = [...song.measures]
            measures.splice(index + 1, 0, deepCopyMeasure(measures[index]))
            return { ...song, measures }
          }),

        setNote: (measureIndex, string, position, fret) =>
          editMeasure(measureIndex, (m) => {
            if (m.strings[string][position]?.fret === fret) return m
            const notes = m.strings[string].map((n, p) => (p === position ? { fret } : n))
            return { ...m, strings: { ...m.strings, [string]: notes } }
          }),

        setChord: (measureIndex, beatIndex, chord) =>
          editMeasure(
            measureIndex,
            (m) => ({ ...m, chords: m.chords.map((c, bi) => (bi === beatIndex ? chord : c)) }),
            `chord:${measureIndex}:${beatIndex}`,
          ),

        setLyrics: (measureIndex, lyrics) =>
          editMeasure(measureIndex, (m) => ({ ...m, lyrics }), `lyrics:${measureIndex}`),

        transpose: (semitones) => edit((song) => transposeSong(song, semitones)),

        loadSong: (song, savedId) => open(song, savedId),

        setSavedId: (id) => set({ savedId: id }),

        newSong: () => open(createDefaultSong(), null),

        undo: () => {
          lastTag = null
          set((state) => {
            const prev = state.past[state.past.length - 1]
            if (!prev) return state
            return { song: prev, past: state.past.slice(0, -1), future: [state.song, ...state.future] }
          })
        },

        redo: () => {
          lastTag = null
          set((state) => {
            const [next, ...rest] = state.future
            if (!next) return state
            return { song: next, past: [...state.past, state.song], future: rest }
          })
        },
      }
    },
    {
      // 작업 중인 곡을 자동 보관해 새로고침해도 이어서 편집할 수 있게 한다
      name: 'bass-tab-current',
      partialize: (state) => ({ song: state.song, savedId: state.savedId }),
    },
  ),
)
