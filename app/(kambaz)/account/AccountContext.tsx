"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import usersJson from "../database/users.json";
import * as client from "./client";

export type User = (typeof usersJson)[number];

export const emptyUser: User = {
  _id: "",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
  loginId: "",
  section: "",
  lastActivity: "",
  totalActivity: "",
};

type AccountContextValue = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const mustSignIn = !loading && !currentUser && !pathname.startsWith("/account");
  const onAuthPage = pathname === "/account/signin" || pathname === "/account/signup";

  useEffect(() => {
    void client.profile().then((user) => {
      setCurrentUser(user);
      setLoading(false);
      if (user && onAuthPage) router.replace("/dashboard");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on load
  }, []);

  useEffect(() => {
    if (mustSignIn) router.replace("/account/signin");
  }, [mustSignIn, router]);

  return (
    <AccountContext.Provider value={{ currentUser, setCurrentUser }}>
      {loading || mustSignIn || (currentUser && onAuthPage) ? null : children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const value = useContext(AccountContext);
  if (!value) {
    throw new Error("useAccountContext must be used inside AccountProvider");
  }
  return value;
}