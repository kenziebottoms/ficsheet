import { useEffect, useState, useTransition, type PropsWithChildren } from "react";

import { whoAmI } from "@/api";

import { type User, type WithId } from "@/types";
import type { AuthFormVariant } from "@/forms/types";

import { AuthContext } from "./AuthContext";
import WelcomeModal from "./WelcomeModal";

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<WithId<User> | null>(null)
  const [userIsLoading, startTransition] = useTransition()

  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [showWelcomeModal, setShowWelcomeModal] = useState(true)
  const [activeFormType, setActiveFormType] = useState<AuthFormVariant | null>(null);

  const showAuthForm = (formType: AuthFormVariant | null) => {
    setShowWelcomeModal(true)
    setActiveFormType(formType)
  }

  useEffect(() => {
    startTransition(async () => whoAmI().then((response) => {
      setUser(response.user)
      setAvailableYears(response.availableYears)
    }))
  }, [])

  return (
    <AuthContext.Provider value={{
      availableYears,
      setAvailableYears,
      showAuthForm,
      user,
      setUser,
    }}>
      {(user == null && !userIsLoading) && <WelcomeModal
        open={showWelcomeModal}
        setOpen={setShowWelcomeModal}
        activeFormType={activeFormType}
      />}
      <div className={(user == null && !userIsLoading && showWelcomeModal) ? "blur-md" : ""}>
        {children}
      </div>
    </AuthContext.Provider>
  );
}
