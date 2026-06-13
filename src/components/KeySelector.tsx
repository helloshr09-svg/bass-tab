import { useSongStore } from '@/store/songStore'
import { MUSIC_KEYS } from '@/types/song'
import { useTranspose } from '@/hooks/useTranspose'

export function KeySelector() {
  const { song } = useSongStore()
  const transpose = useTranspose()

  const currentIndex = MUSIC_KEYS.indexOf(song.key)

  const shift = (delta: 1 | -1) => {
    const nextKey = MUSIC_KEYS[(currentIndex + delta + 12) % 12]
    transpose(song, song.key, nextKey)
  }

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => shift(-1)}
        className="w-7 h-7 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors text-sm"
        title="반음 내리기"
      >
        ▼
      </button>
      <span className="w-9 text-center text-sm font-bold text-gray-800">{song.key}</span>
      <button
        onClick={() => shift(1)}
        className="w-7 h-7 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors text-sm"
        title="반음 올리기"
      >
        ▲
      </button>
    </div>
  )
}
