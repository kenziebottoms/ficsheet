import { Routes, Route, useParams } from 'react-router';

import Redirect from '@/components/Redirect';

import Journal from './Journal';
import MonthlyCharts from './MonthlyCharts';
import Goals from './Goals';
import FicManager from './FicManager';
import TabMenuLayout from './TabMenuLayout';

const YearlyCharts = () => {
  const { month, year } = useParams()
  return <Routes>
    <Route element={<TabMenuLayout />}>
      <Route index path="/" element={<Redirect to={`/year/${year}/month/${month}/charts`} />} />
      <Route path="charts" element={<MonthlyCharts />} />
      <Route path="goals" element={<Goals />} />
      <Route path="journal" element={<Journal />} />
      <Route path="fics" element={<FicManager />} />
    </Route>
  </Routes>
}

export default YearlyCharts