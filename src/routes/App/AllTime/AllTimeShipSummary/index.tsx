import _ from 'lodash';

import Badge from '@/components/Badge';

import type { Ship, ShipSummary } from '@/types';

import { reformatDate } from '@/utils/dates';

import ShipLeaderboard from './ShipLeaderboard';

const AllTimeFandomSummary = ({
  ships,
  shipSummary,
}: {
  ships: Ship[];
  shipSummary: ShipSummary | null;
}) => {
  const topShips = _.orderBy(ships, 'totalWordsWritten').reverse().slice(0, 10)

  return <div className='bg-zinc-800 rounded-xl p-3 w-full text-center'>
    <div className='flex flex-row flex-wrap gap-3'>
      <ShipLeaderboard
        className='grow'
        topShips={topShips}
      />
      {shipSummary != null && <div className='grow flex flex-row flex-wrap lg:flex-col gap-2'>
        <div className='grow flex flex-row flex-wrap gap-2'>
          <Badge
            title="Total Ships"
            style="primary"
            className='grow'
          >
            {shipSummary.totalCount}
          </Badge>
          <Badge
            title="Ship Index"
            style="secondary"
            className='grow'
          >
            {shipSummary.shippiness.toLocaleString(undefined, { style: 'percent', maximumSignificantDigits: 3 })}
            <div className='text-sm leading-tight'>
              words written<br />tagged with a ship
            </div>
          </Badge>
        </div>
        <Badge
          title="Longest Running"
          style="subtle"
          className='grow'
        >
          {shipSummary.longestRunning.name}
          <div className='text-sm'>
            {reformatDate(shipSummary.longestRunning.firstWritten, 'yyyy-MM-dd', 'yyyy')}
            {' - '}
            {reformatDate(shipSummary.longestRunning.lastWritten, 'yyyy-MM-dd', 'yyyy')}
          </div>
        </Badge>
        <Badge
          title="Most Fics"
          style="secondary"
          className='grow'
        >
          {shipSummary.mostFics.name}
          <div className='text-sm'>
            {shipSummary.mostFics.ficCount} fic{shipSummary.mostFics.ficCount === 1 ? '' : 's'}
          </div>
        </Badge>
      </div>}
    </div>
  </div>
}

export default AllTimeFandomSummary 