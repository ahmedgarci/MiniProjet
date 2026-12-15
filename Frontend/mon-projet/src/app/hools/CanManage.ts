// useCanManage.ts (same folder as http.ts)
"use client";
import { useEffect, useState } from "react";
import { tokenStore } from "../services/helper/tokenStorage";

export function useCanManage() {
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    try {
      const payload = tokenStore.get()!.split(".")[1];
      const { role } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
      setCanManage(role === "DEVOPS" || role === "ADMIN");
    } catch {
      setCanManage(false); // no token or invalid token: read only
    }
  }, []);

  return canManage;
}