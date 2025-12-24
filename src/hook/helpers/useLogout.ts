"use client";

import { useMutation } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import request from "@/services/request";

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      try {
        // 1️⃣ Backend logout
        await request.post("/auth/logout");

        // 2️⃣ NextAuth logout (removes cookies / session)
        await signOut({
          redirect: true,
          callbackUrl: "/login",
        });
      } catch (error) {
        console.error("❌ Logout error:", error);
        throw error;
      }
    },
    onError: () => {},
  });
}
