import { use, useEffect, useState } from 'react'
import { ContentPaste } from '@mui/icons-material'

import { exportData, selectFandoms, selectFandomSummary, selectRunningTotal, selectShips } from '@/api'

import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { ElementStyleBackgroundClassNames } from '@/components/constants'

import { AuthContext } from '@/contexts/Auth/AuthContext'

import type { FandomSummary, Fandom, RunningTotal, Ship } from '@/types'

import { copyPrettyJson } from '@/utils'

import AllTimeFandomPieChart from './AllTimeFandomPieChart'
import AllTimeFandomSummary from './AllTimeFandomSummary'
import ShipLeaderboard from './ShipLeaderboard'
import LifetimeWordCountLineChart from './LifetimeWordCountLineChart'
import YearlyRunningWordCountLineChart from './YearlyRunningWordCountLineChart'

const AllTime = () => {
  const { availableYears } = use(AuthContext)
  const [runningTotals, setRunningTotals] = useState<RunningTotal[][]>()
  const [lifetimeRunningTotal, setLifetimeRunningTotal] = useState<RunningTotal[]>([])
  const [fandoms, setFandoms] = useState<Fandom[]>([])
  const [fandomSummary, setFandomSummary] = useState<FandomSummary | null>(null)
  const [ships, setShips] = useState<Ship[]>([])

  useEffect(() => {
    Promise.all(availableYears.filter(y => y != null)
      .map(selectRunningTotal))
      .then(setRunningTotals)

    selectRunningTotal().then(setLifetimeRunningTotal)

    selectFandoms().then(setFandoms)

    selectFandomSummary().then(setFandomSummary)

    selectShips().then(setShips)
  }, [])

  if (runningTotals == null || lifetimeRunningTotal.length === 0) return null;

  return <div className={`${ElementStyleBackgroundClassNames.primary} pt-1`}>
    <div className='p-3 bg-zinc-900 flex flex-col gap-3 items-center'>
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
      <ShipLeaderboard ships={ships} />

      <YearlyRunningWordCountLineChart runningTotals={runningTotals} />
      <AllTimeFandomPieChart fandoms={fandoms} />
      <LifetimeWordCountLineChart lifetimeRunningTotal={lifetimeRunningTotal} />
    </div>
  </div>
}

export default AllTime