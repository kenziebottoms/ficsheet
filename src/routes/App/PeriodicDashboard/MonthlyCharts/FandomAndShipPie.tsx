import { use } from 'react';
import { PieChart } from '@mui/x-charts'
import _ from 'lodash'

import { MonthContext } from '@/contexts/Month/MonthContext';

import Widget from '@/components/Widget';

import { getDynamicColorPalette } from '@/utils/colors';

const FandomAndShipPie = ({
  className = '',
}) => {
  const { filteredEntries } = use(MonthContext)
  const entryPerFandom = _.orderBy(_.uniqBy(filteredEntries, 'fandom'), 'fandom')
  const palette = getDynamicColorPalette(entryPerFandom.length)
  const fandomColors: Record<string, string> = {
    'Non-fiction': "#666666",
  }
  const fandomData = entryPerFandom.map((entry, i) => {
    if (entry.fandom != null && entry.fandom !== 'Non-fiction') {
      fandomColors[entry.fandom] = palette[i % palette.length]
    }
    return {
      id: i,
      label: entry.fandom,
      value: _.sumBy(_.filter(filteredEntries, { fandom: entry.fandom }), 'count'),
      color: entry.fandom === 'Non-fiction' ? '#666666' : palette[i % palette.length],
    }
  })

  const entryPerShip = _.orderBy(_.uniqBy(filteredEntries, entry => `${entry.fandom}:${entry.ship}`), 'fandom')
  const shipData = entryPerShip.map((entry, i) => {
    return {
      id: i,
      label: entry.ship ?? 'N/A',
      value: _.sumBy(_.filter(filteredEntries, { ship: entry.ship, fandom: entry.fandom }), 'count'),
      color: entry.ship ? (entry.fandom ? fandomColors[entry.fandom] : '#666666') : entry.fandom ? `${fandomColors[entry.fandom]}99` : '#666666',
    }
  })

  return <Widget title="Word Count By Fandom and Ship" className={className}>
    <PieChart
      className='hide-second-series'
      series={[
        {
          innerRadius: '0%',
          outerRadius: '65%',
          data: fandomData,
          arcLabel: 'label',
          arcLabelMinAngle: 35,
        },
        {
          innerRadius: '75%',
          outerRadius: '100%',
          data: shipData,
          arcLabel: 'label',
          arcLabelMinAngle: 18,
        },
      ]}
      slotProps={{
        legend: {
          className: 'hide-second-series',
        },
      }}
      sx={{
        fontSize: '10pt',
      }}
      width={500}
      height={500}
    />
  </Widget>
}

export default FandomAndShipPie