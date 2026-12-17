import { useCallback, useRef, useState } from 'react'
import { useSongStore } from '@/store/songStore'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export function useExport(containerRef: React.RefObject<HTMLElement | null>) {
  const { song } = useSongStore()
  const isRunningRef = useRef(false)
  const [isExporting, setIsExporting] = useState(false)

  const safeFilename = (song.title.trim() || 'bass-tab').replace(/[/\\:*?"<>|]/g, '_')

  const capture = useCallback(async () => {
    const { toPng } = await import('html-to-image')
    const container = containerRef.current!
    // isExporting에 맞춰 내보내기용 폭으로 다시 그려질 때까지 기다린다
    await new Promise((resolve) => setTimeout(resolve, 50))
    // 캡처하는 동안만 악보의 실제 폭만큼 펼친다 (index.css)
    container.dataset.exporting = ''
    // 비어 있는 칸의 안내 문구는 결과물에 찍히지 않게 잠시 비운다
    const placeholders = Array.from(container.querySelectorAll('input'), (input) => {
      const text = input.placeholder
      input.placeholder = ''
      return () => {
        input.placeholder = text
      }
    })
    try {
      const { top, height } = container.getBoundingClientRect()
      // 각 줄의 아래쪽 위치 (전체 높이 대비 비율)
      const rowEnds = Array.from(container.querySelectorAll('[data-tab-row]'), (row) =>
        (row.getBoundingClientRect().bottom - top) / height,
      )
      const dataUrl = await toPng(container, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: { margin: '0' },  // 바깥 여백만큼 이미지가 밀려 아래가 잘리는 것을 막는다
        filter: (node) => !(node instanceof HTMLElement && 'exportHidden' in node.dataset),
      })
      return { dataUrl, rowEnds }
    } finally {
      delete container.dataset.exporting
      placeholders.forEach((restore) => restore())
    }
  }, [containerRef])

  const exportPng = useCallback(async () => {
    if (!containerRef.current || isRunningRef.current) return
    isRunningRef.current = true
    setIsExporting(true)
    try {
      const { dataUrl } = await capture()
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `${safeFilename}.png`
      a.click()
    } finally {
      isRunningRef.current = false
      setIsExporting(false)
    }
  }, [containerRef, capture, safeFilename])

  const exportPdf = useCallback(async () => {
    if (!containerRef.current || isRunningRef.current) return
    isRunningRef.current = true
    setIsExporting(true)
    try {
      const { dataUrl, rowEnds } = await capture()
      const img = await loadImage(dataUrl)

      // A4 dimensions in mm
      const PAGE_W = 210
      const PAGE_H = 297
      const MARGIN = 12
      const contentW = PAGE_W - MARGIN * 2
      const mmPerPx = contentW / img.naturalWidth
      const pagePx = Math.floor((PAGE_H - MARGIN * 2) / mmPerPx)
      const breaks = rowEnds.map((ratio) => Math.ceil(ratio * img.naturalHeight))

      const { jsPDF } = await import('jspdf')
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })

      // 제목·아티스트는 캡처 이미지에 이미 들어 있다 (jsPDF 기본 폰트는 한글을 지원하지 않음)
      let srcY = 0          // pixels consumed so far
      let firstPage = true

      while (srcY < img.naturalHeight) {
        if (!firstPage) pdf.addPage()

        // 악보 한 줄이 두 페이지로 잘리지 않도록 줄 경계에서 나눈다
        const limit = srcY + pagePx
        const lastFit = breaks.filter((y) => y > srcY && y <= limit).pop()
        const endY = limit >= img.naturalHeight ? img.naturalHeight : lastFit ?? limit
        const slicePx = endY - srcY
        const sliceMm = slicePx * mmPerPx

        // Crop this vertical slice into a canvas
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = Math.max(1, slicePx)
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, srcY, img.naturalWidth, slicePx, 0, 0, img.naturalWidth, slicePx)

        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', MARGIN, MARGIN, contentW, sliceMm)

        srcY += slicePx
        firstPage = false
      }

      pdf.save(`${safeFilename}.pdf`)
    } finally {
      isRunningRef.current = false
      setIsExporting(false)
    }
  }, [containerRef, capture, safeFilename])

  return { exportPng, exportPdf, isExporting }
}
