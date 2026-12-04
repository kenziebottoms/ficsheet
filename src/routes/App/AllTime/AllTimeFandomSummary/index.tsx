import _ from 'lodash';

import Badge from '@/components/Badge';
import Widget from '@/components/Widget';

import type { Fandom, FandomSummary } from '@/types';

import { reformatDate } from '@/utils/dates';

import FandomLeaderboard from './FandomLeaderboard';

const AllTimeFandomSummary = ({
  fandoms,
  fandomSummary,
}: {
  fandoms: Fandom[];
  fandomSummary: FandomSummary | null;
}) => {
  const topFandoms = _.orderBy(fandoms, 'totalWordsWritten').reverse().slice(0, 10)

  return <Widget title="Fandom Summary" className='w-full text-center space-y-2'>
    <div className='flex flex-row gap-2'>
      <FandomLeaderboard
        className='grow'
        topFandoms={topFandoms}
      />
      {fandomSummary != null && <div className='flex flex-col gap-2'>
        <Badge
          title="Total Fandoms"
          style="primary"
        >
          {fandomSummary.totalCount}
        </Badge>
        <Badge
          title="Longest Running"
          style="secondary"
        >
          {fandomSummary.longestRunning.name}
          <div className='text-sm'>
            {reformatDate(fandomSummary.longestRunning.firstWritten, 'yyyy-MM-dd', 'yyyy')}
            {' - '}
            {reformatDate(fandomSummary.longestRunning.lastWritten, 'yyyy-MM-dd', 'yyyy')}
          </div>
        </Badge>
      </div>}
    </div>
  </Widget>
}

export default AllTimeFandomSummary 