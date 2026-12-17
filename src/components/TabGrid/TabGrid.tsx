import { useState } from 'react'
import { useSongStore } from '@/store/songStore'
import { BASS_STRINGS, NOTES_PER_BEAT, notesPerMeasure } from '@/types/song'
import { NoteCell, type Direction } from './NoteCell'
import { ChordRow } from './ChordRow'
import { LyricsRow } from './LyricsRow'
import { MeasureHeader } from './MeasureHeader'

interface ActiveCell {
  measureIndex: number
  stringIndex: number
  position: number
}

const LAST_STRING_IDX = BASS_STRINGS.length - 1
const LABEL_PX = 20
const MIN_CELL_PX = 17

// 가로 스크롤 없이 폭에 맞도록 한 줄의 마디 수와 칸 크기를 정한다
function fitLayout(width: number, noteCount: number) {
  const available = width - LABEL_PX - 2
  const measuresPerRow = [4, 2].find((n) => available / (n * noteCount) >= MIN_CELL_PX) ?? 1
  const cellPx = available / (measuresPerRow * noteCount)
  return { measuresPerRow, cellPx: Math.max(16, Math.floor(cellPx * 4) / 4) }
}

interface TabGridProps {
  width: number  // 악보를 그릴 수 있는 폭(px)
}

export function TabGrid({ width }: TabGridProps) {
  const { song, setNote, setLyrics, setChord, addMeasure, copyMeasure, deleteMeasure } = useSongStore()
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null)

  const noteCount = notesPerMeasure(song.timeSignature)
  const { measuresPerRow, cellPx } = fitLayout(width, noteCount)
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

  const rows: number[][] = []
  for (let i = 0; i < song.measures.length; i += measuresPerRow) {
    rows.push(
      Array.from({ length: measuresPerRow }, (_, j) => i + j).filter(
        (idx) => idx < song.measures.length,
      ),
    )
  }

  return (
    <div className="space-y-5">
      {rows.map((measureIndices) => (
        <div key={measureIndices[0]} data-tab-row className="flex">

          {/* 현 이름 */}
          <div className="shrink-0 pt-16" style={{ width: LABEL_PX }}>
            {BASS_STRINGS.map((s) => (
              <div key={s} className="h-8 flex items-center text-xs font-semibold text-ink-faint">
                {s}
              </div>
            ))}
          </div>

          {measureIndices.map((mi, column) => {
            const measure = song.measures[mi]
            return (
              <div key={mi} className="shrink-0" style={{ width: cellPx * noteCount }}>
                <MeasureHeader
                  number={mi + 1}
                  canDelete={song.measures.length > 1}
                  onCopy={() => copyMeasure(mi)}
                  onInsert={() => addMeasure(mi)}
                  onDelete={() => deleteMeasure(mi)}
                />

                <ChordRow
                  measureNumber={mi + 1}
                  chords={measure.chords}
                  onChordChange={(bi, chord) => setChord(mi, bi, chord)}
                />

                <div className="relative">
                  {/* 박 구분선과 마디선: 첫 현에서 마지막 현까지 */}
                  {positions
                    .filter((pos) => pos !== 0 && pos % NOTES_PER_BEAT === 0)
                    .map((pos) => (
                      <span key={pos} className="absolute inset-y-4 w-px bg-line" style={{ left: pos * cellPx }} />
                    ))}
                  {column === 0 && <span className="absolute inset-y-4 left-0 w-0.5 bg-ink" />}
                  <span className="absolute inset-y-4 -right-px w-0.5 bg-ink" />

                  {BASS_STRINGS.map((s, si) => (
                    <div key={s} data-string={s} className="flex">
                      {positions.map((pos) => (
                        <NoteCell
                          key={pos}
                          note={measure.strings[s][pos]}
                          cellPx={cellPx}
                          label={`${mi + 1}번 마디 ${s}현 ${pos + 1}번째 칸 프렛`}
                          isActive={
                            activeCell?.measureIndex === mi &&
                            activeCell.stringIndex === si &&
                            activeCell.position === pos
                          }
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
                </div>

                <LyricsRow
                  measureNumber={mi + 1}
                  lyrics={measure.lyrics}
                  onLyricsChange={(v) => setLyrics(mi, v)}
                />
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
