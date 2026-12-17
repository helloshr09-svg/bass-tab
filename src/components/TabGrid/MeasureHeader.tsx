import { Icon } from '@/components/Icon'
import { Menu } from '@/components/Menu'

interface MeasureHeaderProps {
  number: number
  canDelete: boolean
  onCopy: () => void
  onInsert: () => void
  onDelete: () => void
}

export function MeasureHeader({ number, canDelete, onCopy, onInsert, onDelete }: MeasureHeaderProps) {
  return (
    <div className="h-8 flex items-center justify-between pl-1.5">
      <span className="text-xs tabular-nums text-ink-faint">{number}</span>
      {/* 이미지·PDF에는 버튼을 넣지 않는다 */}
      <div data-export-hidden>
        <Menu
          label={`${number}번 마디 메뉴`}
          className="w-10 h-8 grid place-items-center rounded-lg text-ink-faint hover:bg-desk hover:text-ink"
          items={[
            { label: '복사해서 뒤에 넣기', onSelect: onCopy },
            { label: '뒤에 빈 마디 넣기', onSelect: onInsert },
            { label: '마디 삭제', onSelect: onDelete, disabled: !canDelete, danger: true },
          ]}
        >
          <Icon name="more" className="w-[18px] h-[18px]" />
        </Menu>
      </div>
    </div>
  )
}
