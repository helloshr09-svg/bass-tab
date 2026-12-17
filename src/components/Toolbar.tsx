import { useSongStore } from '@/store/songStore'
import { TIME_SIGNATURES } from '@/types/song'
import { Icon } from '@/components/Icon'
import { KeySelector } from '@/components/KeySelector'
import { cn } from '@/utils'

const ICON_BUTTON =
  'w-10 h-10 grid place-items-center rounded-lg text-ink-soft hover:bg-desk hover:text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none'

// 편집 도구. 폰에서는 엄지가 닿는 화면 아래, 넓은 화면에서는 상단 바 밑에 놓인다
export function Toolbar() {
  const { song, setTimeSignature, undo, redo, past, future } = useSongStore()

  return (
    <div className="order-last sm:order-none shrink-0 bg-white border-t sm:border-t-0 sm:border-b border-line">
      <div className="max-w-[1640px] mx-auto h-14 px-3 sm:px-6 flex items-center justify-between sm:justify-start gap-2 sm:gap-4">
        <div className="flex">
          <button type="button" onClick={undo} disabled={past.length === 0} className={ICON_BUTTON} title="실행취소 (Ctrl+Z)" aria-label="실행취소">
            <Icon name="undo" />
          </button>
          <button type="button" onClick={redo} disabled={future.length === 0} className={ICON_BUTTON} title="다시실행 (Ctrl+Shift+Z)" aria-label="다시실행">
            <Icon name="redo" />
          </button>
        </div>

        <KeySelector />

        <div className="flex rounded-lg bg-desk p-1" role="group" aria-label="박자">
          {TIME_SIGNATURES.map((ts) => (
            <button
              key={ts}
              type="button"
              onClick={() => setTimeSignature(ts)}
              aria-pressed={song.timeSignature === ts}
              className={cn(
                'h-8 px-2.5 sm:px-3 text-sm rounded-md transition-colors',
                song.timeSignature === ts
                  ? 'bg-white font-bold shadow-sm ring-1 ring-black/5'
                  : 'text-ink-soft hover:text-ink',
              )}
            >
              {ts}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
