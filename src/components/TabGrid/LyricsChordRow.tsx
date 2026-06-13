interface LyricsChordRowProps {
  chord: string
  lyrics: string
  onChordChange: (v: string) => void
  onLyricsChange: (v: string) => void
}

export function LyricsChordRow({ chord, lyrics, onChordChange, onLyricsChange }: LyricsChordRowProps) {
  return (
    <div className="h-12 flex items-center gap-1.5 px-1.5 bg-gray-50 border-b border-gray-200">
      <input
        value={chord}
        onChange={(e) => onChordChange(e.target.value)}
        placeholder="코드"
        className="w-14 h-7 px-1.5 text-xs font-bold text-violet-700 bg-white border border-gray-200 rounded
          focus:outline-none focus:ring-1 focus:ring-violet-400
          placeholder:font-normal placeholder:text-gray-400"
      />
      <input
        value={lyrics}
        onChange={(e) => onLyricsChange(e.target.value)}
        placeholder="가사"
        className="flex-1 min-w-0 h-7 px-1.5 text-xs text-gray-600 bg-white border border-gray-200 rounded
          focus:outline-none focus:ring-1 focus:ring-gray-400
          placeholder:text-gray-400"
      />
    </div>
  )
}
