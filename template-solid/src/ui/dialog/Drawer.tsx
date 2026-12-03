import {
  Drawer as SdkDrawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
  type SnapPoint,
} from '@ui-sdk/solid/drawer'
import type { JSX } from '@solidjs/web'
import { Show, type ParentProps } from 'solid-js'
import controls from '../controls/Controls.module.css'
import Icon from '../icon/Icon'
import styles from './Drawer.module.css'

export function Drawer(
  props: ParentProps<{
    trigger: string
    title: string
    description?: string
    side?: DrawerSide
    triggerVariant?: 'primary' | 'secondary' | 'link'
    snapPoints?: readonly SnapPoint[]
    defaultSnapPoint?: SnapPoint
    open?: boolean
    onOpenChange?: (open: boolean) => void
    closeLabel?: string
    footer?: JSX.Element
  }>,
) {
  const isVerticalSheet = () => (props.side ?? 'right') === 'bottom' || props.side === 'top'
  const hasMultipleSnaps = () => (props.snapPoints?.length ?? 0) > 1

  return (
    <SdkDrawer
      side={props.side ?? 'right'}
      snapPoints={props.snapPoints ? [...props.snapPoints] : undefined}
      defaultSnapPoint={props.defaultSnapPoint}
      open={props.open}
      onOpenChange={(open) => props.onOpenChange?.(open)}
    >
      <DrawerTrigger class={controls.button} data-variant={props.triggerVariant ?? 'secondary'}>
        {props.trigger}
      </DrawerTrigger>
      <DrawerBackdrop class={styles.backdrop} />
      <DrawerContent class={styles.content}>
        <Show when={isVerticalSheet()}>
          <Show when={hasMultipleSnaps()} fallback={<div class={styles.grip} aria-hidden="true" />}>
            <DrawerHandle aria-label="调整抽屉尺寸" class={styles.handle} />
          </Show>
        </Show>
        <div class={styles.header}>
          <div>
            <DrawerTitle class={styles.title}>{props.title}</DrawerTitle>
            <Show when={props.description}>
              <DrawerDescription class={styles.description}>{props.description}</DrawerDescription>
            </Show>
          </div>
          <DrawerClose aria-label="关闭抽屉" class={styles.closeBtn}>
            <Icon name="x" />
          </DrawerClose>
        </div>
        <div class={styles.body}>{props.children}</div>
        <div class={styles.footer}>
          <Show
            when={props.footer}
            fallback={
              <DrawerClose class={controls.button} data-variant="primary">
                {props.closeLabel ?? '完成'}
              </DrawerClose>
            }
          >
            {props.footer}
          </Show>
        </div>
      </DrawerContent>
    </SdkDrawer>
  )
}
