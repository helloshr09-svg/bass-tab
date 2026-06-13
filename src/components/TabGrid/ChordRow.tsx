import { NOTES_PER_BEAT } from '@/types/song'

// Each beat cell = NOTES_PER_BEAT × 28px (w-7) = 112px = w-28
const BEAT_WIDTH = NOTES_PER_BEAT * 28

interface ChordRowProps {
  chords: string[]
  onChordChange: (beatIndex: number, chord: string) => void
}

export function ChordRow({ chords, onChordChange }: ChordRowProps) {
  return (
    <div className="flex h-8 bg-violet-50 border-b border-gray-200">
      {chords.map((chord, bi) => (
        <div
          key={bi}
          style={{ width: BEAT_WIDTH }}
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
