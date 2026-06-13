import { useState } from 'react'
import { useSongStore } from '@/store/songStore'
import { BASS_STRINGS, NOTES_PER_BEAT, notesPerMeasure } from '@/types/song'
import { cn } from '@/utils'
import { NoteCell, type Direction } from './NoteCell'
import { ChordRow } from './ChordRow'
import { LyricsRow } from './LyricsRow'

interface ActiveCell {
  measureIndex: number
  stringIndex: number
  position: number
}

const LAST_STRING_IDX = BASS_STRINGS.length - 1
const MEASURES_PER_ROW = 2

export function TabGrid() {
  const { song, setNote, setLyrics, setChord } = useSongStore()
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null)

  const noteCount = notesPerMeasure(song.timeSignature)
  const positions = Array.from({ length: noteCount }, (_, i) => i)

  const navigate = (from: ActiveCell, dir: Direction) => {
    const { measureIndex: mi, stringIndex: si, position: pos } = from
    const lastMeasure = song.measures.length - 1

    switch (dir) {
      case 'next':
        if (pos < noteCount - 1) return setActiveCell({ measureIndex: mi, stringIndex: si, position: pos + 1 })
        if (mi < lastMeasure) return setActiveCell({ measureIndex: mi + 1, stringIndex: si, position: 0 })
        return setActiveCell(null)
      case 'prev':
        if (pos > 0) return setActiveCell({ measureIndex: mi, stringIndex: si, position: pos - 1 })
        if (mi > 0) return setActiveCell({ measureIndex: mi - 1, stringIndex: si, position: noteCount - 1 })
        return setActiveCell(null)
      case 'up':
        if (si > 0) setActiveCell({ measureIndex: mi, stringIndex: si - 1, position: pos })
        break
      case 'down':
        if (si < LAST_STRING_IDX) setActiveCell({ measureIndex: mi, stringIndex: si + 1, position: pos })
        break
    }
  }

  // 2마디씩 묶어서 행 구성
  const rows: number[][] = []
  for (let i = 0; i < song.measures.length; i += MEASURES_PER_ROW) {
    rows.push(
      Array.from({ length: MEASURES_PER_ROW }, (_, j) => i + j).filter(
        (idx) => idx < song.measures.length,
      ),
    )
  }

  return (
    <div className="space-y-2">
      {rows.map((measureIndices, rowIdx) => (
        <div key={rowIdx} className="flex overflow-x-auto">

          {/* 현 라벨 */}
          <div className="sticky left-0 z-10 flex flex-col shrink-0 bg-white border-r-2 border-r-gray-700 shadow-[2px_0_4px_rgba(0,0,0,0.05)]">
            <div className="h-8 border-b border-gray-200" />
            {BASS_STRINGS.map((s, si) => (
              <div
                key={s}
                className={cn(
                  'w-8 h-8 flex items-center justify-center text-xs font-bold text-gray-500',
                  si === 0 && 'border-t-2 border-t-gray-700',
                  si === LAST_STRING_IDX
                    ? 'border-b-2 border-b-gray-700'
                    : 'border-b border-b-gray-200',
                )}
              >
                {s}
              </div>
            ))}
            <div className="h-8 border-t border-gray-200" />
          </div>

          {/* 마디들 */}
          {measureIndices.map((mi) => {
            const measure = song.measures[mi]
            return (
              <div key={mi} className="border-r-2 border-r-gray-700 shrink-0">

                {/* 박자별 코드 */}
                <ChordRow
                  chords={measure.chords}
                  onChordChange={(bi, chord) => setChord(mi, bi, chord)}
                />

                {/* 현 × 음표 그리드 */}
                {BASS_STRINGS.map((s, si) => (
                  <div
                    key={s}
                    className={cn('flex', si === 0 && 'border-t-2 border-t-gray-700')}
                  >
                    {positions.map((pos) => (
                      <NoteCell
                        key={pos}
                        note={measure.strings[s][pos]}
                        isActive={
                          activeCell?.measureIndex === mi &&
                          activeCell.stringIndex === si &&
                          activeCell.position === pos
                        }
                        isBeatDivider={pos !== 0 && pos % NOTES_PER_BEAT === 0}
                        isLastString={si === LAST_STRING_IDX}
                        onActivate={() =>
                          setActiveCell({ measureIndex: mi, stringIndex: si, position: pos })
                        }
                        onCommit={(fret) => setNote(mi, s, pos, fret)}
                        onNavigate={(dir) =>
                          navigate({ measureIndex: mi, stringIndex: si, position: pos }, dir)
                        }
                        onDeactivate={() => setActiveCell(null)}
                      />
                    ))}
                  </div>
                ))}

                {/* 가사 */}
                <LyricsRow
                  lyrics={measure.lyrics}
                  onLyricsChange={(v) => setLyrics(mi, v)}
                />
              </div>
            )
          })}

          {/* 마지막 행에 빈 마디 슬롯이 있으면 너비 맞춤용 placeholder */}
          {measureIndices.length < MEASURES_PER_ROW && (
            <div
              style={{ width: noteCount * 28 }}
              className="shrink-0 opacity-0 pointer-events-none"
            />
          )}

        </div>
      ))}
    </div>
  )
}
