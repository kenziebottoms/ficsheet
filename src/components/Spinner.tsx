import { ElementStyleBackgroundClassNames, } from './constants';
import type { ElementStyle } from './types';

const Spinner = ({
  style = 'primary'
}: {
  style?: ElementStyle;
}) => {
  return <div className={`${ElementStyleBackgroundClassNames[style]} animate-spin w-10 h-10 rounded-full`}>
    <div className='sr-only'>Loading...</div>
  </div>
}

export default Spinner