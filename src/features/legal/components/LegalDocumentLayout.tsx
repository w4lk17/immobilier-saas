import Link from 'next/link';
import type { ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, FileText } from 'lucide-react';

import { legalConfig, LEGAL_DOCUMENTS_LAST_UPDATED, LEGAL_DOCUMENTS_VERSION, isLegalProfileComplete } from '../lib/legal-config';

export function LegalDocumentLayout({
  eyebrow = 'Informations légales',
  title,
  introduction,
  children,
}: {
  eyebrow?: string;
  title: string;
  introduction: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-secondary/30 py-14 sm:py-16">
        <div className="container mx-auto px-4 md:px-6">
          <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Retour à l’accueil
          </Link>
          <div className="flex items-start gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex"><FileText className="h-6 w-6" /></span>
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-4 leading-7 text-muted-foreground">{introduction}</p>
              <p className="mt-4 text-xs text-muted-foreground">Version {LEGAL_DOCUMENTS_VERSION} · Dernière mise à jour : {LEGAL_DOCUMENTS_LAST_UPDATED}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 py-10 md:px-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:py-14">
        <article className="min-w-0 max-w-4xl space-y-8 text-sm leading-7 text-muted-foreground [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ol>li]:list-decimal [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-foreground">
          {!isLegalProfileComplete && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 text-sm text-foreground" role="note">
              <div className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /> Document de travail — informations à compléter</div>
              <p className="mb-0 mt-2 text-muted-foreground">L’identité juridique de l’éditeur, ses coordonnées officielles, l’hébergeur et certaines durées de conservation doivent être confirmés avant publication. Ces pages constituent une base de rédaction et doivent être relues par un conseil juridique au Togo.</p>
            </div>
          )}
          {children}
        </article>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold text-foreground">Éditeur du service</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div><dt className="text-muted-foreground">Nom / raison sociale</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.operatorName || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Forme juridique</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.legalForm || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Immatriculation</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.registrationNumber || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Identifiant fiscal</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.taxNumber || 'À renseigner si applicable'}</dd></div>
            <div><dt className="text-muted-foreground">Siège / adresse</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.address || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Téléphone</dt><dd className="mt-1 font-medium text-foreground">{legalConfig.telephone || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Contact support</dt><dd className="mt-1 break-words font-medium text-foreground">{legalConfig.supportEmail || 'À renseigner'}</dd></div>
            <div><dt className="text-muted-foreground">Contact confidentialité</dt><dd className="mt-1 break-words font-medium text-foreground">{legalConfig.privacyEmail || 'À renseigner'}</dd></div>
          </dl>
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-semibold text-foreground">Autres documents</p>
            <div className="mt-3 space-y-2 text-xs">
              <Link href="/politique-de-confidentialite" className="block text-muted-foreground hover:text-primary">Politique de confidentialité</Link>
              <Link href="/conditions-utilisation" className="block text-muted-foreground hover:text-primary">Conditions d’utilisation</Link>
              <Link href="/politique-cookies" className="block text-muted-foreground hover:text-primary">Politique de cookies</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
