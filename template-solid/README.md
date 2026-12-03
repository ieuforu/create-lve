# Forma Studio

使用 Solid 2、ui-sdk、CSS Modules 和 Tailwind CSS 4 构建的工作室模板。

- `/` 展示 24 个 ui-sdk 组件示例和 4 套布局样板，支持搜索、分类、浏览器本地收藏和全站浅/暗主题切换。
- `/portfolio` 展示印刷作品，支持类别筛选和详情弹窗。
- `/dashboard` 展示工作台。文件页支持搜索、状态筛选和行距切换。资料页保存的名称和简介会同步显示在同一浏览器的作品集。

## 快速开始

使用生成项目时选定的包管理器（见 `package.json` 的 `packageManager`）。Bun 项目可执行：

```bash
bun install
bun run dev
```

打开 http://localhost:3000 查看首页。运行 `bun run check` 检查格式、lint、类型和组件测试，`bun run build` 构建，`bun run preview` 本地预览。pnpm 项目对应使用 `pnpm install`、`pnpm dev`、`pnpm check`、`pnpm build` 和 `pnpm preview`。

单独检查类型可运行 `bun run typecheck` 或 `pnpm typecheck`。`typecheck`、`check` 和 `build` 都使用 `tsrs --noEmit`。类型检查通过后，`build` 才会调用 Vite。

## Forma DS

首页直接使用项目内的 Forma 组件。新页面可从 [组件入口](src/ui/index.ts) 导入，浅色纸面与墨色暗夜（`[data-theme='dark']`）颜色、字阶、间距、圆角和焦点环在[主题文件](src/ui/theme.css)中统一定义。

```tsx
import { Button, Switch } from '../ui'

export function NotificationActions(props: { onSave: () => void }) {
  return (
    <div class="flex items-center gap-3">
      <Switch aria-label="消息通知" defaultChecked />
      <Button onClick={() => props.onSave()}>保存设置</Button>
    </div>
  )
}
```

- `Button` 提供 `primary`、`secondary`、`chip`、`link` 四种外观。用 `IconToggle` 表达可切换的图标操作，并提供可访问名称。
- `SearchField`、`Switch`、`Checkbox`、`Combobox`、`SegmentedControl`、`Drawer` 和 `AlertDialog` 均按功能域封装在 `src/ui/` 子目录下并从 [src/ui/index.ts](src/ui/index.ts) 统一导出。`SegmentedList` 放在 ui-sdk 的 `Tabs` 内，`SliderRail` 用于水平单滑块，`DisclosureItem` 放在 `Accordion` 内。[首页示例](src/features/gallery/ComponentDemos.tsx)展示了完整组合。
- 改主题时调整 `--forma-*` 变量。单个组件的外观和状态写在对应的 `.module.css`，用 ui-sdk 提供的 `data-checked`、`data-open`、`data-starting-style` 等属性读取状态。页面用 Tailwind 排列组件、设置网格和断点间距。

## 静态部署

将 `dist/client/` 的内容上传到站点根目录。托管端只需提供 HTML、CSS、JavaScript 和图片等静态文件。配置托管平台将 `/portfolio` 和 `/dashboard` 等客户端路由回退到 `index.html`，以支持直接访问与刷新。需要在 CI 重新构建时，提交对应的锁文件（Bun 使用 `bun.lock`，pnpm 使用 `pnpm-lock.yaml`）。

## Current project summary

2026-12-03 更新。源码目录收敛为单向三层结构：`src/routes/`（页面路由）→ `src/features/`（`shell`、`gallery`、`portfolio`、`dashboard` 业务模块）→ `src/ui/`（按组件域分组的 Forma 组件库，统一由 [src/ui/index.ts](src/ui/index.ts) 导出）。首页提供 24 个 `@ui-sdk/solid` 组件示例（新增 `Combobox`、`SegmentedControl`、`Drawer`、`AlertDialog`）与 4 套布局样板，全站页头支持持久化的浅色纸面 / 墨色暗夜主题切换。完整的[作品集](src/routes/portfolio.tsx)和[工作台](src/routes/dashboard.tsx)共用页头、主导航和页脚；工作台侧栏在窄屏使用抽屉。

项目锁定 `tsrs@0.20.1-ts7.1.0-beta` 和 `typescript@7.1.0-beta`，使命令行类型检查和编辑器使用相同的 TypeScript 版本。测试套件覆盖 5 个测试文件共 14 项测试（包含 `@ui-sdk/solid/agent` 交互测试与零 `console.warn` 断言）。

测试环境采用兼容 Node 22.18.0 的 jsdom 29，在 [vitest-setup.ts](vitest-setup.ts) 中提供 `matchMedia`、`ResizeObserver`、`CSS.supports` 与 `[popover][data-open]` 测试垫片。

- 在 [组件目录](src/features/gallery/ComponentDemos.tsx) 中添加示例及搜索信息。
- 在 [首页路由](src/routes/index.tsx) 中组合导航、搜索、筛选和收藏。
- [全局样式](src/App.css) 加载主题、字体和 Tailwind。[控件样式](src/ui/controls/Controls.module.css) 定义可复用的交互外观。
- 文件路由由 `src/routes` 生成。`file-routes.d.ts` 随模板提供，以便首次启动前运行类型检查，Vite 会随路由变更重新生成它。
- [AGENTS.md](AGENTS.md) 记录 Solid 2 和 ui-sdk 的开发约定。`.agents/skills/ui-sdk` 包含项目级 skill。
