"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    router.push("/login");
    router.refresh();
  }

  return (
    <a href="#" data-testid="logout-button" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
      Log out
    </a>
  );
}
