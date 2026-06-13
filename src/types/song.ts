export type BassString = 'G' | 'D' | 'A' | 'E'
export const BASS_STRINGS: readonly BassString[] = ['G', 'D', 'A', 'E'] as const

export type MusicKey =
  | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F'
  | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B'
export const MUSIC_KEYS: readonly MusicKey[] = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const

export type TimeSignature = '4/4' | '3/4'
export const TIME_SIGNATURES: readonly TimeSignature[] = ['4/4', '3/4'] as const

export const NOTES_PER_BEAT = 4  // 16th notes per quarter note

export const beatsPerMeasure = (ts: TimeSignature): number => (ts === '4/4' ? 4 : 3)
export const notesPerMeasure = (ts: TimeSignature): number => beatsPerMeasure(ts) * NOTES_PER_BEAT

export interface Note {
  fret: number | null
}

export type MeasureStrings = Record<BassString, Note[]>

export interface Measure {
  strings: MeasureStrings
  chords: string[]  // length === beatsPerMeasure
  lyrics: string
}

export interface Song {
  title: string
  artist: string
  key: MusicKey
  timeSignature: TimeSignature
  measures: Measure[]
}
