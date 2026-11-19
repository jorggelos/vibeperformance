"use client";

import { Field } from "@/components/forms/field";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { useApp } from "@/providers/app-provider";
import type { Athlete, AthleteInput } from "@/types/domain";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z
  .object({
    name: z.string().trim().min(3, "Informe o nome completo"),
    email: z.string().trim().email("Informe um e-mail válido"),
    phone: z.string().trim(),
    birthDate: z.string(),
    city: z.string().trim(),
    playStyle: z.enum(["ataque", "defesa", "universal"]),
    dominantSide: z.enum(["direito", "esquerdo"]),
    heightCm: z.string(),
    status: z.enum(["active", "inactive"]),
  })
  .superRefine((value, context) => {
    if (value.phone && value.phone.replace(/\D/g, "").length < 10) {
      context.addIssue({ code: "custom", path: ["phone"], message: "Informe um telefone com DDD" });
    }
    if (value.birthDate) {
      const date = new Date(`${value.birthDate}T00:00:00`);
      if (Number.isNaN(date.getTime()) || date > new Date()) {
        context.addIssue({ code: "custom", path: ["birthDate"], message: "Informe uma data válida" });
      }
    }
    if (value.heightCm) {
      const height = Number(value.heightCm);
      if (!Number.isInteger(height) || height < 140 || height > 220) {
        context.addIssue({ code: "custom", path: ["heightCm"], message: "A altura deve ficar entre 140 e 220 cm" });
      }
    }
  });

type FormValues = z.infer<typeof schema>;

function toInput(values: FormValues): AthleteInput {
  return {
    name: values.name,
    email: values.email,
    phone: values.phone || undefined,
    birthDate: values.birthDate || undefined,
    city: values.city || undefined,
    playStyle: values.playStyle,
    dominantSide: values.dominantSide,
    heightCm: values.heightCm ? Number(values.heightCm) : undefined,
    status: values.status,
  };
}

export function AthleteForm({ athlete }: { athlete?: Athlete }) {
  const { createAthlete, updateAthlete } = useApp();
  const router = useRouter();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: athlete?.name ?? "",
      email: athlete?.email ?? "",
      phone: athlete?.phone ?? "",
      birthDate: athlete?.birthDate ?? "",
      city: athlete?.city ?? "Santos",
      playStyle: athlete?.playStyle ?? "universal",
      dominantSide: athlete?.dominantSide ?? "direito",
      heightCm: athlete?.heightCm ? String(athlete.heightCm) : "",
      status: athlete?.status ?? "active",
    },
  });

  const submit = form.handleSubmit((values) => {
    const result = athlete ? updateAthlete(athlete.id, toInput(values)) : createAthlete(toInput(values));
    if (!result.ok || !result.data) {
      form.setError("email", { message: result.message ?? "Não foi possível salvar." });
      return;
    }
    toast.success(athlete ? "Atleta atualizado" : "Atleta cadastrado");
    router.push(`/athletes/${result.data.id}`);
  });

  return (
    <div>
      <PageHeader
        eyebrow="Elenco"
        title={athlete ? "Editar atleta" : "Novo atleta"}
        description="O cadastro fica salvo neste navegador até a API assumir os dados."
      />
      <form className="grid gap-4 rounded-2xl border border-border bg-surface p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3" onSubmit={submit} noValidate>
        <Field label="Nome" htmlFor="name" error={form.formState.errors.name?.message}>
          <Input id="name" {...form.register("name")} />
        </Field>
        <Field label="E-mail" htmlFor="email" error={form.formState.errors.email?.message}>
          <Input id="email" type="email" {...form.register("email")} />
        </Field>
        <Field label="Telefone" htmlFor="phone" error={form.formState.errors.phone?.message} hint="Opcional">
          <Input id="phone" placeholder="(13) 90000-0000" {...form.register("phone")} />
        </Field>
        <Field label="Nascimento" htmlFor="birthDate" error={form.formState.errors.birthDate?.message} hint="Opcional">
          <Input id="birthDate" type="date" {...form.register("birthDate")} />
        </Field>
        <Field label="Cidade" htmlFor="city" error={form.formState.errors.city?.message}>
          <Input id="city" {...form.register("city")} />
        </Field>
        <Field label="Altura (cm)" htmlFor="heightCm" error={form.formState.errors.heightCm?.message} hint="Opcional">
          <Input id="heightCm" inputMode="numeric" {...form.register("heightCm")} />
        </Field>
        <Field label="Estilo" htmlFor="playStyle">
          <NativeSelect id="playStyle" {...form.register("playStyle")}>
            <option value="ataque">Ataque</option>
            <option value="defesa">Defesa</option>
            <option value="universal">Universal</option>
          </NativeSelect>
        </Field>
        <Field label="Lado dominante" htmlFor="dominantSide">
          <NativeSelect id="dominantSide" {...form.register("dominantSide")}>
            <option value="direito">Direito</option>
            <option value="esquerdo">Esquerdo</option>
          </NativeSelect>
        </Field>
        <Field label="Status" htmlFor="status">
          <NativeSelect id="status" {...form.register("status")}>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </NativeSelect>
        </Field>
        <div className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-3">
          <Button type="submit">Salvar atleta</Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
}
