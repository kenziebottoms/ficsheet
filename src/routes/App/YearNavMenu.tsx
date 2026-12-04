import { use } from 'react';
import { NavLink } from 'react-router'

import BlurredOverflowContainer from '@/components/BlurredOverflowContainer'
import Button from '@/components/Button'

import { AuthContext } from '@/contexts/Auth/AuthContext';

const YearNavMenu = () => {
  const { availableYears } = use(AuthContext)
  const thisYear = new Date().getFullYear()

  return <BlurredOverflowContainer x className='grow flex flex-row gap-2'>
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

    {availableYears.slice(1).map(y => <NavLink
      key={y}
      to={`/year/${y}`}
    >
      {({ isActive }) => (
        <Button
          style={isActive ? 'primary' : 'subtle'}
          className={`${isActive ? 'rounded-b-none py-2' : 'mb-2'} w-full whitespace-nowrap transition-all duration-100`}
        >
          {y}
        </Button>
      )}
    </NavLink>)}
  </BlurredOverflowContainer>
}

export default YearNavMenu