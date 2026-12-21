import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { TogawaPage } from './pages/togawa'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TogawaPage />
  </StrictMode>,
)
