import { useSaveSong } from '@/hooks/useSaveSong'
import { useSongStore } from '@/store/songStore'
import { useSongLibraryStore, type LibraryEntry } from '@/store/songLibraryStore'
import { Icon } from '@/components/Icon'
import { cn } from '@/utils'

interface SongListProps {
  onClose: () => void
  onOpenSong: () => void  // 곡을 열거나 새로 만든 뒤
}

export function SongList({ onClose, onOpenSong }: SongListProps) {
  const { savedId, setSavedId, loadSong, newSong } = useSongStore()
  const { entries, remove } = useSongLibraryStore()
  const { isDirty } = useSaveSong()

  // 저장하지 않은 변경이 있으면 버려도 되는지 먼저 묻는다
  const canDiscard = () =>
    !isDirty || window.confirm('저장하지 않은 변경 내용이 사라집니다. 계속할까요?')

  const handleLoad = (entry: LibraryEntry) => {
    if (!canDiscard()) return
    loadSong(entry.song, entry.id)
    onOpenSong()
  }

  const handleNew = () => {
    if (!canDiscard()) return
    newSong()
    onOpenSong()
  }

  const handleDelete = (entry: LibraryEntry) => {
    if (!window.confirm(`'${entry.song.title || '제목 없는 곡'}'을(를) 삭제할까요?`)) return
    remove(entry.id)
    if (savedId === entry.id) setSavedId(null)
  }

  return (
    <aside className="w-72 h-full bg-white border-r border-line flex flex-col" aria-label="내 곡">
      <div className="h-16 pl-5 pr-3 flex items-center justify-between">
        <h2 className="font-bold">내 곡</h2>
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 grid place-items-center rounded-lg text-ink-soft hover:bg-desk"
          aria-label="목록 닫기"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={handleNew}
          className="w-full h-11 flex items-center justify-center gap-1.5 text-sm font-semibold text-surf-700 bg-surf-50 hover:bg-surf-100 rounded-lg transition-colors"
        >
          <Icon name="plus" className="w-4 h-4" />
          새 곡
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="px-5 py-8 text-sm text-center text-ink-soft">
          아직 저장한 곡이 없어요.
          <br />
          위쪽 저장 버튼을 누르면 여기에 모여요.
        </p>
      ) : (
        <ul className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {entries.map((entry) => {
            const isCurrent = savedId === entry.id
            return (
              <li
                key={entry.id}
                className={cn('flex items-center rounded-lg', isCurrent ? 'bg-surf-50' : 'hover:bg-desk')}
              >
                <button
                  type="button"
                  onClick={() => handleLoad(entry)}
                  aria-current={isCurrent || undefined}
                  className="flex-1 min-w-0 px-3 py-2.5 text-left"
                >
                  <span className={cn('block text-sm truncate', isCurrent ? 'font-bold text-surf-800' : 'font-medium')}>
                    {entry.song.title || '제목 없는 곡'}
                  </span>
                  <span className="block mt-0.5 text-xs text-ink-soft truncate">
                    {[entry.song.artist, new Date(entry.savedAt).toLocaleDateString('ko-KR')].filter(Boolean).join(' · ')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry)}
                  className="w-10 h-10 mr-1 grid place-items-center rounded-lg text-ink-faint hover:text-red-700 hover:bg-red-50"
                  title="삭제"
                  aria-label={`${entry.song.title || '제목 없는 곡'} 삭제`}
                >
                  <Icon name="trash" className="w-[18px] h-[18px]" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}
