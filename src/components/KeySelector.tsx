import { useSongStore } from '@/store/songStore'
import { Icon } from '@/components/Icon'

const BUTTON = 'w-10 h-10 grid place-items-center text-ink-soft hover:bg-desk hover:text-ink transition-colors'

export function KeySelector() {
  const { song, transpose } = useSongStore()

  return (
    <div className="flex items-center rounded-lg bg-white ring-1 ring-line overflow-hidden" role="group" aria-label="조옮김">
      <button type="button" onClick={() => transpose(-1)} className={BUTTON} title="반음 내리기" aria-label="반음 내리기">
        <Icon name="minus" className="w-4 h-4" />
      </button>
      <span className="min-w-[3.25rem] text-center text-sm whitespace-nowrap" aria-live="polite">
        <span className="text-ink-faint">키 </span>
        <b>{song.key}</b>
      </span>
      <button type="button" onClick={() => transpose(1)} className={BUTTON} title="반음 올리기" aria-label="반음 올리기">
        <Icon name="plus" className="w-4 h-4" />
      </button>
    </div>
  )
}
