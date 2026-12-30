"use client";

import axios from "axios";
import Link from "next/link";
import toast from "react-hot-toast";
import { useUserId } from "@/lib/use-user";
import ThemeToggle from "./ThemeToggle";

export default function NavBar() {
  const userId = useUserId();

  const logout = async () => {
    try {
      await axios.post("/api/auth/logout");
      // Full page load, so no page keeps showing logged-in content.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/blog");
    } catch {
      toast.error("Could not log out. Try again.");
    }
  };

  const item = "whitespace-nowrap text-muted hover:text-foreground";
  // Holds the space until login state is known, so the header does not jump.
  const guestItem = userId === undefined ? `${item} invisible` : item;

  return (
    <nav aria-label="Main" className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
      <Link href="/blog" className="text-lg font-bold tracking-tight hover:text-accent">
        Blogs
      </Link>
      <div className="flex items-center gap-4 text-sm font-medium sm:gap-6">
        <Link href="/blog/create-blog" className={item}>
          Write
        </Link>
        {userId ? (
          <>
            <Link href={`/blog/profile/${userId}`} className={item}>
              My posts
            </Link>
            <button type="button" onClick={logout} className={item}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className={guestItem}>
              Log in
            </Link>
            <Link href="/signup" className={guestItem}>
              Sign up
            </Link>
          </>
        )}
        <ThemeToggle />
      </div>
    </nav>
  );
}
