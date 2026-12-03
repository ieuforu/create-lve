import { createSignal } from 'solid-js'
import { AlertDialog, Combobox, Drawer, SegmentedControl, StatusBadge } from '../../ui'
import s from './ComponentDemos.module.css'
import patterns from './StudioPatterns.module.css'

const printInks = [
  { value: 'indigo', label: '靛蓝专色', keywords: ['indigo', 'blue', 'pantone'] },
  { value: 'vermilion', label: '朱红印泥', keywords: ['vermilion', 'red', 'ink'] },
  { value: 'ochre', label: '赭石暖黄', keywords: ['ochre', 'yellow', 'warm'] },
  { value: 'moss', label: '苔绿油墨', keywords: ['moss', 'green'] },
  { value: 'charcoal', label: '松烟炭黑', keywords: ['charcoal', 'black', 'mono'] },
] as const

const densityOptions = [
  { value: 'compact', label: '紧凑' },
  { value: 'regular', label: '标准' },
  { value: 'relaxed', label: '宽松' },
] as const

const densityLabels: Record<string, string> = {
  compact: '1.35× 行高 · 信息密集',
  regular: '1.55× 行高 · 均衡阅读',
  relaxed: '1.75× 行高 · 舒展留白',
}

export function ComboboxDemo() {
  return (
    <div class={s.panel}>
      <Combobox
        label="专色油墨"
        options={printInks}
        defaultValue="indigo"
        placeholder="输入色名或英文检索…"
      />
    </div>
  )
}

export function SegmentedControlDemo() {
  const [density, setDensity] = createSignal('regular')
  return (
    <div class={[s.panel, 'grid gap-2.5']}>
      <div class={s.between}>
        <span class={s.caption}>版式密度</span>
        <span class={s.caption} aria-live="polite">
          {densityLabels[density()]}
        </span>
      </div>
      <SegmentedControl
        aria-label="版式密度"
        options={densityOptions}
        value={density()}
        onValueChange={setDensity}
      />
    </div>
  )
}

export function DrawerDemo() {
  return (
    <div class={patterns.dialogs}>
      <Drawer
        trigger="侧边抽屉"
        title="印前检查清单"
        description="从右侧滑出，支持拖拽或按 Esc 关闭。"
        side="right"
      >
        <dl class={patterns.specs}>
          <div>
            <dt>出血</dt>
            <dd>四周 3 mm</dd>
          </div>
          <div>
            <dt>色彩模式</dt>
            <dd>CMYK · FOGRA39</dd>
          </div>
          <div>
            <dt>分辨率</dt>
            <dd>300 DPI</dd>
          </div>
        </dl>
      </Drawer>
      <Drawer
        trigger="底部抽屉"
        title="纸样参数"
        description="向上拖动或点击顶部手柄切换停靠高度。"
        side="bottom"
        snapPoints={[0.45, 0.85]}
        defaultSnapPoint={0.45}
      >
        <dl class={patterns.specs}>
          <div>
            <dt>纸张</dt>
            <dd>自然纸 157 g/m²</dd>
          </div>
          <div>
            <dt>工艺</dt>
            <dd>双色胶印 + 压凹</dd>
          </div>
          <div>
            <dt>裁切尺寸</dt>
            <dd>A2 · 420 × 594 mm</dd>
          </div>
        </dl>
      </Drawer>
    </div>
  )
}

export function AlertDialogDemo() {
  const [archived, setArchived] = createSignal(0)
  return (
    <div class={[s.panel, 'grid justify-items-start gap-2.5']}>
      <div class={s.between} style={{ width: '100%' }}>
        <span class={s.rowLabel}>春季色样</span>
        <StatusBadge tone={archived() > 0 ? 'success' : 'warning'}>
          {archived() > 0 ? `已归档 ${archived()}` : '待归档'}
        </StatusBadge>
      </div>
      <AlertDialog
        trigger="归档样张"
        title="确定归档这份样张？"
        description="归档后将移出当前校对列表，仍可在工作室资料室中查看。"
        confirmLabel="确认归档"
        cancelLabel="暂不归档"
        tone="danger"
        onConfirm={() => {
          setArchived((count) => count + 1)
        }}
      />
    </div>
  )
}
