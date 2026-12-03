import {
  AlertDialog as SdkAlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@ui-sdk/solid/alert-dialog'
import { Show, type ParentProps } from 'solid-js'
import controls from '../controls/Controls.module.css'
import styles from './AlertDialog.module.css'

export function AlertDialog(
  props: ParentProps<{
    trigger: string
    title: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    tone?: 'danger' | 'primary'
    triggerVariant?: 'primary' | 'secondary' | 'link'
    open?: boolean
    onOpenChange?: (open: boolean) => void
    onConfirm?: () => void | Promise<void>
  }>,
) {
  return (
    <SdkAlertDialog open={props.open} onOpenChange={(open) => props.onOpenChange?.(open)}>
      <AlertDialogTrigger
        class={controls.button}
        data-variant={props.triggerVariant ?? 'secondary'}
      >
        {props.trigger}
      </AlertDialogTrigger>
      <AlertDialogBackdrop class={styles.backdrop} />
      <AlertDialogContent class={styles.content}>
        <AlertDialogTitle class={styles.title}>{props.title}</AlertDialogTitle>
        <Show when={props.description}>
          <AlertDialogDescription class={styles.description}>
            {props.description}
          </AlertDialogDescription>
        </Show>
        {props.children}
        <div class={styles.footer}>
          <AlertDialogClose class={controls.button} data-variant="secondary">
            {props.cancelLabel ?? '取消'}
          </AlertDialogClose>
          <AlertDialogClose
            value="confirm"
            action={props.onConfirm ? () => props.onConfirm?.() : undefined}
            class={[controls.button, styles.confirm]}
            data-variant={props.tone === 'danger' ? 'danger' : 'primary'}
          >
            {props.confirmLabel ?? '确认'}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </SdkAlertDialog>
  )
}
