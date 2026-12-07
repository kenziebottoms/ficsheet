import { ArrowDropDown } from "@mui/icons-material";

import Table from "@/components/Table"

import type { Ship } from "@/types"

const ShipLeaderboard = ({
  topShips,
  className = '',
}: {
  topShips: Ship[];
  className?: string;
}) => {
  return <div className={`space-y-2 ${className}`}>
    <h3>Top 10 Ships</h3>
    <Table
      className="w-full"
      headers={['Ship', 'Fandom', <>Words Written <ArrowDropDown /></>, 'Years Active']}
      data={topShips.map(ship => ([
        <div className='py-1'>{ship.name}</div>,
        <div className='py-1'>{ship.fandom}</div>,
        <div className='py-1'>{ship.totalWordsWritten.toLocaleString()}</div>,
        <div className='py-1'>
          {ship.firstWritten.slice(0, 4)}
          {ship.firstWritten.slice(0, 4) === ship.lastWritten.slice(0, 4) ? '' : `-'${ship.lastWritten.slice(2, 4)}`}
        </div>,
      ]))}
    />
  </div>
}

export default ShipLeaderboard