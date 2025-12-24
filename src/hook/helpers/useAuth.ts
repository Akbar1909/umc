"use client";

import { useSession } from "next-auth/react";

const useAuth = () => {
  const { data: session, status } = useSession();

  return {
    user: session?.user || null,
    accessToken: session?.accessToken || null,
    refreshToken: session?.refreshToken || null,

    isAuthenticated: status === "authenticated",
    isLoading: status === "loading",
    isUnauthenticated: status === "unauthenticated",
  };
};

export default useAuth;
