import { Title } from '@solidjs/meta'
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js'
import catalog from '../features/gallery/Catalog.module.css'
import { categories, demos, type Category } from '../features/gallery/ComponentDemos'
import DemoCard from '../features/gallery/DemoCard'
import LayoutShowcase from '../features/gallery/LayoutShowcase'
import StudioHero from '../features/gallery/StudioHero'
import StudioHeader from '../features/shell/StudioHeader'
import { StudioFooter } from '../features/shell/StudioSite'
import { Button, SearchField } from '../ui'

const savedKey = 'forma:saved'

export default function Home() {
  const [category, setCategory] = createSignal<Category>('全部')
  const [query, setQuery] = createSignal('')
  const [savedOnly, setSavedOnly] = createSignal(false)
  const [saved, setSaved] = createSignal<string[]>([])

  onSettled(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(savedKey) ?? '[]')
      if (Array.isArray(stored)) {
        const validIds = new Set<string>(demos.map((demo) => demo.id))
        setSaved(stored.filter((id): id is string => typeof id === 'string' && validIds.has(id)))
      }
    } catch {
      /* Ignore storage failure in private windows. */
    }
  })

  function persistSaved(next: string[]) {
    setSaved(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {
      /* Ignore storage failure in private windows. */
    }
  }

  function toggleBookmark(id: string, pressed: boolean) {
    const current = saved()
    const next = pressed
      ? current.includes(id)
        ? current
        : [...current, id]
      : current.filter((item) => item !== id)
    persistSaved(next)
  }

  function resetAll() {
    setCategory('全部')
    setQuery('')
    setSavedOnly(false)
  }

  const shown = createMemo(() => {
    const keyword = query().trim().toLowerCase()
    const currentCategory = category()
    const bookmarks = savedOnly() ? new Set(saved()) : null
    return demos.filter((demo) => {
      if (bookmarks && !bookmarks.has(demo.id)) return false
      if (!bookmarks && currentCategory !== '全部' && demo.category !== currentCategory)
        return false
      if (!keyword) return true
      return (
        demo.title.toLowerCase().includes(keyword) ||
        demo.name.toLowerCase().includes(keyword) ||
        demo.description.toLowerCase().includes(keyword) ||
        demo.category.toLowerCase().includes(keyword)
      )
    })
  })

  return (
    <div lang="zh-CN">
      <Title>Forma Studio · 组件库</Title>
      <StudioHeader
        onHome={resetAll}
        savedOnly={savedOnly()}
        count={saved().length}
        onNavigate={(next) => {
          setSavedOnly(next)
          if (next) setCategory('全部')
        }}
      />

      <main class="page-width pb-14">
        <Show when={!savedOnly()}>
          <StudioHero onExplore={resetAll} />
        </Show>

        <section id="catalog" aria-labelledby="catalog-title" class="scroll-mt-5 pt-4 sm:pt-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <h2 id="catalog-title" class={catalog.heading}>
                {savedOnly() ? '收藏夹' : '组件目录'}
              </h2>
              <span class={catalog.count} aria-live="polite">
                {shown().length}
              </span>
            </div>
            <SearchField
              label="搜索组件"
              clearLabel="清除搜索"
              value={query()}
              onValueChange={setQuery}
            />
          </div>

          <Show when={!savedOnly()}>
            <div role="group" aria-label="组件分类" class="mt-4 flex flex-wrap gap-2">
              <For each={categories}>
                {(item) => (
                  <Button
                    variant="chip"
                    aria-pressed={category() === item ? 'true' : 'false'}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </Button>
                )}
              </For>
            </div>
          </Show>

          <Show
            when={shown().length > 0}
            fallback={
              <div
                class={[
                  catalog.empty,
                  'mt-6 grid justify-items-center gap-3 px-6 py-10 text-center',
                ]}
              >
                <p>
                  {savedOnly() && saved().length === 0
                    ? '收藏夹为空，点击任意组件卡片右上角的书签按钮即可收藏。'
                    : `没有找到与「${query().trim()}」匹配的组件。`}
                </p>
                <Button variant="secondary" onClick={resetAll}>
                  查看全部组件
                </Button>
              </div>
            }
          >
            <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <For each={shown()}>
                {(demo) => (
                  <DemoCard
                    demo={demo}
                    saved={saved().includes(demo.id)}
                    onBookmark={(pressed) => toggleBookmark(demo.id, pressed)}
                  />
                )}
              </For>
            </div>
          </Show>
        </section>

        <Show when={!savedOnly()}>
          <LayoutShowcase />
        </Show>
      </main>

      <StudioFooter active="/" onHome={resetAll} />
    </div>
  )
}
