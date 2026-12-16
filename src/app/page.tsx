"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 text-foreground">
      <Link href="/dashboard" className="text-sm text-primary">
        Abrir o painel
      </Link>
    </main>
  );
}
