interface ChordRowProps {
  measureNumber: number
  chords: string[]
  onChordChange: (beatIndex: number, chord: string) => void
}

export function ChordRow({ measureNumber, chords, onChordChange }: ChordRowProps) {
  return (
    <div className="flex h-8">
      {chords.map((chord, bi) => (
        <div key={bi} className="flex-1 min-w-0 pl-0.5 pr-1">
          <input
            value={chord}
            onChange={(e) => onChordChange(bi, e.target.value)}
            placeholder={bi === 0 ? '코드' : ''}
            aria-label={`${measureNumber}번 마디 ${bi + 1}박 코드`}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="score-input w-full h-7 px-1 rounded text-sm font-bold text-surf-700 bg-desk/70 hover:bg-desk focus:bg-surf-50 outline-none focus:ring-2 focus:ring-surf-600 placeholder:font-normal placeholder:text-ink-faint"
          />
        </div>
      ))}
    </div>
  )
}
