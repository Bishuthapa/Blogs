"use client";

import { useEffect, useState } from "react";

// Asked once per page load and shared by every component. Logging in and out
// both reload the page, which starts over.
let request: Promise<string | null> | undefined;

function fetchUserId(): Promise<string | null> {
  request ??= fetch("/api/auth/me")
    .then((res) => (res.ok ? res.json() : { id: null }))
    .then((body: { id: string | null }) => body.id)
    .catch(() => null);
  return request;
}

/**
 * Id of the logged-in user, null when logged out, undefined while loading.
 * Only for deciding what to show: the server checks every action itself.
 */
export function useUserId(): string | null | undefined {
  const [userId, setUserId] = useState<string | null>();

  useEffect(() => {
    let active = true;
    fetchUserId().then((id) => {
      if (active) setUserId(id);
    });
    return () => {
      active = false;
    };
  }, []);

  return userId;
}
