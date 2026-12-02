import { Route, Routes } from 'react-router';

import Redirect from '@/components/Redirect';

import AllTime from './AllTime';
import Charts from './Charts';
import YearMenuLayout from './YearMenuLayout';

function App() {
  return (
    <Routes>
      <Route index path="/" element={<Redirect to={`/year/${new Date().getFullYear()}/month/all`} />} />
      <Route path="year" element={<YearMenuLayout />}>
        <Route index path="/year" element={<Redirect to={`/year/${new Date().getFullYear()}/month/all`} />} />
        <Route path="all" element={<AllTime />} />
        <Route path=":year/month/:month/*" element={<Charts />} />
      </Route>
    </Routes>
  )
}

export default App
