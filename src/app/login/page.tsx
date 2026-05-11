import AuthForm from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <main style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "1rem" }}>
      <AuthForm type="login" />
    </main>
  );
}
