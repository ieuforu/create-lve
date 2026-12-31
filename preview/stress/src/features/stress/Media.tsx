import { RichText } from './RichText'

const caption = '**阅读位置**\n图片展开后，首条可见消息的 `id` 和顶部位置应保持不变。'

export function Media() {
  return (
    <figure className="mt-3 space-y-2">
      <img
        data-testid="media"
        src="/api/diagram.svg"
        alt="消息布局示意图"
        className="block w-full rounded-lg"
      />
      <figcaption className="text-sm text-muted-foreground">
        <RichText text={caption} />
      </figcaption>
    </figure>
  )
}
