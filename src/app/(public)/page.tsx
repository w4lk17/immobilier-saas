import type { Metadata } from 'next';
import LandingHomePage from './LandingHomePage';

export const metadata: Metadata = {
  title: 'Hofeti | Gestion locative, loyers et contrats',
  description: 'Organisez vos biens immobiliers, contrats de location, locataires, factures et paiements dans un seul espace avec Hofeti.',
  openGraph: {
    title: 'Hofeti | Gérez votre activité locative au même endroit',
    description: 'La plateforme de gestion locative pour les propriétaires et les gestionnaires.',
    type: 'website',
    locale: 'fr_TG',
  },
};

export default function LandingPage() {
  return <LandingHomePage />;
}
