import { use, useEffect, useState } from 'react'
import { EditCalendar, OutlinedFlag } from '@mui/icons-material'
import { isPast, parse } from 'date-fns'
import _ from 'lodash'

import { DataCacheContext } from '@/contexts/DataCache/DataCacheContext'

import Button from '@/components/Button'
import Modal from '@/components/Modal'
import Toggle from '@/components/Toggle'

import GoalForm from '@/forms/GoalForm'
import EntryForm from '@/forms/EntryForm'
import Dropdown from '@/forms/Dropdown'

import type { Goal, WithId, WordCountEntry } from '@/types'

import { sleep } from '@/utils'

import GoalTracker from './GoalTracker'
import { GoalSortOptions, type GoalSort } from './constants'

const Goals = () => {
  const { goals, refreshData, year } = use(DataCacheContext)
  const [goalFormValues, setGoalFormValues] = useState<Partial<WithId<Goal>> | null>(null)
  const [entryFormValues, setEntryFormValues] = useState<Partial<WithId<WordCountEntry>> | null>(null)
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [showEntryForm, setShowEntryForm] = useState(false)
  const [hideCompleted, setHideCompleted] = useState(false)
  const [hidePast, setHidePast] = useState(year === new Date().getFullYear())
  const [sortBy, setSortBy] = useState<GoalSort>('name')

  useEffect(() => {
    if (goalFormValues != null) {
      setShowGoalForm(true)
    }
  }, [goalFormValues])
  useEffect(() => {
    if (!showGoalForm && goalFormValues != null) {
      setGoalFormValues(null)
    }
  }, [showGoalForm])
  useEffect(() => {
    if (entryFormValues != null) {
      setShowEntryForm(true)
    }
  }, [entryFormValues])

  const filteredGoals = _.orderBy(goals || [], sortBy.replace("-", ""), sortBy.startsWith("-") ? "desc" : "asc")
    .filter(goal => !hideCompleted || goal.targetWordCount > goal.totalWordsWritten)
    .filter(goal => !hidePast || goal.endDate == null || !isPast(parse(goal.endDate, 'yyyy-MM-dd', new Date())))

  return <div className='space-y-2'>
    <div className='bg-zinc-900 p-2 rounded-md flex flex-row items-center flex-wrap justify-between gap-4'>
      <Dropdown
        inlineLabel
        compact
        options={GoalSortOptions}
        defaultValue={sortBy}
        name="sortBy"
        label="Sort by"
        onChange={setSortBy}
        hidePlaceholder
      />
      <div className='flex flex-row gap-4'>
        <Toggle
          label="Hide completed"
          value={hideCompleted}
          onChange={setHideCompleted}
          className="text-sm"
        />
        <Toggle
          label="Hide ended"
          value={hidePast}
          onChange={setHidePast}
          className="text-sm"
        />
      </div>

      <div className='flex flex-row gap-2'>
        <Button
          style="secondary"
          icon={OutlinedFlag}
          onClick={() => setGoalFormValues({})}
          small
        >
          Add Goal
        </Button>
        <Button
          style="primary"
          icon={EditCalendar}
          onClick={() => setEntryFormValues({})}
          small
        >
          Log Word Count
        </Button>
      </div>
    </div>

    <div className='flex flex-col gap-2 bg-zinc-800 rounded-md p-2'>
      {filteredGoals.map(goal => <GoalTracker
        key={goal.id}
        goal={goal}
        setGoalFormValues={setGoalFormValues}
        setEntryFormValues={setEntryFormValues}
      />)}

      <Modal
        open={showGoalForm}
        setOpen={setShowGoalForm}
      >
        <GoalForm
          className='bg-zinc-800'
          values={goalFormValues}
          onCompleted={async () => {
            setShowGoalForm(false)
            await sleep(100)
            setGoalFormValues(null)
            refreshData()
          }}
        />
      </Modal>

      <Modal
        open={showEntryForm}
        setOpen={setShowEntryForm}
      >
        <EntryForm
          className='bg-zinc-800'
          values={entryFormValues}
          onCompleted={async () => {
            setShowEntryForm(false)
            await sleep(100)
            setEntryFormValues(null)
            refreshData()
          }}
        />
      </Modal>
    </div>
  </div>
}

export default Goals