import { use } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'

import { AuthContext } from '@/contexts/Auth/AuthContext'

import AdminPanel from './AdminPanel'
import App from './App'

const Router = () => {
  const { user } = use(AuthContext)
  return <BrowserRouter>
    <Routes>
      {import.meta.env.DEV && user != null && <Route path="admin" element={<AdminPanel />} />}
      <Route index path="*" element={<App />} />
    </Routes>
  </BrowserRouter>
}

export default Router