import { use, useEffect, useState } from 'react'
import { ContentPaste } from '@mui/icons-material'

import { exportData, selectFandoms, selectFandomSummary, selectRunningTotal, selectShips, selectShipSummary } from '@/api'

import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { ElementStyleBackgroundClassNames } from '@/components/constants'

import { AuthContext } from '@/contexts/Auth/AuthContext'

import type { FandomSummary, Fandom, RunningTotal, Ship, ShipSummary } from '@/types'

import { copyPrettyJson } from '@/utils'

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
    <div className='p-1 flex flex-col gap-3 items-center'>
      <div className='flex flex-row gap-3'>
        <Badge title='Total Words Written' style="primary">
          {lifetimeRunningTotal[lifetimeRunningTotal.length - 1].running_total.toLocaleString()}
        </Badge>
        <Badge
          title="Total Ships"
          style="subtle"
        >
          {ships.length}
        </Badge>
        <Button
          style="outline"
          icon={ContentPaste}
          onClick={() => exportData().then(copyPrettyJson)}
          className='self-start'
        >
          Export
        </Button>
      </div>

      <AllTimeFandomSummary
        fandoms={fandoms}
        fandomSummary={fandomSummary}
      />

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