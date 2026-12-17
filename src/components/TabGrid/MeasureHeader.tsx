interface MeasureHeaderProps {
  number: number
  canDelete: boolean
  onCopy: () => void
  onInsert: () => void
  onDelete: () => void
}

const BUTTON =
  'h-6 px-1.5 text-[11px] text-gray-500 rounded hover:bg-gray-200 hover:text-gray-800 disabled:opacity-30 disabled:pointer-events-none'

export function MeasureHeader({ number, canDelete, onCopy, onInsert, onDelete }: MeasureHeaderProps) {
  return (
    <div className="h-7 flex items-center gap-2 px-1.5">
      <span className="text-[11px] font-semibold text-gray-400">{number}</span>
      {/* 이미지·PDF에는 버튼을 넣지 않는다 */}
      <div data-export-hidden className="flex items-center">
        <button type="button" onClick={onCopy} className={BUTTON} title="이 마디를 복사해 바로 뒤에 넣기">
          복사
        </button>
        <button type="button" onClick={onInsert} className={BUTTON} title="이 마디 뒤에 빈 마디 넣기">
          삽입
        </button>
        <button type="button" onClick={onDelete} disabled={!canDelete} className={BUTTON} title="이 마디 삭제">
          삭제
        </button>
      </div>
    </div>
  )
}
