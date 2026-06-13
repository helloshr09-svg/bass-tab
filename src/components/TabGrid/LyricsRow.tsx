interface LyricsRowProps {
  lyrics: string
  onLyricsChange: (v: string) => void
}

export function LyricsRow({ lyrics, onLyricsChange }: LyricsRowProps) {
  return (
    <div className="h-8 flex items-center px-2 bg-gray-50 border-t border-gray-200">
      <input
        value={lyrics}
        onChange={(e) => onLyricsChange(e.target.value)}
        placeholder="가사"
        className="w-full text-xs text-gray-600 bg-transparent outline-none placeholder:text-gray-400"
      />
    </div>
  )
}
