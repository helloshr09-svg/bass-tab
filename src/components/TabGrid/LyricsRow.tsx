interface LyricsRowProps {
  measureNumber: number
  lyrics: string
  onLyricsChange: (v: string) => void
}

export function LyricsRow({ measureNumber, lyrics, onLyricsChange }: LyricsRowProps) {
  return (
    <div className="h-8 pl-0.5 pr-1">
      <input
        value={lyrics}
        onChange={(e) => onLyricsChange(e.target.value)}
        placeholder="가사"
        aria-label={`${measureNumber}번 마디 가사`}
        className="score-input w-full h-7 px-1 rounded text-sm text-ink bg-desk/70 hover:bg-desk focus:bg-surf-50 outline-none focus:ring-2 focus:ring-surf-600 placeholder:text-ink-faint"
      />
    </div>
  )
}
