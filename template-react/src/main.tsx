import ReactDOM from 'react-dom/client'
import './styles.css'
import { StrictMode } from 'react'
import { App } from '#/app/App'
import { trackPreloadError } from '#/lib/preloadError'

window.addEventListener('vite:preloadError', trackPreloadError)

const rootElement = document.getElementById('root')!

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
