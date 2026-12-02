"use client";

import type { ReactNode } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PageHeader({ eyebrow = "HOFETI CONTROL CENTER", title, description, action }: {
  eyebrow?: string; title: string; description: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b px-5 py-6 sm:px-7 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-primary">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function MetricCard({ label, value, detail, icon: Icon }: {
  label: string; value: string | number; detail?: string; icon: React.ElementType;
}) {
  return (
    <Card className="min-w-0 shadow-none">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 break-words text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
            {detail ? <p className="mt-1 text-xs text-muted-foreground">{detail}</p> : null}
          </div>
          <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon className="size-5" /></span>
        </div>
      </CardContent>
    </Card>
  );
}

export function LoadingPanel({ label = "Chargement des données…" }: { label?: string }) {
  return <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />{label}</div>;
}

export function ErrorPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center">
      <AlertCircle className="size-8 text-destructive" />
      <div><p className="font-medium">Impossible de charger les données</p><p className="mt-1 text-sm text-muted-foreground">Vérifie ta connexion puis réessaie.</p></div>
      <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw className="mr-2 size-4" />Réessayer</Button>
    </div>
  );
}

export function EmptyPanel({ title = "Aucun résultat", description = "Aucune donnée ne correspond à cette recherche." }: { title?: string; description?: string }) {
  return <div className="rounded-xl border border-dashed px-4 py-12 text-center"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>;
}

export function Pagination({ page, totalPages, total, onPageChange }: {
  page: number; totalPages: number; total: number; onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">{total} résultat(s) · Page {page} sur {Math.max(1, totalPages)}</p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="mr-1 size-4" />Précédent</Button>
        <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Suivant<ChevronRight className="ml-1 size-4" /></Button>
      </div>
    </div>
  );
}

const statusLabels: Record<string, string> = {
  ACTIVE: "Actif", TRIAL: "Essai", INACTIVE: "Inactif", PAST_DUE: "En retard", PAUSED: "En pause",
  CANCELED: "Résilié", EXPIRED: "Expiré", PENDING: "En attente", PAID: "Payée",
  PARTIAL: "Partielle", OVERDUE: "En retard", CANCELLED: "Annulée", FAILED: "Échoué",
};
export function StatusPill({ status }: { status?: string | null }) {
  const value = status ?? "INCONNU";
  const variant = value === "ACTIVE" || value === "PAID" ? "default" : "secondary";
  const color = value === "ACTIVE" || value === "PAID" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
    : value === "TRIAL" || value === "PENDING" || value === "PARTIAL" ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
      : value === "PAST_DUE" || value === "OVERDUE" || value === "EXPIRED" || value === "FAILED" ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";
  return <Badge variant={variant} className={color}>{statusLabels[value] ?? value}</Badge>;
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function formatMoney(value: number | string, currency = "XOF") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const formatted = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount);
  return currency === "XOF" || currency === "CFA" || currency === "FCFA" ? `${formatted} F CFA` : `${formatted} ${currency}`;
}

export function fullName(person?: { firstName?: string; lastName?: string } | null) {
  if (!person) return "Responsable non renseigné";
  return [person.firstName, person.lastName].filter(Boolean).join(" ") || "Responsable non renseigné";
}
