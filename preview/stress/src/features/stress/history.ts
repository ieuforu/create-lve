import { queryOptions } from '@tanstack/react-query'
import { queryClient } from '#/lib/queryClient'
import type { Message, Room } from './model'

type Exchange = (n: number) => [question: string, answer: string, detail: string]

const examples: Record<Room, Exchange[]> = {
  a: [
    (n) => [
      `首图只有 ${80 + n} KB，为什么还要等两秒？`,
      '先在瀑布图上找**请求起点**。如果浏览器等脚本执行完才发现首图，可以把图片地址放进初始 HTML。',
      '再看下载结束到图片出现之间的空档。这个阶段若有长任务，继续压缩图片的收益就很有限。',
    ],
    (n) => [
      `入口脚本缩小了 ${n + 3} KB，怎么确认改动有效？`,
      '在同一台设备上交替测试两个构建，分别记录传输耗时、脚本执行时间和首屏截图。',
      '冷缓存和热缓存分开统计，保留每轮原始数据。',
    ],
    (n) => [
      `列表要等 ${300 + n * 5} ms 才有数据。\n能提前发请求吗？`,
      '路由参数确定后就启动查询，让数据请求和组件下载并行。',
      '检查网络面板里的 `Initiator`，再确认预加载和页面读取使用相同的 `queryKey`，避免请求两次。',
    ],
    (n) => [
      `字体加载后标题向下跳了 ${(n % 18) + 2} px。`,
      '先对照两帧截图，看标题有没有多占一行。再检查后备字体的字宽和行高。',
      '可以用 `size-adjust` 缩小字体切换前后的尺寸差异，复测时记得换几个临界宽度。',
    ],
    (n) => [
      `这批有 ${n + 20} 次冷启动，应该看哪个指标？`,
      '先确定用户最想看到的内容。如果是文章正文，就记录**正文首次可见**的时刻，再核对浏览器选中的 `LCP` 元素。',
      '把最慢的几条记录逐帧回放，区分服务器响应慢、资源发现晚和主线程繁忙这三种情况。',
    ],
  ],
  b: [
    (n) => [
      `断网期间写了 ${n + 2} 条备注，关掉页面会丢吗？`,
      '把备注和待同步操作放进同一个 `IndexedDB` 事务，等事务提交后再显示**已存到本机**。',
      '测试时断网重开页面，核对备注内容、未发送数量和发送顺序。',
    ],
    (n) => [
      `第 ${n + 1} 条请求超时了，服务端可能已经写入。\n重试会重复吗？`,
      '首次提交时生成操作 ID，重试沿用同一个值。服务端将去重记录和业务写入放在同一个事务里。',
      '模拟写入成功后丢失响应，再发送一次。两次应返回同一条记录的 ID。',
    ],
    (n) => [
      `两台设备都从版本 ${n + 8} 开始改，谁的修改会留下？`,
      '提交时带上基准版本。遇到冲突就取回最新内容，对照原稿、本地稿和远端稿。',
      '不同字段可以自动合并。若双方改了同一段文字，保留两份草稿，让作者选择。',
    ],
    (n) => [
      `队列里还有 ${n + 3} 项，恢复网络后一次全发吗？`,
      '同一文档的操作按先后顺序发送，互不依赖的文档可以限制并发后并行处理。',
      '收到 `429` 时优先遵循服务端给出的 `Retry-After`，避免所有客户端同时重试。',
    ],
    (n) => [
      `删除后离线了 ${n + 1} 天，旧设备上线会把记录带回来吗？`,
      '同步协议需要保留**删除标记**，并用版本号识别落后的写入。',
      '如果设备游标早于服务端保留的变更记录，就先拉取完整快照，再逐条检查本地待发操作。',
    ],
  ],
  c: [
    (n) => [
      `窗口只有 ${320 + n} px 宽，工具栏挤成两行了。`,
      '优先保留返回和发送。次要操作放进更多菜单，给中间的标题设置 `min-width: 0`。',
      '把系统字号调大，再检查按钮有没有被裁切，菜单关闭后焦点能否回到入口。',
    ],
    (n) => [
      `键盘弹出后，可见高度只剩 ${270 + n} px。\n怎么让光标留在屏幕内？`,
      '先在真机记录 `visualViewport.height` 和输入框底边的位置，确认键盘遮住了哪一段。',
      '仅在输入框被遮挡时滚动必要的距离。键盘收起后，检查上方正在阅读的内容是否仍在原位。',
    ],
    (n) => [
      `复制了 ${n + 70} 个连续字符，整页都能横向滚动了。`,
      '让消息列可以收缩，再给长链接加上 `overflow-wrap: anywhere`。',
      '需要保留格式的代码块可以单独横向滚动，页面本身仍应保持在视口内。',
    ],
    (n) => [
      `图片加载后，正在读的消息上移了 ${n + 40} px。`,
      '已知尺寸时用宽高属性提前预留位置。尺寸未知时，记录**第一条可见消息**与容器顶部的距离。',
      '图片展开后重新测量同一条消息，按偏移差修正 `scrollTop`。如果浏览器已自动补偿，差值应接近零。',
    ],
    (n) => [
      `底部操作栏高 ${(n % 24) + 48} px，横屏时还需要留白吗？`,
      '用 `env(safe-area-inset-bottom)` 读取底部安全区，横屏还要检查左右两侧。',
      '让消息区和操作栏分别占据网格的一行。输入框换行时，操作栏可自然增高，最后一条消息仍能完整滚到视口内。',
    ],
  ],
}

// nav.mjs supplies the small-list control before loading the application.
const initialCount = '__stressRows' in window && window.__stressRows === 100 ? 100 : 1000
const pageSize = 50

export function seed(room: Room, start: number, count: number): Message[] {
  const bank = examples[room]
  return Array.from({ length: count }, (_, offset) => {
    const index = start + offset
    const id = `${room}-${index}`
    const turn = Math.floor(index / 2)
    const example = bank.at(turn % bank.length)!
    const batch = Math.floor(turn / bank.length)
    const [question, answer, detail] = example(batch < 0 ? -batch * 2 - 1 : batch * 2)
    if (index % 2 === 0) return { id, author: 'user', text: question }
    const separator = turn % 4 === 0 ? '\n\n' : '\n'
    const text = turn % 3 === 0 ? answer : answer + separator + detail
    return { id, author: 'assistant', text }
  })
}

export function historyQuery(room: Room) {
  return queryOptions({
    queryKey: ['history', room],
    queryFn: () => seed(room, 0, initialCount),
    staleTime: 'static',
    gcTime: Infinity,
    // Prepending shifts every index. Keep the original message references.
    structuralSharing: false,
  })
}

export async function prepend(room: Room): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 120))
  queryClient.setQueryData(historyQuery(room).queryKey, (current = seed(room, 0, initialCount)) => {
    const start = initialCount - current.length - pageSize
    return [...seed(room, start, pageSize), ...current]
  })
}
