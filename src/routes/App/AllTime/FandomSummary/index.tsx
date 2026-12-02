import _ from 'lodash';

import Badge from '@/components/Badge';
import Widget from '@/components/Widget';

import type { Fandom } from '@/types';

import FandomLeaderboard from './FandomLeaderboard';

const FandomSummary = ({
  fandoms,
}: {
  fandoms: Fandom[];
}) => {
  const topFandoms = _.orderBy(fandoms, 'totalWordsWritten').reverse().slice(0, 10)

  return <Widget title="Fandom Summary" className='w-full text-center space-y-2'>
    <div className='flex flex-row gap-2'>
      <FandomLeaderboard
        className='grow'
        topFandoms={topFandoms}
      />
      <div className='flex flex-col gap-2'>
        <Badge
          title="Total Fandoms"
          style="primary"
        >
          {fandoms.length}
        </Badge>
      </div>
    </div>
  </Widget>
}

export default FandomSummary 