import type { Metadata } from 'next';
import { LegalDocumentLayout } from '@/features/legal/components/LegalDocumentLayout';
import { legalConfig } from '@/features/legal/lib/legal-config';

export const metadata: Metadata = {
  title: 'Politique de confidentialité | Hofeti',
  description: 'Comment Hofeti collecte, utilise, conserve et protège les données personnelles dans le cadre de ses services.',
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Politique de confidentialité"
      introduction="Cette politique explique quelles données peuvent être traitées lorsque vous consultez le site Hofeti, créez un compte ou utilisez les fonctionnalités de gestion locative. Elle est destinée aux propriétaires, gestionnaires, locataires et autres personnes dont les informations sont renseignées dans la plateforme."
    >
      <section>
        <h2>1. Responsable et périmètre du traitement</h2>
        <p>Le service Hofeti est exploité par <strong>{legalConfig.operatorName || '[raison sociale de l’exploitant à renseigner]'}</strong>, dont la forme juridique et les coordonnées doivent être précisées avant publication. Pour les traitements nécessaires au fonctionnement de son compte, à la facturation de l’abonnement et à la sécurité de la plateforme, l’exploitant détermine les finalités et les moyens du traitement.</p>
        <p>Lorsqu’un propriétaire ou un gestionnaire saisit des informations sur ses locataires, occupants, biens ou contrats, il reste responsable de la collecte de ces informations auprès des personnes concernées et des instructions qu’il donne à Hofeti. La répartition exacte des rôles (responsable du traitement / sous-traitant) doit être précisée dans les contrats conclus avec les clients professionnels.</p>
      </section>

      <section>
        <h2>2. Catégories de données traitées</h2>
        <ul>
          <li><strong>Données de compte :</strong> nom, prénom, adresse e-mail, numéro de téléphone, organisation, rôle et informations nécessaires à l’authentification.</li>
          <li><strong>Données de gestion locative :</strong> informations sur les biens, locaux, contrats, loyers, charges, échéances et documents déposés dans l’espace client.</li>
          <li><strong>Données relatives aux locataires et occupants :</strong> identité et coordonnées, informations de contrat, paiements, factures et documents que le client autorisé choisit d’enregistrer.</li>
          <li><strong>Données de facturation Hofeti :</strong> formule, période d’abonnement, références de factures, montants, moyen de paiement choisi, références et statuts des transactions.</li>
          <li><strong>Données techniques :</strong> journaux de connexion et d’opérations, informations de session, données de diagnostic et préférences nécessaires à l’utilisation du service.</li>
          <li><strong>Échanges avec le support :</strong> contenu des demandes et informations nécessaires à leur traitement.</li>
        </ul>
        <p>Ne saisissez dans les champs libres que les informations nécessaires à la gestion locative. Les données de carte ou identifiants secrets de paiement ne doivent pas être enregistrés dans les commentaires ou documents de gestion.</p>
      </section>

      <section>
        <h2>3. Caractère obligatoire ou facultatif des informations</h2>
        <p>Les informations demandées lors de la création d’un compte — notamment l’identité du créateur, l’adresse e-mail, le numéro de téléphone, le nom de l’organisation, le mot de passe, la formule choisie et l’acceptation des conditions d’utilisation — sont nécessaires à l’ouverture et à la sécurisation du compte. Si elles ne sont pas fournies, l’inscription ne peut pas être finalisée.</p>
        <p>Les informations relatives aux biens, contrats, locataires, factures et paiements sont renseignées par l’organisation selon les fonctionnalités qu’elle utilise. Les documents ou informations complémentaires qui ne sont pas nécessaires à une fonction donnée doivent rester facultatifs. Les champs libres ne doivent pas servir à enregistrer des données sensibles sans nécessité et base juridique appropriée.</p>
      </section>

      <section>
        <h2>4. Finalités et bases du traitement</h2>
        <ul>
          <li>Créer et administrer les comptes, authentifier les utilisateurs et gérer les rôles : exécution du contrat et mesures précontractuelles.</li>
          <li>Fournir les fonctions de gestion des biens, contrats, locataires, factures et paiements : exécution du contrat conclu avec l’organisation cliente.</li>
          <li>Gérer les abonnements, factures, paiements et demandes de support : exécution du contrat et respect des obligations applicables.</li>
          <li>Assurer la sécurité, prévenir les accès non autorisés et diagnostiquer les incidents : intérêt légitime de protéger la plateforme et ses utilisateurs, dans le respect des droits des personnes.</li>
          <li>Envoyer les notifications nécessaires au service : exécution du contrat ou autre base applicable selon la nature du message.</li>
          <li>Réaliser une communication commerciale non nécessaire au service : uniquement sur la base juridique requise, notamment lorsque le consentement est nécessaire.</li>
        </ul>
        <p>Les traitements sont limités aux finalités annoncées et aux informations pertinentes pour ces finalités. Les bases juridiques définitives doivent être confirmées dans le registre des traitements de l’exploitant.</p>
      </section>

      <section>
        <h2>5. Données des locataires et des tiers</h2>
        <p>Le client qui renseigne les informations d’un locataire ou d’un autre tiers doit disposer d’une base juridique pour le faire, informer la personne lorsque cela est requis et veiller à l’exactitude des informations transmises. Le client doit également limiter les données saisies à ce qui est nécessaire à la relation locative.</p>
        <p>Hofeti traite ces données pour fournir les fonctionnalités demandées par l’organisation cliente, selon les accès et instructions qui lui sont applicables. Les modalités de sous-traitance et les engagements associés devront être détaillés dans un accord de traitement de données avec les clients professionnels.</p>
      </section>

      <section>
        <h2>6. Destinataires et prestataires</h2>
        <p>Les données peuvent être accessibles aux personnes habilitées de l’organisation cliente, aux utilisateurs autorisés selon leur rôle, ainsi qu’aux personnes autorisées de l’exploitant qui en ont besoin pour fournir le service, assurer le support ou la sécurité.</p>
        <p>Des prestataires techniques peuvent intervenir pour l’hébergement et la base de données, l’envoi d’e-mails ou de SMS, le stockage de fichiers, la maintenance et le traitement des paiements. La liste des prestataires effectivement utilisés, leur rôle, les pays d’hébergement et les éventuels transferts internationaux doivent être publiés et tenus à jour par l’exploitant avant la mise en production.</p>
      </section>

      <section>
        <h2>7. Hébergement et transferts</h2>
        <p>Hébergeur : <strong>{legalConfig.hostingProvider || '[prestataire d’hébergement à renseigner]'}</strong>. Pays de stockage principal : <strong>{legalConfig.hostingCountry || '[pays à renseigner]'}</strong>.</p>
        <p>Si des données sont hébergées ou accessibles depuis un pays tiers, l’exploitant doit vérifier les conditions légales du transfert, informer les personnes concernées lorsque nécessaire et mettre en place les garanties requises. Les lieux de sauvegarde et de reprise après incident doivent également être documentés.</p>
      </section>

      <section>
        <h2>8. Durées de conservation</h2>
        <p>Les données sont conservées pendant la durée nécessaire aux finalités pour lesquelles elles ont été collectées, puis supprimées, anonymisées ou archivées lorsque leur conservation est justifiée par une obligation légale ou la défense de droits.</p>
        <ul>
          <li>Données de compte : pendant la relation avec l’utilisateur, puis selon les délais nécessaires à la gestion des réclamations et obligations applicables.</li>
          <li>Factures et éléments comptables : pendant les durées légales applicables à l’exploitant et aux organisations clientes, selon la nature de la facture.</li>
          <li>Données de gestion locative : selon les instructions du client et les obligations qui lui incombent, sous réserve des obligations de conservation applicables à Hofeti.</li>
          <li>Codes de vérification et données temporaires de session : pendant la durée nécessaire à la vérification ou à la session concernée.</li>
          <li>Journaux de sécurité : pendant une durée proportionnée à la prévention et à l’analyse des incidents.</li>
        </ul>
        <p><strong>À compléter :</strong> les durées chiffrées, les règles d’archivage, les sauvegardes et les procédures de suppression doivent être fixées par l’exploitant après cartographie des traitements.</p>
      </section>

      <section>
        <h2>9. Sécurité</h2>
        <p>Hofeti met en œuvre des contrôles d’accès par compte et par rôle, des mécanismes d’authentification et des protections techniques destinées à limiter les accès non autorisés. Aucune mesure ne peut garantir une sécurité absolue. Les procédures internes, mesures de chiffrement, sauvegardes, contrôles d’accès administratifs et procédures de gestion des incidents doivent être documentés et régulièrement vérifiés.</p>
      </section>

      <section>
        <h2>10. Vos droits</h2>
        <p>Dans les conditions prévues par les textes applicables, et notamment la loi togolaise n° 2019-014 du 29 octobre 2019, les personnes concernées peuvent notamment demander l’accès à leurs données, leur rectification, leur mise à jour ou leur suppression, et exercer leur droit d’opposition lorsque celui-ci est applicable.</p>
        <p>Pour les données renseignées par un propriétaire ou un gestionnaire dans son organisation, adressez-vous d’abord à cette organisation, qui détermine les finalités de leur traitement. Pour les données de compte et les traitements opérés par Hofeti, écrivez à <strong>{legalConfig.privacyEmail || '[adresse de contact dédiée à la confidentialité à renseigner]'}</strong>. Une vérification raisonnable de l’identité peut être nécessaire pour protéger les données contre une communication à un tiers non autorisé.</p>
        <p>Vous pouvez également vous informer auprès de l’Instance de Protection des Données à Caractère Personnel (IPDCP) du Togo : <a className="font-medium text-primary underline underline-offset-2" href="https://ipdcp.tg/" target="_blank" rel="noreferrer">ipdcp.tg</a>.</p>
      </section>

      <section>
        <h2>11. Modifications de cette politique</h2>
        <p>Cette politique peut être mise à jour pour refléter l’évolution du service, des prestataires ou des règles applicables. La version publiée indique sa date de mise à jour. En cas de changement important affectant les personnes concernées, une information spécifique sera fournie lorsque cela est requis.</p>
      </section>
    </LegalDocumentLayout>
  );
}
