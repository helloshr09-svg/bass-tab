import { NOTES_PER_BEAT } from '@/types/song'

interface ChordRowProps {
  chords: string[]
  cellPx: number
  onChordChange: (beatIndex: number, chord: string) => void
}

export function ChordRow({ chords, cellPx, onChordChange }: ChordRowProps) {
  const beatWidth = NOTES_PER_BEAT * cellPx

  return (
    <div className="flex h-8 bg-violet-50 border-b border-gray-200">
      {chords.map((chord, bi) => (
        <div
          key={bi}
          style={{ width: beatWidth }}
          className="flex items-center px-1.5 border-r border-violet-200 last:border-r-0"
        >
          <input
            value={chord}
            onChange={(e) => onChordChange(bi, e.target.value)}
            placeholder="—"
            className="w-full text-xs font-bold text-violet-700 bg-transparent outline-none placeholder:text-violet-300"
          />
        </div>
      ))}
    </div>
  )
}
