"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AuthFormProps {
  type: "login" | "signup";
}

export default function AuthForm({ type }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (type === "signup") {
      try {
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        });

        if (res.ok) {
          // Auto login after signup
          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
          });
          if (result?.error) setError(result.error);
          else router.push("/");
        } else {
          const data = await res.json();
          setError(data.error || "Signup failed");
        }
      } catch (err) {
        setError("Something went wrong");
      }
    } else {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
      }
    }
    setLoading(false);
  };

  return (
    <div className="premium-card" style={{ maxWidth: "400px", width: "100%", margin: "auto" }}>
      <h2 style={{ marginBottom: "1.5rem", textAlign: "center" }}>
        {type === "login" ? "Welcome Back" : "Create Account"}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {type === "signup" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="btn btn-outline"
              style={{ textAlign: "left", cursor: "text" }}
              placeholder="John Doe"
              required={type === "signup"}
            />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="btn btn-outline"
            style={{ textAlign: "left", cursor: "text" }}
            placeholder="name@example.com"
            required
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="btn btn-outline"
            style={{ textAlign: "left", cursor: "text" }}
            placeholder="••••••••"
            required
          />
        </div>
        {error && <p style={{ color: "var(--destructive)", fontSize: "0.875rem" }}>{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: "0.5rem" }}>
          {loading ? "Processing..." : type === "login" ? "Sign In" : "Sign Up"}
        </button>
      </form>
      <p style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.875rem", color: "var(--muted-foreground)" }}>
        {type === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            <Link href="/signup" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Sign Up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Sign In
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
