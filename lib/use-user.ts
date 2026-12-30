"use client";

import { useEffect, useState } from "react";

type CurrentUser = { id: string | null; isAdmin: boolean };

const LOGGED_OUT: CurrentUser = { id: null, isAdmin: false };

// Asked once per page load and shared by every component. Logging in and out
// both reload the page, which starts over.
let request: Promise<CurrentUser> | undefined;

function fetchUser(): Promise<CurrentUser> {
  request ??= fetch("/api/auth/me")
    .then((res) => (res.ok ? res.json() : LOGGED_OUT))
    .catch(() => LOGGED_OUT);
  return request;
}

/**
 * The current user (id is null when logged out), undefined while loading.
 * Only for deciding what to show: the server checks every action itself.
 */
export function useUser(): CurrentUser | undefined {
  const [user, setUser] = useState<CurrentUser>();

  useEffect(() => {
    let active = true;
    fetchUser().then((result) => {
      if (active) setUser(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return user;
}

/** Id of the logged-in user, null when logged out, undefined while loading. */
export function useUserId(): string | null | undefined {
  return useUser()?.id;
}
