import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { HatbPage } from './pages/hatb'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HatbPage />
  </StrictMode>,
)
