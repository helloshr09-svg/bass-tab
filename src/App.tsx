import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '@/components/Icon'
import { Menu } from '@/components/Menu'
import { SongList } from '@/components/SongList'
import { TabGrid } from '@/components/TabGrid'
import { Toolbar } from '@/components/Toolbar'
import { useExport } from '@/hooks/useExport'
import { useSaveSong } from '@/hooks/useSaveSong'
import { useSongStore } from '@/store/songStore'
import { cn } from '@/utils'

const EXPORT_WIDTH = 1560  // 어느 기기에서 내보내도 한 줄에 네 마디가 들어가는 폭
const DESKTOP_QUERY = '(min-width: 768px)'

function App() {
  const [showSongs, setShowSongs] = useState(false)
  const [sheetWidth, setSheetWidth] = useState(0)
  const { song, updateSongInfo, addMeasure, undo, redo } = useSongStore()
  const { save, isDirty, isSaved } = useSaveSong()

  const widthRef = useRef<HTMLDivElement>(null)
  const exportRef = useRef<HTMLDivElement>(null)
  const { exportPng, exportPdf, isExporting } = useExport(exportRef)

  useLayoutEffect(() => {
    const element = widthRef.current!
    const measure = () => setSheetWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Ctrl/Cmd+Z 실행취소, Ctrl/Cmd+Shift+Z 또는 Ctrl+Y 다시실행
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const key = e.key.toLowerCase()
      const isRedo = (key === 'z' && e.shiftKey) || key === 'y'
      if (key !== 'z' && !isRedo) return
      // 제목·코드·가사 입력칸에서는 브라우저 기본 실행취소를 쓴다
      const target = e.target
      if (target instanceof HTMLInputElement && !('noteInput' in target.dataset)) return
      e.preventDefault()
      if (isRedo) redo()
      else undo()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo])

  return (
    <div className="flex h-screen h-dvh overflow-hidden">

      {/* 내 곡 ─ 폰: 화면 위에 겹침 / 넓은 화면: 옆에 나란히 */}
      {showSongs && (
        <>
          <div className="fixed inset-0 bg-ink/40 z-30 md:hidden" onClick={() => setShowSongs(false)} />
          <div className="fixed inset-y-0 left-0 z-40 md:static shrink-0">
            <SongList
              onClose={() => setShowSongs(false)}
              onOpenSong={() => {
                if (!window.matchMedia(DESKTOP_QUERY).matches) setShowSongs(false)
              }}
            />
          </div>
        </>
      )}

      <div className="flex-1 min-w-0 flex flex-col">

        <header className="shrink-0 bg-white border-b border-line">
          <div className="max-w-[1640px] mx-auto h-16 px-3 sm:px-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSongs((v) => !v)}
              aria-expanded={showSongs}
              className="h-11 px-3 -ml-1 sm:-ml-3 flex items-center gap-2 text-sm font-semibold rounded-lg hover:bg-desk transition-colors"
            >
              <Icon name="list" />
              내 곡
            </button>

            <h1 className="hidden sm:block flex-1 text-center text-sm font-bold text-ink-faint">Bass Tab Editor</h1>

            <Menu
              label="내보내기"
              disabled={isExporting}
              className="ml-auto sm:ml-0 h-11 px-3 flex items-center gap-1.5 text-sm font-semibold rounded-lg hover:bg-desk transition-colors disabled:opacity-40"
              items={[
                { label: 'PDF로 저장', onSelect: exportPdf },
                { label: '이미지로 저장', onSelect: exportPng },
              ]}
            >
              <Icon name="export" />
              내보내기
            </Menu>

            <button
              type="button"
              onClick={save}
              disabled={!isDirty}
              className={cn(
                'h-11 min-w-[6.25rem] px-4 flex items-center justify-center gap-1.5 text-[15px] font-bold rounded-lg transition-colors',
                isDirty
                  ? 'bg-surf-600 text-white hover:bg-surf-700'
                  : 'bg-surf-50 text-surf-700 ring-1 ring-inset ring-surf-200',
              )}
            >
              <Icon name={isSaved ? 'check' : 'save'} />
              {isSaved ? '저장됨' : '저장'}
            </button>
          </div>
        </header>

        <Toolbar />

        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="max-w-[1640px] mx-auto p-2 sm:p-6">

            {/* 악보 (캡처 대상) */}
            <div ref={exportRef} className="bg-white rounded-xl shadow-sm p-2.5 pt-4 sm:p-8 overflow-hidden">
              <div className="mb-4 sm:mb-6">
                <input
                  value={song.title}
                  onChange={(e) => updateSongInfo({ title: e.target.value })}
                  placeholder="곡 제목"
                  aria-label="곡 제목"
                  className="block w-full text-2xl sm:text-3xl font-bold tracking-tight bg-transparent outline-none rounded focus:bg-surf-50 placeholder:text-ink-faint/70"
                />
                <div className="mt-1 flex items-baseline gap-3">
                  <input
                    value={song.artist}
                    onChange={(e) => updateSongInfo({ artist: e.target.value })}
                    placeholder="아티스트"
                    aria-label="아티스트"
                    className="score-input flex-1 min-w-0 text-base text-ink-soft bg-transparent outline-none rounded focus:bg-surf-50 placeholder:text-ink-faint/70"
                  />
                  <p className="text-sm text-ink-soft whitespace-nowrap">
                    Key {song.key} · {song.timeSignature}
                  </p>
                </div>
              </div>

              <div ref={widthRef}>
                {sheetWidth > 0 && <TabGrid width={isExporting ? EXPORT_WIDTH : sheetWidth} />}
              </div>
            </div>

            <button
              type="button"
              onClick={() => addMeasure()}
              className="mt-2 sm:mt-4 w-full h-12 flex items-center justify-center gap-1.5 text-sm font-semibold text-surf-700 rounded-xl border border-dashed border-surf-200 hover:bg-surf-50 hover:border-surf-600 transition-colors"
            >
              <Icon name="plus" className="w-4 h-4" />
              마디 추가
            </button>
          </div>
        </main>
      </div>

      {isExporting && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-desk" role="status">
          <p className="font-semibold text-ink-soft">악보를 내보내는 중…</p>
        </div>
      )}
    </div>
  )
}

export default App
