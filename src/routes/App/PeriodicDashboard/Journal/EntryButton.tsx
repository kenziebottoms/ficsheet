import { Edit } from '@mui/icons-material';

import Button from '@/components/Button';
import Pill from '@/components/Pill';

import type { WithId, WordCountEntry } from '@/types';

const EntryButton = ({
  entry,
  onClick,
}: {
  entry: WithId<WordCountEntry>;
  onClick: (entry: WithId<WordCountEntry>) => void;
}) => {
  return <div className="flex flex-row items-stretch">
    <Pill style="primary" className="rounded-r-none">
      {entry.fic}
    </Pill>
    <Button
      style="outline"
      small
      onClick={() => onClick(entry)}
      icon={Edit}
      className='rounded-l-none'
    >
      {entry.count}
    </Button>
  </div>
}

export default EntryButton