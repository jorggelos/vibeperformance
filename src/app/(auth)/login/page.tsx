import { LoginScreen } from "@/features/auth/auth-screen";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return <LoginScreen />;
}
