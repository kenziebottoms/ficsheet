import { Link, Outlet } from 'react-router';

import Footer from '@/components/Footer';
import Logo from '@/components/Logo';
import UserMenu from '@/components/UserMenu';

import YearNavMenu from './YearNavMenu';

const YearMenuLayout = () => {
  return <div className='w-100vw h-full'>
    <div className="w-full flex flex-col gap-2 sm:flex-row items-center justify-between pt-2 pr-2">
      <Link to="/" className='block grow-0 shrink-0'>
        <Logo />
      </Link>

      <YearNavMenu />

      <div className='grow' />

      <UserMenu />
    </div>
    <Outlet />
    <Footer />
  </div>
}

export default YearMenuLayout