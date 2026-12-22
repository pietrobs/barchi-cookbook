import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from '~/App'
import '~/styles/base.css'
import '~/styles/theme.css'
import '~/styles/identities/legivel.css'
import '~/styles/identities/atual-refinado.css'
import '~/styles/identities/classico.css'
import '~/styles/identities/moderno.css'
import '~/styles/identities/familia.css'
import { applyIdentity, currentIdentity } from '~/lib/identity'

/* Before the first paint, so the book never flashes in the wrong look. */
applyIdentity(currentIdentity())

const root = document.getElementById('root')

if (!root) throw new Error('Root element #root not found')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
