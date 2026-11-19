"use client";

import { BrandLockup } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/forms/field";
import { Input } from "@/components/ui/input";
import { DEMO_ACCOUNTS } from "@/constants/auth";
import { useApp } from "@/providers/app-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido"),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginScreen() {
  const { login } = useApp();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = form.handleSubmit((values) => {
    const result = login(values.email, values.password);
    if (!result.ok || !result.data) {
      setFormError(result.message ?? "Não foi possível entrar.");
      return;
    }
    setFormError("");
    toast.success(`Bem-vindo, ${result.data.name.split(" ")[0]}`);
    router.push(result.data.role === "coach" ? "/dashboard" : "/athlete");
  });

  return (
    <AuthFrame
      title="Entre para ler o jogo."
      description="Acompanhe atletas, partidas e a evolução do futevôlei em um só lugar."
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Field label="E-mail" htmlFor="email" error={form.formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="voce@arena.com" {...form.register("email")} />
        </Field>
        <Field label="Senha" htmlFor="password" error={form.formState.errors.password?.message}>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Sua senha"
              {...form.register("password")}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-primary hover:underline">
            Esqueci minha senha
          </Link>
        </div>
        {formError ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          Entrar
        </Button>
      </form>
      <div className="mt-6 rounded-2xl border border-border bg-background/60 p-4">
        <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">Acesso demonstrativo</p>
        <div className="mt-3 grid gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.user.id}
              type="button"
              className="rounded-xl border border-border px-3 py-2 text-left transition hover:border-primary/50"
              onClick={() => {
                form.setValue("email", account.email, { shouldValidate: true });
                form.setValue("password", account.password, { shouldValidate: true });
                setFormError("");
              }}
            >
              <span className="block text-sm">{account.user.role === "coach" ? "Treinador" : "Atleta"} · {account.user.name}</span>
              <span className="block text-xs text-muted">{account.email}</span>
            </button>
          ))}
        </div>
      </div>
    </AuthFrame>
  );
}

const recoverySchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido"),
});

export function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);
  const form = useForm<z.infer<typeof recoverySchema>>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { email: "" },
  });

  const submit = form.handleSubmit(() => {
    setSent(true);
  });

  return (
    <AuthFrame
      title="Recupere o acesso."
      description="Informe o e-mail da conta. Nesta versão, nenhum e-mail é enviado."
    >
      {sent ? (
        <div className="space-y-4" role="status">
          <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-3 text-sm text-success">
            Se este e-mail estiver cadastrado, enviaremos as instruções quando a autenticação real estiver conectada.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">Voltar ao login</Link>
          </Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={submit} noValidate>
          <Field label="E-mail" htmlFor="recovery-email" error={form.formState.errors.email?.message}>
            <Input id="recovery-email" type="email" autoComplete="email" {...form.register("email")} />
          </Field>
          <Button type="submit" className="w-full">
            Enviar instruções
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/login">Voltar ao login</Link>
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}

function AuthFrame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-background px-12 py-10 lg:flex lg:flex-col lg:justify-between">
        <BrandLockup large className="self-center" />
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Futevôlei</p>
          <h1 className="mt-3 max-w-md text-5xl leading-tight font-semibold tracking-tight">{title}</h1>
          <p className="mt-4 max-w-sm text-muted">{description}</p>
        </div>
        <p className="text-sm text-muted">Arena Vibe Santos · ambiente demonstrativo</p>
      </section>
      <section className="flex items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <BrandLockup large />
            <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted">{description}</p>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-5 md:p-6">{children}</div>
        </div>
      </section>
    </div>
  );
}
