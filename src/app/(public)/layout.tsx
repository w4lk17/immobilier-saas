'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Mail, Menu, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ModeSwitcher } from '@/components/shared/ModeSwitcher';
import { UserDropdown } from '@/components/shared/UserDropdown';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getRoleRedirectPath } from '@/lib/authUtils';

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

const publicNavItems = [
	{ label: 'Fonctionnalités', href: '/#fonctionnalites' },
	{ label: 'Comment ça marche', href: '/#comment-ca-marche' },
	{ label: 'Tarifs', href: '/#tarifs' },
	{ label: 'FAQ', href: '/#faq' },
];

function LandingHeader() {
	const [isScrolled, setIsScrolled] = useState(false);
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const { user, isAuthenticated } = useAuth();
	const dashboardPath = isAuthenticated ? getRoleRedirectPath(user) : '/login';

	useEffect(() => {
		const handleScroll = () => setIsScrolled(window.scrollY > 12);
		handleScroll();
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const closeMobileMenu = () => setIsMobileMenuOpen(false);

	return (
		<header className={`sticky top-0 z-50 border-b transition-colors ${isScrolled ? 'border-border bg-background/95 shadow-sm backdrop-blur-xl' : 'border-transparent bg-background/90 backdrop-blur-md'}`}>
			<div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
				<Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Hofeti — accueil">
					<span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Building2 className="h-5 w-5" /></span>
					<span className="leading-tight">
						<span className="block text-lg font-bold tracking-tight">Hofeti</span>
						<span className="block text-[10px] text-muted-foreground">Gestion locative</span>
					</span>
				</Link>

				<nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
					{publicNavItems.map((item) => (
						<Link key={item.href} href={item.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
							{item.label}
						</Link>
					))}
				</nav>

				<div className="hidden items-center gap-3 sm:flex">
					<ModeSwitcher />
					{isAuthenticated ? (
						<>
							<Button asChild size="sm"><Link href={dashboardPath}>Mon espace <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
							<UserDropdown />
						</>
					) : (
						<>
							<Button variant="ghost" size="sm" asChild><Link href="/login">Connexion</Link></Button>
							<Button size="sm" asChild><Link href="/register">Essayer Hofeti <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
						</>
					)}
				</div>

				<div className="flex items-center gap-2 sm:hidden">
					<ModeSwitcher />
					<button
						type="button"
						aria-label={isMobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
						aria-expanded={isMobileMenuOpen}
						onClick={() => setIsMobileMenuOpen((open) => !open)}
						className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground"
					>
						{isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
					</button>
				</div>
			</div>

			{isMobileMenuOpen && (
				<div className="border-t border-border bg-background px-4 pb-5 pt-3 shadow-lg sm:hidden">
					<nav className="flex flex-col" aria-label="Navigation mobile">
						{publicNavItems.map((item) => (
							<Link key={item.href} href={item.href} onClick={closeMobileMenu} className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary">
								{item.label}
							</Link>
						))}
					</nav>
					<div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
						{isAuthenticated ? (
							<Button asChild className="col-span-2"><Link href={dashboardPath} onClick={closeMobileMenu}>Mon espace</Link></Button>
						) : (
							<>
								<Button variant="outline" asChild><Link href="/login" onClick={closeMobileMenu}>Connexion</Link></Button>
								<Button asChild><Link href="/register" onClick={closeMobileMenu}>Commencer</Link></Button>
							</>
						)}
					</div>
				</div>
			)}
		</header>
	);
}

function LandingFooter() {
	return (
		<footer className="border-t border-border bg-secondary/30">
			<div className="container mx-auto px-4 py-12 md:px-6">
				<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
					<div className="max-w-sm">
						<Link href="/" className="inline-flex items-center gap-3">
							<span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Building2 className="h-5 w-5" /></span>
							<span className="text-lg font-bold">Hofeti</span>
						</Link>
						<p className="mt-4 text-sm leading-6 text-muted-foreground">
							Les outils essentiels pour organiser les biens, les contrats, les locataires, les factures et le suivi des paiements locatifs.
						</p>
					</div>

					<div>
						<h2 className="text-sm font-semibold">Découvrir</h2>
						<ul className="mt-4 space-y-3 text-sm text-muted-foreground">
							<li><Link href="/#fonctionnalites" className="hover:text-foreground">Fonctionnalités</Link></li>
							<li><Link href="/#comment-ca-marche" className="hover:text-foreground">Comment ça marche</Link></li>
							<li><Link href="/#tarifs" className="hover:text-foreground">Tarifs</Link></li>
							<li><Link href="/#faq" className="hover:text-foreground">Questions fréquentes</Link></li>
						</ul>
					</div>

					<div>
						<h2 className="text-sm font-semibold">Informations</h2>
						<ul className="mt-4 space-y-3 text-sm text-muted-foreground">
							<li><Link href="/#a-propos" className="hover:text-foreground">À propos de Hofeti</Link></li>
							<li><Link href="/politique-de-confidentialite" className="hover:text-foreground">Confidentialité</Link></li>
							<li><Link href="/conditions-utilisation" className="hover:text-foreground">Conditions d’utilisation</Link></li>
							<li><Link href="/politique-cookies" className="hover:text-foreground">Politique de cookies</Link></li>
						</ul>
					</div>

					<div>
						<h2 className="text-sm font-semibold">Contact</h2>
						<div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
							<Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
							{supportEmail ? <a href={`mailto:${supportEmail}`} className="break-all hover:text-foreground">{supportEmail}</a> : <span>Adresse e-mail à compléter avant publication.</span>}
						</div>
						<p className="mt-3 text-xs leading-5 text-muted-foreground">Les coordonnées juridiques de l’éditeur doivent être renseignées dans les documents légaux avant la mise en production.</p>
					</div>
				</div>

				<div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
					<p>© {new Date().getFullYear()} Hofeti. Tous droits réservés.</p>
					<p>Gestion locative — Togo et espace francophone.</p>
				</div>
			</div>
		</footer>
	);
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-screen flex-col bg-background text-foreground">
			<LandingHeader />
			<main className="flex-1">{children}</main>
			<LandingFooter />
		</div>
	);
}
