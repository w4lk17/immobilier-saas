import type { Metadata } from 'next';
import { LegalDocumentLayout } from '@/features/legal/components/LegalDocumentLayout';
import { legalConfig } from '@/features/legal/lib/legal-config';

export const metadata: Metadata = {
  title: 'Conditions d’utilisation | Hofeti',
  description: 'Conditions d’accès et d’utilisation de la plateforme de gestion locative Hofeti.',
};

export default function TermsPage() {
  return (
    <LegalDocumentLayout
      title="Conditions générales d’utilisation"
      introduction="Les présentes conditions encadrent l’accès au site et l’utilisation de la plateforme Hofeti. Elles décrivent le service, les règles de compte, les abonnements et les responsabilités des utilisateurs. L’identité juridique de l’exploitant et certaines modalités commerciales doivent être complétées avant publication définitive."
    >
      <section>
        <h2>1. Éditeur et objet</h2>
        <p>Hofeti est une plateforme SaaS de gestion locative permettant notamment d’organiser des biens immobiliers, des locaux, des contrats, des locataires, des factures et le suivi des paiements. Le service est exploité par <strong>{legalConfig.operatorName || '[raison sociale de l’exploitant à renseigner]'}</strong>, dont la forme juridique, le numéro d’immatriculation et l’adresse doivent être complétés dans les mentions légales.</p>
        <p>Les présentes conditions s’appliquent aux personnes qui créent un compte, administrent une organisation ou utilisent un espace mis à leur disposition par une organisation cliente.</p>
      </section>

      <section>
        <h2>2. Création et sécurité du compte</h2>
        <p>La création d’un compte nécessite des informations exactes et à jour, notamment une adresse e-mail, un numéro de téléphone et les informations de l’organisation. Le numéro de téléphone doit être vérifié selon le parcours proposé.</p>
        <p>L’utilisateur est responsable de la confidentialité de ses identifiants, de l’utilisation de son compte et des actions réalisées par les personnes auxquelles il donne accès. Il doit signaler sans délai toute utilisation non autorisée et ne pas partager ses identifiants personnels.</p>
      </section>

      <section>
        <h2>3. Essai gratuit</h2>
        <p>Lorsqu’il est proposé lors de l’inscription, l’essai gratuit dure <strong>14 jours</strong>. Il permet de découvrir les fonctions associées à la formule sélectionnée. Aucun moyen de paiement n’est demandé dans le formulaire initial de création de compte.</p>
        <p>À l’issue de l’essai, les règles de facturation et de renouvellement de l’abonnement s’appliquent. La durée ou les conditions d’un essai peuvent être modifiées pour les nouvelles inscriptions, sous réserve d’une information préalable.</p>
      </section>

      <section>
        <h2>4. Formules, tarifs et périodicité</h2>
        <p>Les formules disponibles, leurs fonctionnalités, leurs limites et leurs tarifs sont ceux affichés sur la page Tarifs et dans le parcours de souscription au moment de la commande. Les prix sont exprimés en francs CFA (F CFA) lorsque cette devise est affichée. Le montant, la périodicité et les éventuelles taxes ou frais applicables doivent être présentés avant confirmation du paiement.</p>
        <p>Les formules peuvent être proposées en périodicité mensuelle ou annuelle selon les tarifs actifs. Le prix applicable est celui de la formule et de la périodicité choisies lors de la confirmation de la souscription ou du changement de formule.</p>
        <p>Avant la confirmation d’une commande ou d’une souscription payante, l’utilisateur doit pouvoir vérifier la formule, la périodicité, le prix total et les éléments essentiels de son choix, puis corriger une erreur éventuelle. Les conditions contractuelles sont mises à disposition pour consultation et conservation conformément aux règles applicables aux transactions électroniques, notamment la loi togolaise n° 2017-007 du 22 juin 2017, modifiée par la loi n° 2023-012 du 19 juillet 2023, et ses textes d’application.</p>
      </section>

      <section>
        <h2>5. Facturation et renouvellement</h2>
        <p>Le renouvellement des abonnements Hofeti est <strong>manuel</strong> dans la version actuelle du service. Aucune somme d’abonnement n’est prélevée automatiquement à chaque échéance. Une facture de renouvellement est mise à disposition et l’utilisateur autorisé doit procéder au règlement.</p>
        <p>Les moyens de paiement disponibles sont ceux effectivement présentés dans le parcours de paiement au moment de l’opération. La transaction est considérée comme réglée lorsque le prestataire ou le système de paiement confirme le paiement et que Hofeti met à jour le statut correspondant.</p>
        <p>Les factures et reçus sont mis à disposition dans l’espace Abonnement &amp; facturation. L’utilisateur doit vérifier la formule, la périodicité et le montant avant de confirmer le paiement.</p>
      </section>

      <section>
        <h2>6. Retard de paiement, délai de grâce et accès</h2>
        <p>Après l’échéance d’une facture d’abonnement impayée, un délai de grâce de <strong>cinq jours</strong> est prévu. Pendant ce délai, les accès de gestion peuvent être maintenus conformément aux règles de la formule et au statut de l’abonnement.</p>
        <p>À l’expiration du délai de grâce, si la facture reste impayée, l’abonnement peut passer au statut expiré et les fonctionnalités de gestion peuvent être suspendues. Les espaces de facturation et de notification restent accessibles afin de permettre la régularisation. La réactivation intervient après confirmation du paiement requis.</p>
      </section>

      <section>
        <h2>7. Droit de rétractation, réclamations et remboursements</h2>
        <p>Lorsque l’utilisateur a la qualité de consommateur au sens des textes applicables, l’article 44 de la loi togolaise n° 2017-007 du 22 juin 2017 relative aux transactions électroniques prévoit, pour les contrats de services, un délai de rétractation de <strong>dix (10) jours ouvrables</strong> à compter de la date de conclusion du contrat. L’application de ce droit dépend de la situation du client et des conditions de conclusion et d’exécution du contrat. L’article 47 prévoit notamment des exceptions pour certains services dont l’exécution a commencé, avec l’accord du consommateur, avant la fin du délai de rétractation. Les droits impératifs du consommateur demeurent réservés.</p>
        <p>Lorsque la rétractation est exercée dans les conditions légales, l’article 44 prévoit le remboursement du montant payé dans les dix (10) jours ouvrables à compter de la renonciation au service, sous réserve des autres dispositions applicables. Pour notifier une rétractation lorsqu’elle est ouverte ou signaler un problème de facturation, l’utilisateur peut contacter l’exploitant à <strong>{legalConfig.supportEmail || '[adresse de support à renseigner]'}</strong> en indiquant l’organisation, la référence de la facture ou de la transaction et le motif de sa demande. Les modalités opérationnelles de traitement, les pièces éventuellement nécessaires et les règles de remboursement, d’avoir ou de prorata doivent être confirmées par l’exploitant et présentées avant la commande.</p>
      </section>

      <section>
        <h2>8. Changement de formule et résiliation</h2>
        <p>Les modalités applicables aux changements de formule sont indiquées dans l’espace Abonnement &amp; facturation. Selon le cas, une formule supérieure peut prendre effet après confirmation du paiement, tandis qu’une formule inférieure peut être programmée à la fin de la période en cours.</p>
        <p>La résiliation demandée par l’utilisateur prend effet selon la date et les modalités indiquées avant confirmation. Lorsqu’elle est programmée pour la fin de la période, l’abonnement reste soumis aux conditions de la période en cours jusqu’à son terme. La résiliation ne supprime pas les factures, paiements et événements nécessaires à l’historique et aux obligations applicables.</p>
        <p><strong>À préciser avant publication :</strong> les règles de remboursement, d’avoir, de prorata et de contestation de paiement doivent être formalisées par l’exploitant et présentées à l’utilisateur avant toute commande concernée.</p>
      </section>

      <section>
        <h2>9. Obligations du client et données des locataires</h2>
        <p>Le propriétaire ou gestionnaire reste responsable de la relation locative, de l’exactitude des informations enregistrées, de la légalité des documents qu’il dépose et de l’information des locataires et tiers concernés. Il doit disposer des droits et bases juridiques nécessaires pour saisir et utiliser leurs données dans Hofeti.</p>
        <p>Hofeti fournit des outils d’organisation et de suivi. La plateforme ne remplace pas les conseils juridiques, fiscaux, comptables ou immobiliers adaptés à une situation particulière et ne garantit pas le paiement des loyers par les locataires.</p>
      </section>

      <section>
        <h2>10. Utilisation autorisée</h2>
        <p>L’utilisateur s’engage à utiliser Hofeti conformément aux lois applicables, aux présentes conditions et aux droits des tiers. Il lui est notamment interdit de tenter d’accéder à un compte ou à des données sans autorisation, de perturber le fonctionnement du service, d’introduire un code malveillant ou d’utiliser la plateforme à des fins frauduleuses.</p>
        <p>Chaque organisation est responsable de l’attribution et de la révocation des accès de ses collaborateurs et de la vérification des rôles qu’elle leur attribue.</p>
      </section>

      <section>
        <h2>11. Disponibilité, maintenance et évolution</h2>
        <p>Hofeti s’efforce de rendre la plateforme accessible et de maintenir ses fonctionnalités. Des interruptions peuvent toutefois survenir en raison d’opérations de maintenance, d’incidents techniques, de réseaux ou de services de prestataires. Les évolutions fonctionnelles peuvent être réalisées afin d’améliorer le service, de corriger une anomalie ou de répondre à une exigence de sécurité ou de conformité.</p>
        <p>Les niveaux de service, les horaires de support et les délais de prise en charge ne constituent pas un engagement contractuel spécifique sauf accord distinct écrit.</p>
      </section>

      <section>
        <h2>12. Propriété intellectuelle</h2>
        <p>La plateforme, ses interfaces, son code, ses éléments graphiques, sa marque et ses contenus restent protégés par les droits applicables. L’accès au service accorde un droit d’utilisation personnel ou professionnel, non exclusif et limité à la durée de l’abonnement ou de l’accès autorisé. Il ne transfère aucun droit de propriété intellectuelle à l’utilisateur.</p>
      </section>

      <section>
        <h2>13. Suspension et fin d’utilisation</h2>
        <p>Hofeti peut restreindre ou suspendre un compte en cas de risque de sécurité, d’utilisation illicite, de violation grave des présentes conditions ou de non-paiement selon les règles de facturation décrites ci-dessus. Lorsque cela est possible, l’utilisateur est informé du motif et des démarches de régularisation.</p>
        <p>À la fin de l’utilisation, les données sont traitées conformément à la politique de confidentialité, aux instructions du client et aux obligations légales de conservation.</p>
      </section>

      <section>
        <h2>14. Droit applicable et réclamations</h2>
        <p>Les présentes conditions sont destinées à être régies par le droit togolais, sous réserve des dispositions impératives applicables. Les parties rechercheront d’abord une solution amiable à toute difficulté liée à l’utilisation du service, sans priver l’utilisateur des recours auxquels il peut prétendre.</p>
        <p>Contact de l’exploitant : <strong>{legalConfig.supportEmail || '[adresse de support à renseigner]'}</strong>. Adresse professionnelle : <strong>{legalConfig.address || '[adresse du siège à renseigner]'}</strong>.</p>
      </section>
    </LegalDocumentLayout>
  );
}
