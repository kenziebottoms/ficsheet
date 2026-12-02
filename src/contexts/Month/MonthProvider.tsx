import { use, useEffect, useState, type PropsWithChildren } from "react";
import { NavLink, useParams } from "react-router";

import Button from "@/components/Button";
import { ElementStyleBackgroundClassNames } from "@/components/constants";

import { MonthNames, type DailyTotal, type WithId, type WordCountEntry } from "@/types";

import { filterByYearAndMonth } from "@/utils/dates";

import { DataCacheContext } from "@/contexts/DataCache/DataCacheContext";

import { MonthContext } from "./MonthContext";

export const MonthProvider = ({ children }: PropsWithChildren) => {
  // month=null means select the entire year
  const { month: m } = useParams()
  const month = (m === 'all' || m == null) ? null : parseInt(m, 10)
  const { dailyEntries, dailyTotals, year } = use(DataCacheContext)
  const thisYear = new Date().getFullYear()

  const [filteredEntries, setFilteredEntries] = useState<WithId<WordCountEntry>[]>([])
  const [filteredDailyTotals, setFilteredDailyTotals] = useState<DailyTotal[]>([])

  useEffect(() => {
    setFilteredEntries(filterByYearAndMonth(dailyEntries, year, month, true))
  }, [dailyEntries, year, month])

  useEffect(() => {
    setFilteredDailyTotals(filterByYearAndMonth(dailyTotals, year, month, true))
  }, [dailyTotals, year, month])

  return (
    <div>
      <MonthContext value={{
        month,
        filteredEntries,
        filteredDailyTotals,
      }}>
        <div className='flex flex-row items-end gap-2'>
          <NavLink
            to={`/year/${year}/month/all`}
            className={({ isActive }) => `block whitespace-nowrap transition-all ${isActive ? 'mt-2' : 'mb-2'} `}
          >
            {({ isActive }) => (
              <Button
                style={isActive ? 'primary' : 'subtle'}
                className={`whitespace-nowrap transition-all m-0 ${isActive && 'rounded-b-none'}`}
              >
                {year === thisYear ? 'YTD' : "Overall"}
              </Button>
            )}
          </NavLink>
          {MonthNames
            // (to date if current year)
            .slice(0, year === thisYear ? (new Date().getMonth() + 1) : 12)
            .filter((_month, monthIndex) => filterByYearAndMonth(dailyEntries, year, monthIndex).length > 0)
            .map((monthName, m) => <NavLink
              key={m}
              to={`/year/${year}/month/${m}`}
              className={({ isActive }) => `block transition-all duration-100 ${isActive ? 'mt-2' : 'mb-2'}`}
            >
              {({ isActive }) => (
                <Button
                  style={isActive ? 'secondary' : 'subtle'}
                  className={`transition-all duration-100 capitalize ${isActive && 'rounded-b-none'}`}
                  small
                >
                  {monthName.slice(0, 3)}
                </Button>
              )}
            </NavLink>)}
          <div className='grow' />
        </div>
        <div className={[
          'rounded-md p-3 flex flex-col gap-3',
          month == null ? 'rounded-tl-none' : '',
          ElementStyleBackgroundClassNames[month === null ? 'primary' : 'secondary']
        ].join(' ')}>
          {children}
        </div>
      </MonthContext>
    </div>
  );
}
