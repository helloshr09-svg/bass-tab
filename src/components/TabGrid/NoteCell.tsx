import { useEffect, useRef, useState } from 'react'
import type { Note } from '@/types/song'
import { cn } from '@/utils'

export type Direction = 'next' | 'prev' | 'up' | 'down'

interface NoteCellProps {
  note: Note
  cellPx: number
  isActive: boolean
  isBeatDivider: boolean
  isLastString: boolean
  onActivate: () => void
  onCommit: (fret: number | null) => void
  onNavigate: (dir: Direction) => void
  onDeactivate: () => void
}

export function NoteCell({
  note,
  cellPx,
  isActive,
  isBeatDivider,
  isLastString,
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
      style={{ width: cellPx, height: 32 }}
      className={cn(
        'relative flex items-center justify-center',
        isBeatDivider ? 'border-l-2 border-l-gray-400' : 'border-l border-l-gray-300',
        isLastString ? 'border-b-2 border-b-gray-700' : 'border-b-2 border-b-gray-400',
        isActive
          ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-400 z-10'
          : 'hover:bg-gray-50 cursor-pointer',
      )}
      onClick={!isActive ? onActivate : undefined}
    >
      {isActive ? (
        <input
          ref={inputRef}
          data-note-input
          value={draft}
          inputMode="numeric"
          pattern="[0-9]*"
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, '')
            if (raw === '' || parseInt(raw, 10) <= 24) setDraft(raw)
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full h-full text-center text-xs font-mono font-bold text-indigo-700 bg-transparent outline-none caret-indigo-500"
          maxLength={2}
        />
      ) : (
        <span
          className={cn(
            'text-xs font-mono',
            note.fret !== null ? 'text-gray-800 font-semibold' : 'text-gray-300',
          )}
        >
          {note.fret !== null ? note.fret : '—'}
        </span>
      )}
    </div>
  )
}
