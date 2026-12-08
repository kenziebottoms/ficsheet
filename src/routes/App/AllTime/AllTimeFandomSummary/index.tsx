import _ from 'lodash';

import Badge from '@/components/Badge';

import type { Fandom, FandomSummary } from '@/types';

import { reformatDate } from '@/utils/dates';

import FandomLeaderboard from './FandomLeaderboard';
import AllTimeFandomPieChart from './AllTimeFandomPieChart';

const AllTimeFandomSummary = ({
  fandoms,
  fandomSummary,
}: {
  fandoms: Fandom[];
  fandomSummary: FandomSummary | null;
}) => {
  const topFandoms = _.orderBy(fandoms, 'totalWordsWritten').reverse().slice(0, 10)

  return <div className='bg-zinc-800 rounded-xl p-3 w-full text-center'>
    <div className='flex flex-row flex-wrap gap-3'>
      <FandomLeaderboard
        className='grow'
        topFandoms={topFandoms}
      />
      {fandomSummary != null && <div className='grow flex flex-row flex-wrap lg:flex-col gap-2'>
        <Badge
          title="Total Fandoms"
          style="primary"
          className='grow'
        >
          {fandomSummary.totalCount}
        </Badge>
        <Badge
          title="Longest Running"
          style="subtle"
          className='grow'
        >
          {fandomSummary.longestRunning.name}
          <div className='text-sm'>
            {reformatDate(fandomSummary.longestRunning.firstWritten, 'yyyy-MM-dd', 'yyyy')}
            {' - '}
            {reformatDate(fandomSummary.longestRunning.lastWritten, 'yyyy-MM-dd', 'yyyy')}
          </div>
        </Badge>
        <Badge
          title="Most Fics"
          style="secondary"
          className='grow'
        >
          {fandomSummary.mostFics.name}
          <div className='text-sm'>
            {fandomSummary.mostFics.ficCount} fic{fandomSummary.mostFics.ficCount === 1 ? '' : 's'}
          </div>
        </Badge>
      </div>}
      <AllTimeFandomPieChart
        className="grow"
        fandoms={fandoms}
      />
    </div>
  </div>
}

export default AllTimeFandomSummary 