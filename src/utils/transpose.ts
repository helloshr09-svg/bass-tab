import { type BassString, type Measure, type Song, BASS_STRINGS, MUSIC_KEYS } from '@/types/song'

const MAX_FRET = 24
const STRING_INTERVAL = 5  // 4현 베이스는 인접한 현이 모두 완전4도(반음 5개) 간격

const SHARP_NAMES: readonly string[] = MUSIC_KEYS
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const LETTER_SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

const mod12 = (n: number) => ((n % 12) + 12) % 12

const CHORD_PATTERN =
  /^([A-G])([#b]?)((?:maj|min|dim|aug|sus|add|omit|no|m|M|\d|[#b+\-(),°øΔ]|\/\d)*)(?:\/([A-G])([#b]?))?$/

function transposeRoot(letter: string, accidental: string, semitones: number): string {
  const offset = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0
  const names = accidental === 'b' ? FLAT_NAMES : SHARP_NAMES
  return names[mod12(LETTER_SEMITONE[letter] + offset + semitones)]
}

// 코드로 해석되지 않는 글자(N.C. 등)는 그대로 둔다
export function transposeChord(chord: string, semitones: number): string {
  const match = CHORD_PATTERN.exec(chord.trim())
  if (!match) return chord
  const [, root, accidental, quality, bass, bassAccidental] = match
  const slash = bass ? `/${transposeRoot(bass, bassAccidental, semitones)}` : ''
  return transposeRoot(root, accidental, semitones) + quality + slash
}

function transposeStrings(strings: Measure['strings'], semitones: number): Measure['strings'] {
  const result = Object.fromEntries(
    BASS_STRINGS.map((s) => [s, strings[s].map(() => ({ fret: null as number | null }))]),
  ) as Measure['strings']
  const outOfRange: { stringIndex: number; position: number; fret: number }[] = []

  BASS_STRINGS.forEach((s, stringIndex) =>
    strings[s].forEach(({ fret }, position) => {
      if (fret === null) return
      const next = fret + semitones
      if (next >= 0 && next <= MAX_FRET) result[s][position] = { fret: next }
      else outOfRange.push({ stringIndex, position, fret: next })
    }),
  )

  // 지판을 벗어난 음은 같은 음높이의 옆 현으로 옮기고, 자리가 없으면 옥타브를 바꾼다
  for (const { stringIndex, position, fret } of outOfRange) {
    const low = fret < 0
    const neighbor: BassString | undefined = BASS_STRINGS[stringIndex + (low ? 1 : -1)]
    if (neighbor && result[neighbor][position].fret === null) {
      result[neighbor][position] = { fret: fret + (low ? STRING_INTERVAL : -STRING_INTERVAL) }
    } else {
      result[BASS_STRINGS[stringIndex]][position] = { fret: fret + (low ? 12 : -12) }
    }
  }
  return result
}

export function transposeSong(song: Song, semitones: number): Song {
  return {
    ...song,
    key: MUSIC_KEYS[mod12(MUSIC_KEYS.indexOf(song.key) + semitones)],
    measures: song.measures.map((m) => ({
      ...m,
      strings: transposeStrings(m.strings, semitones),
      chords: m.chords.map((c) => transposeChord(c, semitones)),
    })),
  }
}
