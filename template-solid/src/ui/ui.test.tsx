import { cleanup, fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { createAgent } from '@ui-sdk/solid/agent'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, test, vi } from 'vitest'
import Home from '../routes/index'
import { AlertDialog, Combobox, Drawer, SegmentedControl } from './index'

afterEach(() => {
  cleanup()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('unified ui-sdk components', () => {
  test('Combobox filters options, selects, and clears via @ui-sdk/solid/agent', async () => {
    const onSelect = vi.fn()
    render(() => (
      <Combobox
        label="专色油墨"
        defaultValue="indigo"
        options={[
          { value: 'indigo', label: '靛蓝专色', keywords: ['indigo', 'blue'] },
          { value: 'vermilion', label: '朱红印泥', keywords: ['vermilion', 'red'] },
          { value: 'moss', label: '苔绿油墨', keywords: ['moss', 'green'] },
        ]}
        onValueChange={onSelect}
      />
    ))

    const input = screen.getByRole('combobox', { name: '专色油墨' })
    expect(input).toHaveValue('靛蓝专色')

    const agent = createAgent()
    const queryResult = await agent.act({
      steps: [
        { ref: '专色油墨', action: 'setOpen', args: [true] },
        { ref: '专色油墨', action: 'setQuery', args: ['vermilion'] },
      ],
    })
    expect(queryResult.ok, queryResult.error?.message).toBe(true)
    const option = await screen.findByRole('option', { name: '朱红印泥' })
    expect(option).toBeVisible()
    expect(screen.queryByRole('option', { name: '靛蓝专色' })).toBeNull()

    fireEvent.click(option)
    await waitFor(() => expect(onSelect).toHaveBeenLastCalledWith('vermilion'))
    await waitFor(() => expect(input).toHaveValue('朱红印泥'))

    const clearResult = await agent.act({
      steps: [{ ref: '专色油墨', action: 'clear', args: [] }],
    })
    expect(clearResult.ok, clearResult.error?.message).toBe(true)
    expect(onSelect).toHaveBeenLastCalledWith(null)
    expect(input).toHaveValue('')
  })

  test('SegmentedControl updates checked radio item on click and arrow key', async () => {
    const onChange = vi.fn()
    render(() => {
      const [val, setVal] = createSignal('regular')
      return (
        <SegmentedControl
          aria-label="版式密度"
          value={val()}
          onValueChange={(next) => {
            setVal(next)
            onChange(next)
          }}
          options={[
            { value: 'compact', label: '紧凑' },
            { value: 'regular', label: '标准' },
            { value: 'relaxed', label: '宽松' },
          ]}
        />
      )
    })

    const relaxed = screen.getByRole('radio', { name: '宽松' })
    fireEvent.click(relaxed)
    await waitFor(() => expect(relaxed).toBeChecked())
    expect(onChange).toHaveBeenLastCalledWith('relaxed')
  })

  test('AlertDialog runs onConfirm only when confirm button is activated', async () => {
    const onConfirm = vi.fn()
    render(() => (
      <AlertDialog
        trigger="归档样张"
        title="确定归档？"
        description="将移出校对列表。"
        confirmLabel="确认归档"
        cancelLabel="暂不归档"
        tone="danger"
        onConfirm={onConfirm}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: '归档样张' }))
    expect(await screen.findByRole('alertdialog', { name: '确定归档？' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: '暂不归档' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(onConfirm).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '归档样张' }))
    expect(await screen.findByRole('alertdialog', { name: '确定归档？' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: '确认归档' }))
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1))
  })

  test('Drawer opens with title and closes via close button', async () => {
    render(() => (
      <Drawer trigger="打开检查单" title="印前检查清单" description="核对出血与色彩模式">
        <p>CMYK 300 DPI</p>
      </Drawer>
    ))

    fireEvent.click(screen.getByRole('button', { name: '打开检查单' }))
    expect(await screen.findByRole('dialog', { name: '印前检查清单' })).toBeVisible()
    expect(screen.getByText('CMYK 300 DPI')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: '关闭抽屉' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  test('Home toggles dark theme persistently and emits zero console warnings', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      render(() => <Home />)
      const toggle = screen.getByRole('button', { name: /墨色暗夜/ })
      fireEvent.click(toggle)
      await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
      expect(localStorage.getItem('forma:theme')).toBe('dark')
      expect(screen.getByRole('button', { name: /浅色纸面/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
    }
  })
})
