import { DEMO_ACCOUNTS } from "@/constants/auth";
import type { SessionUser } from "@/types/domain";

export function authenticate(email: string, password: string): SessionUser | null {
  const account = DEMO_ACCOUNTS.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
  );
  return account?.user ?? null;
}

export function sessionFromId(id: string): SessionUser | null {
  return DEMO_ACCOUNTS.find((item) => item.user.id === id)?.user ?? null;
}

export function sessionFromRole(role: "coach" | "athlete"): SessionUser | null {
  return DEMO_ACCOUNTS.find((item) => item.user.role === role)?.user ?? null;
}
