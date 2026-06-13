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

  const capture = useCallback(
    async (pixelRatio: number) => {
      const { toPng } = await import('html-to-image')
      return toPng(containerRef.current!, { pixelRatio, backgroundColor: '#ffffff' })
    },
    [containerRef],
  )

  const exportPng = useCallback(async () => {
    if (!containerRef.current || isRunningRef.current) return
    isRunningRef.current = true
    setIsExporting(true)
    try {
      const dataUrl = await capture(2)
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
      const PIXEL_RATIO = 2
      const dataUrl = await capture(PIXEL_RATIO)
      const img = await loadImage(dataUrl)

      // A4 dimensions in mm
      const PAGE_W = 210
      const PAGE_H = 297
      const MARGIN = 12
      const HEADER_H = 14   // reserved for title / meta on first page
      const contentW = PAGE_W - MARGIN * 2

      // 1 captured pixel → mm
      const mmPerPx = 25.4 / (96 * PIXEL_RATIO)

      // Scale image so its width fills contentW
      const imgW_mm = img.naturalWidth * mmPerPx
      const scale = contentW / imgW_mm   // mm / (mm/px) is dimensionless scaling factor

      const { jsPDF } = await import('jspdf')
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })

      // ── Header (page 1 only) ──────────────────────────────────
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(13)
      pdf.text(song.title || 'Bass Tab', MARGIN, MARGIN + 5)
      const meta = [song.artist, `Key: ${song.key}`, song.timeSignature].filter(Boolean).join('  |  ')
      if (meta) {
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9)
        pdf.text(meta, MARGIN, MARGIN + 10)
      }

      // ── Slice image into pages ────────────────────────────────
      let srcY = 0          // pixels consumed so far
      let firstPage = true

      while (srcY < img.naturalHeight) {
        if (!firstPage) pdf.addPage()

        const topMm = MARGIN + (firstPage ? HEADER_H : 0)
        const availMm = PAGE_H - MARGIN - topMm

        // How many source pixels fit in the available page height?
        const slicePx = Math.min(
          Math.round(availMm / (mmPerPx * scale)),
          img.naturalHeight - srcY,
        )
        const sliceMm = slicePx * mmPerPx * scale

        // Crop this vertical slice into a canvas
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = Math.max(1, slicePx)
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, srcY, img.naturalWidth, slicePx, 0, 0, img.naturalWidth, slicePx)

        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', MARGIN, topMm, contentW, sliceMm)

        srcY += slicePx
        firstPage = false
      }

      pdf.save(`${safeFilename}.pdf`)
    } finally {
      isRunningRef.current = false
      setIsExporting(false)
    }
  }, [containerRef, capture, song, safeFilename])

  return { exportPng, exportPdf, isExporting }
}
