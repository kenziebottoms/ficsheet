import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, ThemeProvider } from '@mui/material/styles';

import { AuthProvider } from '@/contexts/Auth/AuthProvider';

import Router from '@/routes'

import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* For rendering MUI charts in dark mode */}
    <ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
