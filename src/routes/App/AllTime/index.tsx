import { use, useEffect, useState } from 'react'
import { Favorite, WindPower } from '@mui/icons-material'

import { selectFandoms, selectFandomSummary, selectRunningTotal, selectShips, selectShipSummary } from '@/api'

import Badge from '@/components/Badge'
import { ElementStyleBackgroundClassNames } from '@/components/constants'

import { AuthContext } from '@/contexts/Auth/AuthContext'

import type { FandomSummary, Fandom, RunningTotal, Ship, ShipSummary } from '@/types'

import AllTimeFandomPieChart from './AllTimeFandomPieChart'
import AllTimeFandomSummary from './AllTimeFandomSummary'
import AllTimeShipSummary from './AllTimeShipSummary'
import LifetimeWordCountLineChart from './LifetimeWordCountLineChart'
import YearlyRunningWordCountLineChart from './YearlyRunningWordCountLineChart'

const AllTime = () => {
  const { availableYears } = use(AuthContext)
  const [runningTotals, setRunningTotals] = useState<RunningTotal[][]>()
  const [lifetimeRunningTotal, setLifetimeRunningTotal] = useState<RunningTotal[]>([])
  const [fandoms, setFandoms] = useState<Fandom[]>([])
  const [fandomSummary, setFandomSummary] = useState<FandomSummary | null>(null)
  const [ships, setShips] = useState<Ship[]>([])
  const [shipSummary, setShipSummary] = useState<ShipSummary | null>(null)

  useEffect(() => {
    Promise.all(availableYears.filter(y => y != null)
      .map(selectRunningTotal))
      .then(setRunningTotals)

    selectRunningTotal().then(setLifetimeRunningTotal)
    selectFandoms().then(setFandoms)
    selectFandomSummary().then(setFandomSummary)
    selectShips().then(setShips)
    selectShipSummary().then(setShipSummary)
  }, [])

  if (runningTotals == null || lifetimeRunningTotal.length === 0) return null;

  return <div className={`${ElementStyleBackgroundClassNames.primary} p-1 rounded-md`}>
    <div className='p-1 flex flex-col gap-4 items-center'>
      <Badge title='Total Words Written' style="primary">
        {lifetimeRunningTotal[lifetimeRunningTotal.length - 1].running_total.toLocaleString()}
      </Badge>

      <h2 className='text-white font-bold'>
        <WindPower fontSize='large' />{' '}
        Fandoms
      </h2>
      <AllTimeFandomSummary
        fandoms={fandoms}
        fandomSummary={fandomSummary}
      />

      <h2 className='text-white font-bold'>
        <Favorite fontSize='large' />{' '}
        Ships
      </h2>
      <AllTimeShipSummary
        ships={ships}
        shipSummary={shipSummary}
      />

      <YearlyRunningWordCountLineChart runningTotals={runningTotals} />
      <AllTimeFandomPieChart fandoms={fandoms} />
      <LifetimeWordCountLineChart lifetimeRunningTotal={lifetimeRunningTotal} />
    </div>
  </div>
}

export default AllTime