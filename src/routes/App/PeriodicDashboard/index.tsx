import { useEffect } from 'react';
import { Routes, Route, useParams, useNavigate } from 'react-router';

import Redirect from '@/components/Redirect';

import Journal from './Journal';
import MonthlyCharts from './MonthlyCharts';
import Goals from './Goals';
import FicManager from './FicManager';
import TabMenuLayout from './TabMenuLayout';

const PeriodicDashboard = () => {
  const { month, year } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    if (year != null && month == null) {
      navigate(`/year/${year}/month/all/charts`)
    }
  }, [year, month])

  return <Routes>
    <Route element={<TabMenuLayout />}>
      <Route index path="/" element={<Redirect to={`/year/${year}/month/${month ?? 'all'}/charts`} />} />
      <Route path="charts" element={<MonthlyCharts />} />
      <Route path="goals" element={<Goals />} />
      <Route path="journal" element={<Journal />} />
      <Route path="fics" element={<FicManager />} />
    </Route>
  </Routes>
}

export default PeriodicDashboard