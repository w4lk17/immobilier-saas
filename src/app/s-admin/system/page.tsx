"use client";
import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/features/s-admin/components/s-admin-primitives";

export default function ComingSoonPage() {
  return <div className="min-w-0">
    <PageHeader title="Section en préparation" description="Cette section sera activée après la mise en place de ses services backend dédiés." />
    <div className="p-4 sm:p-6"><Card className="shadow-none"><CardContent className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
      <span className="rounded-2xl bg-muted p-4"><Construction className="size-8 text-muted-foreground" /></span>
      <h2 className="mt-4 text-lg font-semibold">Fonctionnalité en cours de conception</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">Aucune donnée ni action fictive n’est affichée. Cette rubrique sera livrée avec ses API, ses règles d’accès et ses tests.</p>
    </CardContent></Card></div>
  </div>;
}
