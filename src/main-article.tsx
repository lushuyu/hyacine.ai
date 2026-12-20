import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { ArticlePage } from './pages/article'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ArticlePage />
  </StrictMode>,
)
