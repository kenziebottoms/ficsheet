import _ from 'lodash';
import type { PieValueType } from '@mui/x-charts';

import PieChart from '@/components/PieChart';
import Widget from '@/components/Widget';

import type { Fandom } from '@/types'

const AllTimeFandomPieChart = ({
  className = '',
  fandoms,
}: {
  className?: string;
  fandoms: Fandom[];
}) => {
  if (fandoms == null) return null;

  const data: PieValueType[] = _.orderBy(fandoms, 'totalWordsWritten').map(({ name, totalWordsWritten }) => ({
    label: name,
    value: totalWordsWritten,
  })).reverse()
  // 
  /**
   * Split `fandoms` sorted by total words written into two halves:
   * `majors` for most of the pie chart and `minors` for the sliver breakout chart.
   */
  const majors = _.orderBy(data.slice(0, data.length / 2), 'label')
  const minors = _.orderBy(data.slice(data.length / 2), 'label')
  const minorSum = _.sumBy(minors, 'value')
  const majorSum = _.sumBy(majors, 'value')
  const maxMinor = _.maxBy(minors, 'value')?.value
  const minorPercentage = minorSum / (majorSum + minorSum)

  // AFTER all the math is done...
  majors.push({
    label: "Minor Fandoms",
    value: minorSum,
    color: '#555',
  })

  return <Widget className={`${className} flex flex-col gap-y-4`}>
    <h3>Fandoms</h3>
    <PieChart
      className='flex flex-col gap-y-2'
      title={`Major Fandoms (> ${maxMinor?.toLocaleString()} words)`}
      data={majors}
      width={400}
      height={400}
      seriesProps={{
        // center last section (Other) at bottom
        startAngle: 180 - ((minorPercentage * 360) / 2),
        // center last section (Other) at bottom
        endAngle: -180 - ((minorPercentage * 360) / 2),
      }}
      legendFirst
      legendSx={{
        gap: '.5rem 1rem',
        maxHeight: '300px',
        flexWrap: 'wrap',
        marginRight: '1rem',
      }}
    />
    <PieChart
      title={`Minor Fandoms (≤ ${maxMinor?.toLocaleString()} words)`}
      className='flex flex-col gap-y-2'
      data={minors}
      width={350}
      height={350}
      seriesProps={{
        innerRadius: '60%',
      }}
      legendSx={{
        gap: '.5rem 1rem',
        maxHeight: '300px',
        flexWrap: 'wrap',
        marginLeft: '1rem',
      }}
    />
  </Widget>
}

export default AllTimeFandomPieChart