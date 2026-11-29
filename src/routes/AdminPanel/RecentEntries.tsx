import { useEffect, useState, useTransition, type ReactNode } from 'react'

import { selectAllWordCounts } from '@/api'

import Table from '@/components/Table'
import Spinner from '@/components/Spinner'

const RecentEntries = () => {
  const [isPending, startTransition] = useTransition()

  const [data, setData] = useState<ReactNode[][]>([])

  useEffect(() => {
    startTransition(async () => {
      const response = await selectAllWordCounts(null, '?orderBy=word_count.id&dir=DESC');
      setData(response.slice(0, 50).map(response => ([
        response.id,
        response.userId,
        response.date,
        response.count,
        `${response.fic} (${response.fandom})`,
      ])));
    })
  }, [])

  if (isPending) return <Spinner />

  return <div className='p-2'>
    <h3>Recent Entries</h3>
    <Table
      headers={['id', 'userId', 'date', 'count', 'fic']}
      data={data}
    />
  </div>
}

export default RecentEntries