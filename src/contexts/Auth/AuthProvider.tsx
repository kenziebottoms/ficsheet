import { useEffect, useState, type PropsWithChildren } from "react";

import { whoAmI } from "@/api";

import { type User, type WithId } from "@/types";
import type { AuthFormVariant } from "@/forms/types";

import { AuthContext } from "./AuthContext";
import WelcomeModal from "./WelcomeModal";

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<WithId<User> | null>(null)
  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [showWelcomeModal, setShowWelcomeModal] = useState(true)
  const [activeFormType, setActiveFormType] = useState<'signup' | 'login' | null>(null);

  const showAuthForm = (formType: AuthFormVariant | null) => {
    setShowWelcomeModal(true)
    setActiveFormType(formType)
  }

  useEffect(() => {
    whoAmI().then((response) => {
      setUser(response.user)
      setAvailableYears(response.availableYears)
    })
  }, [])

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      setShowWelcomeModal,
      availableYears,
      setAvailableYears,
      showAuthForm,
    }}>
      {user == null && <WelcomeModal
        open={showWelcomeModal}
        setOpen={setShowWelcomeModal}
        activeFormType={activeFormType}
      />}
      <div className={(user == null && showWelcomeModal) ? "blur-md" : ""}>
        {children}
      </div>
    </AuthContext.Provider>
  );
}
