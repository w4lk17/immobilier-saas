"use client";

import {
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleUserRound,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getRoleName } from "@/lib/authUtils";
import { formatDate, formatDateTime } from "@/lib/dateUtils";
import { PasswordForm } from "@/features/profile/components/PasswordForm";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import {
  useChangePassword,
  useMyProfile,
  useUpdateMyProfile,
} from "@/features/profile/hooks/useProfile.hooks";
import { PageHeader } from "@/components/shared/PageHeader";

function InfoRow({
  icon: Icon,
  label,
  value,
  verified,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  verified?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-medium">{value}</p>
          {verified && (
            <Badge variant="secondary" className="gap-1 text-[11px]">
              <CheckCircle2 className="size-3" />
              Vérifié
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { data: user, isLoading: isProfileLoading } = useMyProfile();
  const { mutateAsync: updateProfile, isPending: isUpdating } = useUpdateMyProfile();
  const { mutateAsync: changePassword, isPending: isChangingPw } = useChangePassword();

  if (isProfileLoading || !user) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "U";
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "Utilisateur";
  const organizationName = user.organization?.name || "Organisation";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4">
      <PageHeader
        title="Profil"
        description="Gérez vos informations personnelles, les informations de votre compte et votre sécurité."
      />


      <Card className="overflow-hidden">
        <div className="h-24 bg-muted/60" />
        <CardContent className="relative px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar className="size-24 border-4 border-background shadow-sm">
                <AvatarImage src={user.pictureUrl ?? ""} alt={fullName} />
                <AvatarFallback className="text-xl font-semibold">{initials}</AvatarFallback>
              </Avatar>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold">{fullName}</h2>
                  <Badge variant="outline" className="gap-1">
                    <ShieldCheck className="size-3.5" />
                    {getRoleName(user.role)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Badge variant={user.isActive ? "secondary" : "destructive"} className="w-fit gap-1">
              <span className={`size-2 rounded-full ${user.isActive ? "bg-emerald-500" : "bg-destructive"}`} />
              {user.isActive ? "Compte actif" : "Compte désactivé"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)]">
        <div className="space-y-6">
          <ProfileForm user={user} onSubmit={async (data) => { await updateProfile(data); }} isLoading={isUpdating} />

          <PasswordForm onSubmit={async (data) => { await changePassword(data); }} isLoading={isChangingPw} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CircleUserRound className="size-5" />
                Informations du compte
              </CardTitle>
              <CardDescription>Informations utilisées par Hofeti pour identifier votre compte.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <InfoRow icon={Mail} label="Adresse e-mail" value={user.email} />
              <InfoRow
                icon={Phone}
                label="Téléphone"
                value={user.phoneNumber || "Non renseigné"}
                verified={Boolean(user.isPhoneVerified)}
              />
              <InfoRow icon={UserRound} label="Rôle" value={getRoleName(user.role)} />
              <InfoRow icon={CalendarDays} label="Membre depuis" value={formatDate(user.createdAt)} />
              <Separator />
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <BadgeCheck className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Dernière mise à jour du profil</p>
                  <p className="mt-0.5 text-sm font-medium">{formatDateTime(user.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-5" />
                Organisation
              </CardTitle>
              <CardDescription>Votre rattachement à l'espace Hofeti.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <InfoRow icon={Building2} label="Organisation" value={organizationName} />
              <InfoRow icon={MapPin} label="Adresse" value={user.address || "Non renseignée"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vérification du compte</CardTitle>
              <CardDescription>État des principaux éléments de vérification disponibles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Téléphone</p>
                  <p className="text-xs text-muted-foreground">
                    {user.phoneNumber ? "Numéro associé au compte" : "Ajoutez un numéro de téléphone"}
                  </p>
                </div>
                <Badge variant={user.isPhoneVerified ? "secondary" : "outline"}>
                  {user.isPhoneVerified ? "Vérifié" : "Non vérifié"}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Compte</p>
                  <p className="text-xs text-muted-foreground">Accès à votre espace Hofeti</p>
                </div>
                <Badge variant={user.isActive ? "secondary" : "destructive"}>
                  {user.isActive ? "Actif" : "Inactif"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
