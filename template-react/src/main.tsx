import ReactDOM from 'react-dom/client'
import './styles.css'
import { StrictMode } from 'react'
import { App } from '#/app/App'

const rootElement = document.getElementById('react-root')!

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
