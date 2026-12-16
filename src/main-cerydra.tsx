import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { CerydraPage } from './pages/cerydra'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CerydraPage />
  </StrictMode>,
)
