import { PieChart as MuiPieChart, type PieSeries, type PieValueType } from '@mui/x-charts';
import Typography from '@mui/material/Typography';
import type { SxProps } from '@mui/material/styles';

import ErrorBoundary from '@/components/ErrorBoundary';

import { getDynamicColorPalette } from '@/utils/colors';

const PieChart = ({
  title = '',
  className = '',
  data,
  width,
  height,
  seriesProps,
  legendFirst = false,
  legendSx,
}: {
  title?: string;
  className?: string;
  data: PieValueType[];
  width: number;
  height: number;
  seriesProps?: Omit<PieSeries, 'data'>;
  legendFirst?: boolean;
  legendSx?: SxProps;
}) => {
  return <div className={`${className} space-y-2`}>
    <ErrorBoundary>
      {!!title && <Typography>{title}</Typography>}
      <MuiPieChart
        title={title}
        series={[{
          data,
          ...seriesProps,
        }]}
        width={width}
        height={height}
        colors={getDynamicColorPalette(data.length)}
        slotProps={{
          legend: {
            direction: 'vertical',
            position: {
              horizontal: legendFirst ? 'start' : 'end',
            },
            sx: legendSx,
          },
        }}
      />
    </ErrorBoundary>
  </div>
}

export default PieChart