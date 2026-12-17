import { type ReactNode, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils'

export interface MenuItem {
  label: string
  onSelect: () => void
  disabled?: boolean
  danger?: boolean
}

interface MenuProps {
  label: string
  items: MenuItem[]
  className?: string
  disabled?: boolean
  children: ReactNode
}

const MENU_WIDTH = 176
const ITEM_HEIGHT = 44
const GAP = 6

// 버튼을 누르면 펼쳐지는 메뉴. 스크롤 영역에 잘리지 않도록 body에 띄운다
export function Menu({ label, items, className, disabled, children }: MenuProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const isOpen = position !== null

  const toggle = () => {
    if (isOpen) return setPosition(null)
    const rect = buttonRef.current!.getBoundingClientRect()
    const height = items.length * ITEM_HEIGHT + 8
    const below = rect.bottom + GAP
    setPosition({
      top: below + height > window.innerHeight ? Math.max(GAP, rect.top - GAP - height) : below,
      left: Math.max(GAP, Math.min(rect.left, window.innerWidth - MENU_WIDTH - GAP * 2)),
    })
  }

  useEffect(() => {
    if (!isOpen) return
    menuRef.current?.querySelector('button')?.focus()
    const close = () => setPosition(null)
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) close()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const buttons = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [])
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
        const step = e.key === 'ArrowDown' ? 1 : -1
        buttons[(index + step + buttons.length) % buttons.length]?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [isOpen])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={label}
        className={className}
      >
        {children}
      </button>
      {position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={label}
            style={{ ...position, width: MENU_WIDTH }}
            className="fixed z-50 p-1 bg-white rounded-xl shadow-xl ring-1 ring-black/10"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setPosition(null)
                  item.onSelect()
                }}
                className={cn(
                  'w-full h-11 px-3 text-left text-sm rounded-lg disabled:opacity-40',
                  item.danger ? 'text-red-700 hover:bg-red-50' : 'hover:bg-desk',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
