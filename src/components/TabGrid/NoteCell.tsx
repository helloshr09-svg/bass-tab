import { useEffect, useRef, useState } from 'react'
import type { Note } from '@/types/song'
import { cn } from '@/utils'

export type Direction = 'next' | 'prev' | 'up' | 'down'

interface NoteCellProps {
  note: Note
  cellPx: number
  isActive: boolean
  label: string
  onActivate: () => void
  onCommit: (fret: number | null) => void
  onNavigate: (dir: Direction) => void
  onDeactivate: () => void
}

export function NoteCell({
  note,
  cellPx,
  isActive,
  label,
  onActivate,
  onCommit,
  onNavigate,
  onDeactivate,
}: NoteCellProps) {
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const skipBlurRef = useRef(false)

  useEffect(() => {
    if (!isActive) return
    skipBlurRef.current = false
    setDraft(note.fret !== null ? String(note.fret) : '')
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
    return () => cancelAnimationFrame(raf)
  }, [isActive, note.fret])

  const parsedFret = (): number | null => {
    if (draft === '') return null
    const n = parseInt(draft, 10)
    return !isNaN(n) && n >= 0 && n <= 24 ? n : note.fret
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      skipBlurRef.current = true
      onDeactivate()
      return
    }

    const dirMap: Partial<Record<string, Direction>> = {
      ArrowRight: 'next',
      ArrowLeft: 'prev',
      ArrowUp: 'up',
      ArrowDown: 'down',
      Enter: 'next',
    }
    const dir = e.key === 'Tab' ? (e.shiftKey ? 'prev' : 'next') : dirMap[e.key]

    if (dir) {
      e.preventDefault()
      skipBlurRef.current = true
      onCommit(parsedFret())
      onNavigate(dir)
      // 더 이동할 곳이 없어 이 칸에 남은 경우를 위해 원래대로 돌린다
      requestAnimationFrame(() => {
        skipBlurRef.current = false
      })
    }
  }

  const handleBlur = () => {
    if (skipBlurRef.current) return
    onCommit(parsedFret())
    onDeactivate()
  }

  return (
    <div
      data-note-cell
      style={{ width: cellPx }}
      className={cn('group relative h-8 grid place-items-center', !isActive && 'cursor-pointer')}
      onClick={!isActive ? onActivate : undefined}
    >
      {/* 현 */}
      <span className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />

      {isActive ? (
        <input
          ref={inputRef}
          data-note-input
          value={draft}
          aria-label={label}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, '')
            if (raw === '' || parseInt(raw, 10) <= 24) setDraft(raw)
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="score-input absolute inset-y-0.5 -inset-x-1 z-10 text-center text-sm font-bold tabular-nums text-surf-800 bg-surf-50 rounded-md outline-none ring-2 ring-surf-600"
          maxLength={2}
        />
      ) : note.fret !== null ? (
        <span className="relative px-px bg-white text-sm leading-5 font-bold tabular-nums tracking-tighter group-hover:text-surf-700">
          {note.fret}
        </span>
      ) : (
        <span
          data-export-hidden
          className="relative w-2.5 h-2.5 rounded-full bg-surf-600 opacity-0 [@media(hover:hover)]:group-hover:opacity-40"
        />
      )}
    </div>
  )
}
