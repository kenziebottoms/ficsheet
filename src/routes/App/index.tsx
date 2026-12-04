import { Route, Routes } from 'react-router';

import Redirect from '@/components/Redirect';

import AllTime from './AllTime';
import PeriodicDashboard from './PeriodicDashboard';
import YearMenuLayout from './YearMenuLayout';

function App() {
  return (
    <Routes>
      <Route index path="/" element={<Redirect to={`/year/${new Date().getFullYear()}/month/all/charts`} />} />
      <Route path="year" element={<YearMenuLayout />}>
        <Route path="all" element={<AllTime />} />
        <Route path=":year/month?/:month?/*" element={<PeriodicDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
