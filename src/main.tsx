import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { ClerkProvider } from '@clerk/clerk-react'
import { Provider } from 'react-redux'

import { AppProvider } from '@/contexts/AppContext'
import { router } from '@/routes/router'
import { store } from '@/store/store'

import './index.css'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string

createRoot(
  document.getElementById('root')!
).render(
  <StrictMode>

    <Provider store={store}>

      <ClerkProvider
        publishableKey={
          PUBLISHABLE_KEY
        }
      >

        <AppProvider>

          <RouterProvider
            router={router}
          />

        </AppProvider>

      </ClerkProvider>

    </Provider>

  </StrictMode>,
)