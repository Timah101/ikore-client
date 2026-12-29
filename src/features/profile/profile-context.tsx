"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api-client";
import type { ClientProfile } from "@/types/api";

type ProfileState = { profile: ClientProfile | null; error: string | null; reload: () => void };
const ProfileContext = createContext<ProfileState | null>(null);

export function ClientProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    await Promise.resolve();
    setError(null);
    try {
      setProfile(await apiRequest<ClientProfile>("client/profile"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Your business profile could not be loaded.");
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  return <ProfileContext value={{ profile, error, reload: () => void load() }}>{children}</ProfileContext>;
}

export function useClientProfile(): ProfileState {
  const state = useContext(ProfileContext);
  if (!state) throw new Error("useClientProfile must be used inside ClientProfileProvider.");
  return state;
}
