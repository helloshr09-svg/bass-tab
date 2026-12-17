import { isBlankSong, useSongStore } from '@/store/songStore'
import { useSongLibraryStore, type LibraryEntry } from '@/store/songLibraryStore'

interface SongListProps {
  onClose: () => void
}

export function SongList({ onClose }: SongListProps) {
  const { song, savedId, setSavedId, loadSong, newSong } = useSongStore()
  const { entries, upsert, remove } = useSongLibraryStore()

  const handleSave = () => {
    const id = upsert(song, savedId ?? undefined)
    setSavedId(id)
  }

  // 저장하지 않은 변경이 있으면 버려도 되는지 먼저 묻는다
  const canDiscard = () => {
    const saved = entries.find((e) => e.id === savedId)
    const isClean = saved ? JSON.stringify(saved.song) === JSON.stringify(song) : isBlankSong(song)
    return isClean || window.confirm('저장하지 않은 변경 내용이 사라집니다. 계속할까요?')
  }

  const handleLoad = (entry: LibraryEntry) => {
    if (canDiscard()) loadSong(entry.song, entry.id)
  }

  const handleNew = () => {
    if (canDiscard()) newSong()
  }

  const handleDelete = (e: React.MouseEvent, entry: LibraryEntry) => {
    e.stopPropagation()
    if (!window.confirm(`'${entry.song.title || '(제목 없음)'}'을(를) 삭제할까요?`)) return
    remove(entry.id)
    if (savedId === entry.id) setSavedId(null)
  }

  return (
    <aside className="w-60 h-screen bg-white border-r border-gray-200 flex flex-col shrink-0">

      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-700">저장된 곡</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* 곡 목록 */}
      <ul className="flex-1 overflow-y-auto">
        {entries.length === 0 && (
          <li className="text-xs text-gray-400 text-center mt-10">저장된 곡이 없습니다</li>
        )}
        {entries.map((entry) => (
          <li
            key={entry.id}
            onClick={() => handleLoad(entry)}
            className={[
              'group px-4 py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50',
              'flex items-start justify-between gap-2',
              savedId === entry.id ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : '',
            ].join(' ')}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {entry.song.title || '(제목 없음)'}
              </p>
              <p className="text-xs text-gray-500 truncate">{entry.song.artist || '—'}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(entry.savedAt).toLocaleDateString('ko-KR')}
              </p>
            </div>
            <button
              onClick={(e) => handleDelete(e, entry)}
              className="shrink-0 text-gray-400 hover:text-red-400 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity -my-1 w-8 h-8 text-base leading-none"
              title="삭제"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {/* 액션 버튼 */}
      <div className="p-3 border-t border-gray-200 flex gap-2">
        <button
          onClick={handleNew}
          className="flex-1 py-1.5 text-sm border border-gray-300 rounded text-gray-600 hover:bg-gray-50 transition-colors"
        >
          새 곡
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-1.5 text-sm bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors font-medium"
        >
          {savedId ? '덮어쓰기' : '저장'}
        </button>
      </div>

    </aside>
  )
}
