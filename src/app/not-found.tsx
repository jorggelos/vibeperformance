import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="text-xs tracking-[0.16em] text-primary uppercase">404</p>
        <h1 className="mt-2 text-3xl font-semibold">Página não encontrada</h1>
        <p className="mt-2 text-sm text-muted">Esse endereço não faz parte da Vibe Performance.</p>
        <Button asChild className="mt-6">
          <Link href="/login">Ir para o login</Link>
        </Button>
      </div>
    </div>
  );
}
