# Mint Markdown（可选）

适合需要展示文档、笔记或聊天记录的 React 项目。这个目录独立于模板发布包。示例沿用 Mint 的排版、主题、TextLink、CodeBlock 和 ErrorBoundary。

## 接入

在已经生成的 Mint 项目里安装依赖。版本范围也列在本目录的 `package.json` 中。

```sh
pnpm add react-markdown@^10.1.0 remark-gfm@^4.0.1 remark-breaks@^4.0.0
```

把本目录的 `markdown.tsx`、`markdown-content.tsx` 和 `markdown.test.tsx` 复制到应用的 `src/components/ui/`。在需要的位置挂载组件。首次挂载时异步加载解析器，等待或加载失败时保留可选中的原文。

```tsx
import { Markdown } from '#/components/ui/markdown'

export function Note({ source }: { source: string }) {
  return <Markdown breakNewLines>{source}</Markdown>
}
```

默认按 Markdown 段落换行。传入 `breakNewLines` 可将单个换行保留为换行符。代码块复用 Mint 的复制、水平滚动和按需高亮。传入 `copyableCodeBlocks={false}` 可移除复制按钮。

## 边界与验证

- 支持 GFM 表格、任务列表、脚注和双波浪线删除。宽表格在自身区域滚动，溢出时才加入键盘导航。
- 跳过原始 HTML，远程图片只展示替代文字。保留相对路径、页内锚点和 HTTP(S) 链接。拒绝其他协议、带凭据的 URL 和以双斜线开头的地址。若产品只允许访问特定站点，可进一步收窄 `urlTransform`。
- 这份示例未启用公式、扩展指令或自定义 HTML 插件。
- 在目标项目运行 `pnpm exec vitest run src/components/ui/markdown.test.tsx` 和 `pnpm build`。检查窄屏、深浅主题和长代码，并在开发者工具中阻止 `markdown-content-*.js` 请求以验证原文降级。

参考 [OpenAI Markdown](https://openai.github.io/apps-sdk-ui/?path=/docs/components-markdown--docs) 和 [react-markdown](https://github.com/remarkjs/react-markdown)。
