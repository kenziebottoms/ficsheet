import { use } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { Login, Logout, PersonAdd, Troubleshoot } from '@mui/icons-material';

import { logOut } from '@/api';

import Button from '@/components/Button';
import Footer from '@/components/Footer';
import Logo from '@/components/Logo';
import YearNavMenu from '@/components/YearNavMenu';

import { AuthContext } from '@/contexts/Auth/AuthContext';

const YearMenuLayout = () => {
  const { user, setUser, showAuthForm } = use(AuthContext)

  return <div className='w-100vw h-full'>
    <div className="w-full flex flex-col gap-2 sm:flex-row items-center justify-between pt-2 pr-2">
      <Link to="/" className='block grow-0 shrink-0'>
        <Logo />
      </Link>

      <YearNavMenu />

      <div className='grow' />

      {import.meta.env.DEV && user != null && <NavLink to="/admin" className="grow-0 shrink-0">
        <Button
          style="transparent"
          small
          icon={Troubleshoot}
        >
          Admin
        </Button>
      </NavLink>}

      <div className='grow' />

      {user == null && <>
        <Button
          style="transparent"
          small
          icon={Login}
          className="whitespace-nowrap"
          onClick={() => showAuthForm('login')}
        >
          Log in
        </Button>
        <Button
          style="transparent"
          small
          icon={PersonAdd}
          className="whitespace-nowrap"
          onClick={() => showAuthForm('signup')}
        >
          Sign up
        </Button>
      </>}

      {user != null && <Button
        style="cautionary"
        small
        icon={Logout}
        className="whitespace-nowrap"
        onClick={() => logOut().then(() => setUser(null))}
      >
        Log out
      </Button>}
    </div>
    <Outlet />
    <Footer />
  </div>
}

export default YearMenuLayout