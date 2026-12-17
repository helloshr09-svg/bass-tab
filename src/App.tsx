import { useEffect, useRef, useState } from 'react'
import { TabGrid } from '@/components/TabGrid'
import { KeySelector } from '@/components/KeySelector'
import { SongList } from '@/components/SongList'
import { useSongStore } from '@/store/songStore'
import { useExport } from '@/hooks/useExport'
import { useSaveSong } from '@/hooks/useSaveSong'
import { TIME_SIGNATURES } from '@/types/song'

function App() {
  const [showSidebar, setShowSidebar] = useState(false)
  const { song, updateSongInfo, setTimeSignature, addMeasure, deleteMeasure, undo, redo, past, future } =
    useSongStore()

  const { save, isDirty, isSaved } = useSaveSong()

  const exportRef = useRef<HTMLDivElement>(null)
  const { exportPng, exportPdf, isExporting } = useExport(exportRef)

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
    <div className="flex h-screen h-dvh overflow-hidden bg-gray-100">

      {/* 사이드바 ─ 모바일: fixed 오버레이 / 데스크톱: flex 사이드바 */}
      {showSidebar && (
        <>
          {/* 모바일 딤 배경 */}
          <div
            className="fixed inset-0 bg-black/40 z-20 md:hidden"
            onClick={() => setShowSidebar(false)}
          />
          <div className="fixed inset-y-0 left-0 z-30 md:relative md:inset-auto md:z-auto shrink-0">
            <SongList onClose={() => setShowSidebar(false)} />
          </div>
        </>
      )}

      {/* 메인 영역 */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="p-3 sm:p-6 space-y-3 sm:space-y-4">

          {/* 툴바 */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap gap-y-2">

            <button
              onClick={() => setShowSidebar((v) => !v)}
              className="w-8 h-8 shrink-0 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-200 transition-colors"
              title="곡 목록"
            >
              ☰
            </button>

            <input
              value={song.title}
              onChange={(e) => updateSongInfo({ title: e.target.value })}
              placeholder="곡 제목"
              className="text-lg sm:text-xl font-bold bg-transparent border-b-2 border-gray-300 focus:border-indigo-500 outline-none px-1 py-0.5 w-32 sm:w-48 min-w-0"
            />
            <input
              value={song.artist}
              onChange={(e) => updateSongInfo({ artist: e.target.value })}
              placeholder="아티스트"
              className="text-sm text-gray-500 bg-transparent border-b border-gray-300 focus:border-indigo-400 outline-none px-1 py-0.5 w-24 sm:w-36 min-w-0"
            />

            <button
              onClick={save}
              disabled={!isDirty}
              className={`w-14 sm:w-16 h-8 shrink-0 text-sm font-bold rounded transition-colors ${
                isSaved
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40'
              }`}
              title="곡 목록에 저장"
            >
              {isSaved ? '저장됨' : '저장'}
            </button>

            <KeySelector />

            {/* 박자표 */}
            <div className="flex rounded overflow-hidden border border-gray-300 shrink-0">
              {TIME_SIGNATURES.map((ts) => (
                <button
                  key={ts}
                  onClick={() => setTimeSignature(ts)}
                  className={`px-2 sm:px-3 py-1 text-sm font-medium transition-colors ${
                    song.timeSignature === ts
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {ts}
                </button>
              ))}
            </div>

            {/* 오른쪽 버튼 그룹 */}
            <div className="ml-auto flex items-center flex-wrap gap-1.5 sm:gap-2">
              <button
                onClick={undo}
                disabled={past.length === 0}
                className="w-8 h-8 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-40"
                title="실행취소 (Ctrl+Z)"
                aria-label="실행취소"
              >
                ↶
              </button>
              <button
                onClick={redo}
                disabled={future.length === 0}
                className="w-8 h-8 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-40"
                title="다시실행 (Ctrl+Shift+Z)"
                aria-label="다시실행"
              >
                ↷
              </button>

              <button
                onClick={exportPng}
                disabled={isExporting}
                className="text-xs sm:text-sm px-2 sm:px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="PNG 이미지로 저장"
              >
                {isExporting ? '…' : '이미지'}
              </button>
              <button
                onClick={exportPdf}
                disabled={isExporting}
                className="text-xs sm:text-sm px-2 sm:px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="PDF로 저장"
              >
                {isExporting ? '…' : 'PDF'}
              </button>

              <div className="w-px h-5 bg-gray-300 hidden sm:block" />

              <button
                onClick={() => addMeasure()}
                className="text-xs sm:text-sm px-2 sm:px-3 py-1.5 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors"
              >
                + 마디
              </button>
              <button
                onClick={() => deleteMeasure(song.measures.length - 1)}
                disabled={song.measures.length <= 1}
                className="text-xs sm:text-sm px-2 sm:px-3 py-1.5 bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors disabled:opacity-40"
              >
                − 마디
              </button>
            </div>
          </div>

          {/* 탭 렌더러 (캡처 대상) */}
          <div ref={exportRef} className="bg-white rounded-lg p-3 sm:p-4 w-full overflow-x-auto">
            <div className="mb-3 pb-2 border-b border-gray-200">
              <p className="text-base sm:text-lg font-bold text-gray-800">
                {song.title || '(제목 없음)'}
              </p>
              <p className="text-xs sm:text-sm text-gray-500">
                {[song.artist, `Key: ${song.key}`, song.timeSignature].filter(Boolean).join('  ·  ')}
              </p>
            </div>
            <TabGrid />
          </div>

        </div>
      </div>
    </div>
  )
}

export default App
