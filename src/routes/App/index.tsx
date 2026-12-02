import { Route, Routes } from 'react-router';

import Redirect from '@/components/Redirect';

import AllTime from './AllTime';
import YearlyCharts from './YearlyCharts';
import YearMenuLayout from './YearMenuLayout';

function App() {
  return (
    <Routes>
      <Route index path="/" element={<Redirect to={`/year/${new Date().getFullYear()}/month/all`} />} />
      <Route path="year" element={<YearMenuLayout />}>
        <Route path="all" element={<AllTime />} />
        <Route path=":year/month?/:month?/*" element={<YearlyCharts />} />
      </Route>
    </Routes>
  )
}

export default App
