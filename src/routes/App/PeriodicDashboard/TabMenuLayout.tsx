import { NavLink, Outlet, useParams } from 'react-router';
import { Flag, PieChart, TableChart, TextSnippet, type SvgIconComponent } from '@mui/icons-material';

import Button from '@/components/Button';

import { DataCacheProvider } from '@/contexts/DataCache/DataCacheProvider';
import { MonthProvider } from '@/contexts/Month/MonthProvider';

import { ElementStyleBackgroundClassNames } from '@/components/constants';

export const MonthlyChartTabNames = [
  "charts",
  "fics",
  "goals",
  "journal",
] as const;
export type MonthlyChartTabName = (typeof MonthlyChartTabNames)[number];
const TabIcons: Record<MonthlyChartTabName, SvgIconComponent> = {
  charts: PieChart,
  journal: TableChart,
  fics: TextSnippet,
  goals: Flag,
}

const TabMenuLayout = () => {
  const { year, month } = useParams()

  return <DataCacheProvider year={parseInt(year as string, 10)}>
    <div className={`flex flex-col gap-3 w-full ${ElementStyleBackgroundClassNames.secondary} pt-1`}>
      <div className="bg-zinc-900 pt-2 space-y-3">
        <MonthProvider>
          <div className="bg-zinc-800 px-2 md:px-5 py-2 rounded-xl md:rounded-full text-zinc-400 grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-row md:flex-wrap justify-around gap-2">
            {MonthlyChartTabNames.map(tab =>
              <NavLink
                key={tab}
                to={`/year/${year}/month/${month == null ? 'all' : month}/${tab}`}
              >
                {({ isActive }) => (
                  <Button
                    style={isActive ? "primary" : "subtle"}
                    icon={TabIcons[tab]}
                    className='capitalize font-mono'
                  >
                    {tab}
                  </Button>
                )}
              </NavLink>
            )}
          </div>
          <Outlet />
        </MonthProvider>
      </div>
    </div>
  </DataCacheProvider>
}

export default TabMenuLayout