"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut, User, CheckSquare } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="glass" style={{ sticky: "top", top: 0, zIndex: 100, borderBottom: "1px solid var(--border)", padding: "0 1.5rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <CheckSquare size={24} color="var(--primary)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.025em" }}>TaskMaster</h1>
      </div>
      
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {session?.user && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{session.user.name || session.user.email}</span>
            </div>
            <button 
              onClick={() => signOut()}
              className="btn btn-outline"
              style={{ padding: "0.5rem" }}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
