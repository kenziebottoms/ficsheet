import { use, useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router'

import Button from '@/components/Button'
import { AuthContext } from '@/contexts/Auth/AuthContext';

const YearNavMenu = () => {
  const { availableYears } = use(AuthContext)
  const [showYears, setShowYears] = useState(false)
  const { year } = useParams()
  const thisYear = new Date().getFullYear()

  useEffect(() => {
    setShowYears(false)
  }, [year])

  return <>
    <NavLink to="/year/all" className="block">
      {({ isActive }) => (
        <Button
          style={isActive ? 'primary' : 'subtle'}
          className={`${isActive ? 'rounded-b-none py-2' : 'mb-2'} whitespace-nowrap transition-all duration-100 capitalize`}
        >
          All Time
        </Button>
      )}
    </NavLink>

    <NavLink to={`/year/${thisYear}`} className="block">
      {({ isActive }) => (
        <Button
          style={isActive ? 'secondary' : 'subtle'}
          className={`${isActive ? 'rounded-b-none py-2' : 'mb-2'} whitespace-nowrap transition-all duration-100 capitalize`}
        >
          {thisYear}
        </Button>
      )}
    </NavLink>

    <div className='grow overflow-x-auto flex flex-row gap-2'>
      {availableYears.slice(1).map(y => <NavLink
        key={y}
        to={`/year/${y}`}
      >
        {({ isActive }) => (
          <Button
            style={isActive ? 'primary' : 'subtle'}
            className={`${isActive ? 'rounded-b-none py-2' : 'mb-2'} w-full whitespace-nowrap transition-all duration-100`}
            disabled={!showYears}
          >
            {y}
          </Button>
        )}
      </NavLink>)}
    </div>
  </>
}

export default YearNavMenu