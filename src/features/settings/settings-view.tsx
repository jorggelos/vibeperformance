"use client";

import { Field } from "@/components/forms/field";
import { PageHeader } from "@/components/layout/page-header";
import { SurfaceCard } from "@/components/data-display/stat-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/providers/app-provider";
import type { Camera, Court } from "@/types/domain";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function SettingsView() {
  const { data, updateCoach, updatePreferences, addCourt, updateCourt, removeCourt, resetDemo, logout } = useApp();
  const router = useRouter();
  const [coach, setCoach] = useState(data.coach);
  const [courtDraft, setCourtDraft] = useState({ name: "", location: "", indoor: false });
  const [camera, setCamera] = useState<Camera | null>(null);
  const [editing, setEditing] = useState<Court | null>(null);

  return (
    <div>
      <PageHeader eyebrow="Conta" title="Configurações" description="Preferências locais do treinador. Câmeras e autenticação real entram com a API." />
      <div className="grid gap-4 xl:grid-cols-2">
        <SurfaceCard>
          <h2 className="mb-4 font-semibold">Dados do treinador</h2>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              updateCoach({ name: coach.name, phone: coach.phone, arena: coach.arena, roleTitle: coach.roleTitle });
              toast.success("Dados atualizados");
            }}
          >
            <Field label="Nome" htmlFor="coach-name"><Input id="coach-name" value={coach.name} onChange={(event) => setCoach({ ...coach, name: event.target.value })} /></Field>
            <Field label="Telefone" htmlFor="coach-phone"><Input id="coach-phone" value={coach.phone} onChange={(event) => setCoach({ ...coach, phone: event.target.value })} /></Field>
            <Field label="Arena" htmlFor="coach-arena"><Input id="coach-arena" value={coach.arena} onChange={(event) => setCoach({ ...coach, arena: event.target.value })} /></Field>
            <Field label="Função" htmlFor="coach-role"><Input id="coach-role" value={coach.roleTitle} onChange={(event) => setCoach({ ...coach, roleTitle: event.target.value })} /></Field>
            <Button type="submit" className="sm:col-span-2 sm:w-fit">Salvar perfil</Button>
          </form>
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="mb-4 font-semibold">Preferências</h2>
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium">Tema</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-border p-1" role="group" aria-label="Tema">
              <button
                type="button"
                aria-pressed={data.preferences.theme !== "light"}
                onClick={() => updatePreferences({ theme: "dark" })}
                className={`h-10 rounded-lg text-sm ${data.preferences.theme === "light" ? "text-muted" : "bg-primary/15 text-foreground"}`}
              >
                Escuro
              </button>
              <button
                type="button"
                aria-pressed={data.preferences.theme === "light"}
                onClick={() => updatePreferences({ theme: "light" })}
                className={`h-10 rounded-lg text-sm ${data.preferences.theme === "light" ? "bg-primary/15 text-foreground" : "text-muted"}`}
              >
                Claro
              </button>
            </div>
          </div>
          <Field label="Densidade" htmlFor="density">
            <NativeSelect
              id="density"
              value={data.preferences.density}
              onChange={(event) => {
                updatePreferences({ density: event.target.value as "comfortable" | "compact" });
                toast.success("Densidade atualizada");
              }}
            >
              <option value="comfortable">Confortável</option>
              <option value="compact">Compacta</option>
            </NativeSelect>
          </Field>
          <Field label="Quadra padrão" htmlFor="default-court">
            <NativeSelect id="default-court" value={data.preferences.defaultCourtId} onChange={(event) => updatePreferences({ defaultCourtId: event.target.value })}>
              {data.courts.map((court) => <option key={court.id} value={court.id}>{court.name}</option>)}
            </NativeSelect>
          </Field>
          <p className="mt-4 text-sm text-muted">Idioma fixo em português do Brasil nesta versão.</p>
          <div className="mt-4 space-y-3">
            <Toggle label="Análises prontas" checked={data.preferences.notifyAnalysis} onChange={(notifyAnalysis) => updatePreferences({ notifyAnalysis })} />
            <Toggle label="Partidas da agenda" checked={data.preferences.notifyMatches} onChange={(notifyMatches) => updatePreferences({ notifyMatches })} />
            <Toggle label="Relatórios" checked={data.preferences.notifyReports} onChange={(notifyReports) => updatePreferences({ notifyReports })} />
            <Toggle label="Resumo semanal" checked={data.preferences.weeklyDigest} onChange={(weeklyDigest) => updatePreferences({ weeklyDigest })} />
          </div>
          <p className="mt-3 text-xs text-muted">As notificações ficam salvas localmente. O envio real depende da integração futura.</p>
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="mb-4 font-semibold">Quadras</h2>
          <ul className="space-y-2">
            {data.courts.map((court) => (
              <li key={court.id} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
                <span>
                  <span className="block text-sm">{court.name}</span>
                  <span className="block text-xs text-muted">{court.location} · {court.indoor ? "coberta" : "aberta"}</span>
                </span>
                <span className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(court)}>Editar</Button>
                  <Button size="sm" variant="ghost" onClick={() => {
                    const result = removeCourt(court.id);
                    toast(result.ok ? "Quadra removida" : result.message);
                  }}>Remover</Button>
                </span>
              </li>
            ))}
          </ul>
          <form
            className="mt-4 grid gap-2 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (courtDraft.name.trim().length < 3 || courtDraft.location.trim().length < 3) {
                toast.error("Informe nome e local da quadra.");
                return;
              }
              addCourt(courtDraft);
              setCourtDraft({ name: "", location: "", indoor: false });
              toast.success("Quadra adicionada");
            }}
          >
            <Input value={courtDraft.name} onChange={(event) => setCourtDraft({ ...courtDraft, name: event.target.value })} placeholder="Nome da quadra" aria-label="Nome da quadra" />
            <Input value={courtDraft.location} onChange={(event) => setCourtDraft({ ...courtDraft, location: event.target.value })} placeholder="Local" aria-label="Local da quadra" />
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><Switch checked={courtDraft.indoor} onCheckedChange={(indoor) => setCourtDraft({ ...courtDraft, indoor })} /> Coberta</label>
            <Button type="submit" variant="secondary" className="sm:col-span-2 sm:w-fit">Adicionar quadra</Button>
          </form>
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="mb-1 font-semibold">Câmeras</h2>
          <p className="mb-4 text-sm text-muted">Lista demonstrativa. Nenhuma câmera da Vibe Play é conectada aqui.</p>
          <ul className="space-y-2">
            {data.cameras.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
                <span>
                  <span className="block text-sm">{item.name}</span>
                  <span className="block text-xs text-muted">{data.courts.find((court) => court.id === item.courtId)?.name} · {item.status}</span>
                </span>
                <Button size="sm" variant="outline" onClick={() => setCamera(item)}>Ver integração</Button>
              </li>
            ))}
          </ul>
        </SurfaceCard>
        <SurfaceCard className="xl:col-span-2">
          <h2 className="font-semibold">Conta</h2>
          <p className="mt-1 text-sm text-muted">{data.coach.email}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { resetDemo(); toast.success("Dados demonstrativos restaurados"); }}>Restaurar demonstração</Button>
            <Button variant="danger" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
          </div>
        </SurfaceCard>
      </div>
      <Dialog open={Boolean(camera)} onOpenChange={(open) => !open && setCamera(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{camera?.name}</DialogTitle>
            <DialogDescription>
              A conexão com a câmera {camera?.id} será feita pela API. Este painel apenas mostra o estado demonstrativo: {camera?.status}. Nenhum stream foi aberto.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setCamera(null)}>Entendi</Button>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar quadra</DialogTitle>
          </DialogHeader>
          {editing ? (
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                updateCourt(editing.id, editing);
                setEditing(null);
                toast.success("Quadra atualizada");
              }}
            >
              <Input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} aria-label="Nome" />
              <Input value={editing.location} onChange={(event) => setEditing({ ...editing, location: event.target.value })} aria-label="Local" />
              <label className="flex items-center gap-2 text-sm"><Switch checked={editing.indoor} onCheckedChange={(indoor) => setEditing({ ...editing, indoor })} /> Coberta</label>
              <Button type="submit">Salvar</Button>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
