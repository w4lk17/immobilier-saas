import type { Metadata } from 'next';
import { LegalDocumentLayout } from '@/features/legal/components/LegalDocumentLayout';

export const metadata: Metadata = {
  title: 'Politique de cookies | Hofeti',
  description: 'Informations sur les cookies et stockages locaux utilisés par le site et l’application Hofeti.',
};

export default function CookiesPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Politique relative aux cookies"
      introduction="Cette page décrit les cookies et mécanismes de stockage du navigateur identifiés dans le code actuel de Hofeti. Elle distingue les cookies nécessaires au fonctionnement du compte des préférences d’interface stockées dans le navigateur."
    >
      <section>
        <h2>1. Qu’est-ce qu’un cookie ?</h2>
        <p>Un cookie est un petit fichier enregistré par un site dans le navigateur ou l’appareil d’un utilisateur. Il peut servir à maintenir une session, mémoriser une préférence ou mesurer l’utilisation d’un service. Des mécanismes proches, comme le stockage local ou le stockage de session du navigateur, peuvent également être utilisés sans être des cookies.</p>
      </section>

      <section>
        <h2>2. Cookies utilisés par Hofeti</h2>
        <p>Dans la version du code examinée pour cette politique, les cookies identifiés sont destinés à l’authentification et à la mémorisation d’une préférence d’interface :</p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="bg-secondary/60 text-foreground"><tr><th className="p-3 font-semibold">Nom</th><th className="p-3 font-semibold">Finalité</th><th className="p-3 font-semibold">Durée</th><th className="p-3 font-semibold">Caractéristiques</th></tr></thead>
            <tbody className="divide-y divide-border">
              <tr><td className="p-3 font-medium text-foreground">accessToken</td><td className="p-3">Maintenir la session authentifiée</td><td className="p-3">15 minutes</td><td className="p-3">HttpOnly ; SameSite=Lax en développement, None + Secure en production ; chemin /</td></tr>
              <tr><td className="p-3 font-medium text-foreground">refreshToken</td><td className="p-3">Renouveler la session authentifiée</td><td className="p-3">7 jours</td><td className="p-3">HttpOnly ; SameSite=Lax en développement, None + Secure en production ; chemin /api/auth</td></tr>
              <tr><td className="p-3 font-medium text-foreground">sidebar_state</td><td className="p-3">Mémoriser l’état ouvert ou replié du menu latéral</td><td className="p-3">7 jours</td><td className="p-3">Préférence d’interface ; chemin / ; durée de 7 jours</td></tr>
            </tbody>
          </table>
        </div>
        <p>Les cookies d’authentification sont utilisés pour fournir les fonctions de connexion et de sécurité du compte. Le cookie <code>sidebar_state</code> mémorise une préférence d’affichage de l’espace connecté ; il n’est pas utilisé pour établir un profil publicitaire ou mesurer l’audience.</p>
      </section>

      <section>
        <h2>3. Stockages du navigateur qui ne sont pas des cookies</h2>
        <p>Le code actuel utilise également certains stockages du navigateur distincts des cookies : le stockage local du navigateur peut mémoriser le thème d’affichage choisi, et le stockage de session conserve temporairement le numéro de téléphone pendant la vérification OTP. Ces éléments ne sont pas des cookies. Le numéro de téléphone temporaire est supprimé après la vérification réussie.</p>
      </section>

      <section>
        <h2>4. Cookies de mesure d’audience et de publicité</h2>
        <p>Aucun outil d’analyse d’audience, pixel publicitaire ou outil de suivi marketing tiers n’a été identifié dans le code frontend examiné pour cette version. Si de tels outils sont ajoutés, cette politique devra être mise à jour et les choix de l’utilisateur recueillis avant l’activation des traceurs qui nécessitent un consentement.</p>
      </section>

      <section>
        <h2>5. Gestion des cookies</h2>
        <p>Les cookies d’authentification sont nécessaires à la connexion et à la continuité de la session. Leur blocage peut empêcher l’accès à l’espace connecté. Vous pouvez supprimer ou bloquer ces cookies depuis les paramètres de votre navigateur ; vous serez alors susceptible d’être déconnecté et de devoir vous authentifier à nouveau.</p>
        <p>Le cookie <code>sidebar_state</code> est une préférence d’interface facultative. Vous pouvez vous opposer à son enregistrement ou le supprimer à tout moment depuis les paramètres de votre navigateur, notamment en bloquant les cookies du site. Le menu restera utilisable, mais son état ouvert ou replié ne sera plus mémorisé entre les visites.</p>
        <p>Les cookies qui sont strictement nécessaires à l’authentification sont utilisés pour fournir la fonctionnalité demandée. Pour toute évolution ajoutant des cookies non nécessaires, Hofeti devra informer les utilisateurs et recueillir leur choix avant leur activation lorsque le consentement est requis par les règles applicables.</p>
      </section>

      <section>
        <h2>6. Mise à jour et périmètre</h2>
        <p>Cette politique décrit le code applicatif examiné. Les cookies éventuellement déposés par l’hébergeur, un proxy, un réseau de diffusion de contenu ou un prestataire tiers doivent être ajoutés après vérification de la configuration de production. La liste doit être revue à chaque ajout de service tiers ou de mécanisme de suivi.</p>
      </section>
    </LegalDocumentLayout>
  );
}
