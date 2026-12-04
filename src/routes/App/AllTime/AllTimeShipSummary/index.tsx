import _ from 'lodash';

import Badge from '@/components/Badge';

import type { Ship, ShipSummary } from '@/types';

import ShipLeaderboard from './ShipLeaderboard';

const AllTimeFandomSummary = ({
  ships,
  shipSummary,
}: {
  ships: Ship[];
  shipSummary: ShipSummary | null;
}) => {
  const topShips = _.orderBy(ships, 'totalWordsWritten').reverse().slice(0, 10)

  return <div className='bg-zinc-800 rounded-md p-3 w-full text-center space-y-2'>
    <div className='flex flex-row flex-wrap gap-2'>
      <ShipLeaderboard
        topShips={topShips}
      />
      {shipSummary != null && <div className='grow flex flex-row flex-wrap lg:flex-col gap-2'>
        <Badge
          title="Total Ships"
          style="primary"
          className='grow'
        >
          {shipSummary.totalCount}
        </Badge>
      </div>}
    </div>
  </div>
}

export default AllTimeFandomSummary 