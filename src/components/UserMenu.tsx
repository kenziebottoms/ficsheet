import { use, useState } from "react"
import { NavLink } from "react-router"
import { AccountCircle, Logout, Troubleshoot, Visibility } from "@mui/icons-material"

import { logOut } from "@/api"
import Button from "@/components/Button"
import { AuthContext } from "@/contexts/Auth/AuthContext"

const UserMenu = () => {
  const { user, showAuthForm } = use(AuthContext)
  const [showMenu, setShowMenu] = useState(false)

  if (user == null) {
    return <Button
      style="cautionary_outline"
      icon={Visibility}
      onClick={() => showAuthForm(null)}
      iconFirst
      small
    >
      Guest Mode
    </Button>
  }

  return <div>
    <Button
      icon={AccountCircle}
      iconFirst
      className="whitespace-nowrap min-w-36"
      style={showMenu ? "active_outline" : "outline"}
      onClick={() => setShowMenu(!showMenu)}
      small
    >
      {user.username}
    </Button>

    <div className={`flex flex-col gap-2 p-2 border border-fuchsia-300 bg-zinc-900 rounded-b-lg shadow-lg/60 absolute top-[1.89rem] right-4 w-32 max-h-80 overflow-y-auto transition-all duration-100 ${showMenu ? 'opacity-100 translate-y-4 z-10' : 'opacity-0 translate-y-0 -z-10'}`}>
      {import.meta.env.DEV && user != null && <NavLink to="/admin" className="block grow-0 shrink-0">
        <Button
          style="outline"
          small
          icon={Troubleshoot}
          className="w-full"
        >
          Admin
        </Button>
      </NavLink>}

      <Button
        style="cautionary_outline"
        small
        icon={Logout}
        className="whitespace-nowrap"
        onClick={() => logOut().then(() => location.reload())}
      >
        Log out
      </Button>
    </div>
  </div>
}

export default UserMenu