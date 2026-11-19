import { ForgotPasswordScreen } from "@/features/auth/auth-screen";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
