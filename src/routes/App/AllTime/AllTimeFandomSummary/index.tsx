import _ from 'lodash';

import Badge from '@/components/Badge';
import Widget from '@/components/Widget';

import type { Fandom, FandomSummary } from '@/types';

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
            {fandomSummary.longestRunning.yearsWritten.toLocaleString('en-US', { maximumSignificantDigits: 3 })} years
          </div>
        </Badge>
      </div>}
    </div>
  </Widget>
}

export default AllTimeFandomSummary 