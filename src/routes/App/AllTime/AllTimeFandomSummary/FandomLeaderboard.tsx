import { ArrowDropDown } from "@mui/icons-material";

import Table from "@/components/Table"

import type { Fandom } from "@/types"

const FandomLeaderboard = ({
  className = '',
  topFandoms,
}: {
  className?: string;
  topFandoms: Fandom[];
}) => {
  return <Table
    className={className}
    headers={['Fandom', <>Words Written <ArrowDropDown /></>, 'Years Active']}
    data={topFandoms.map(fandom => ([
      <div className='py-1'>{fandom.name}</div>,
      <div className='py-1'>{fandom.totalWordsWritten.toLocaleString()}</div>,
      <div className='py-1'>
        {fandom.firstWritten.slice(0, 4)}
        {fandom.firstWritten.slice(0, 4) === fandom.lastWritten.slice(0, 4) ? '' : `-'${fandom.lastWritten.slice(2, 4)}`}
      </div>,
    ]))}
  />
}

export default FandomLeaderboard