'use client';

import Link from 'next/link';
import { AlertCircle, ArrowUpRight, Bell, CheckCircle2, Clock3, Info, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDateTime } from '@/lib/dateUtils';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/features/notifications/hooks';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { UserRole } from '@/types/enums';

export default function NotificationsPage() {
  const query = useNotifications(100);
  const { user } = useAuth();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const notifications = query.data ?? [];
  const storedUnread = notifications.filter((item) => item.source === 'stored' && !item.read).length;
  const activeAlerts = notifications.filter((item) => item.source === 'alert').length;
  const isPlatformAdmin = user?.role === UserRole.S_ADMIN;

  return (
    <div className="min-w-0 space-y-6 p-4 md:p-6">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Bell className="size-5 shrink-0 text-muted-foreground" />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notifications</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {isPlatformAdmin
              ? 'Notifications destinées à l’administration de la plateforme Hofeti. Les alertes métier des organisations restent séparées.'
              : 'Les notifications qui vous sont adressées et les alertes métier concernant votre périmètre.'}
          </p>
        </div>
        {storedUnread > 0 && (
          <Button
            type="button"
            variant="outline"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <Check className="mr-2 size-4" />
            {markAllRead.isPending ? 'Mise à jour…' : 'Tout marquer comme lu'}
          </Button>
        )}
      </div>

      {query.isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size={32} /></div>
      ) : query.isError ? (
        <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">Impossible de charger les notifications pour le moment.</CardContent></Card>
      ) : !notifications.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <CheckCircle2 className="size-12 text-emerald-500" />
            <h2 className="mt-4 text-lg font-semibold">{isPlatformAdmin ? 'Aucune notification de plateforme' : 'Tout est en ordre'}</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {isPlatformAdmin
                ? 'Aucune notification de plateforme ne vous a été adressée. Les alertes de loyers et de contrats des organisations ne sont pas affichées dans cet espace.'
                : 'Aucune notification enregistrée ou alerte active ne nécessite votre attention actuellement.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader>
            <CardTitle>Notifications et alertes</CardTitle>
            <CardDescription className="flex flex-wrap gap-x-3 gap-y-1">
              <span>{notifications.length} élément{notifications.length > 1 ? 's' : ''}</span>
              {activeAlerts > 0 && <span>{activeAlerts} alerte{activeAlerts > 1 ? 's' : ''} active{activeAlerts > 1 ? 's' : ''}</span>}
              {storedUnread > 0 && <span>{storedUnread} notification{storedUnread > 1 ? 's' : ''} non lue{storedUnread > 1 ? 's' : ''}</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((notification) => {
              const critical = notification.severity === 'critical';
              const info = notification.severity === 'info';
              return (
                <div key={notification.id} className={`flex min-w-0 flex-col gap-3 rounded-xl border p-3 sm:p-4 md:flex-row md:items-center ${notification.source === 'stored' && notification.read ? 'opacity-75' : ''}`}>
                  <div className={`flex size-11 shrink-0 items-center justify-center rounded-full ${critical ? 'bg-red-100 text-red-600 dark:bg-red-950/40' : info ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/40' : 'bg-amber-100 text-amber-600 dark:bg-amber-950/40'}`}>
                    {critical ? <AlertCircle className="size-5" /> : info ? <Info className="size-5" /> : <Clock3 className="size-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words font-medium">{notification.title}</p>
                      <Badge variant={critical ? 'destructive' : info ? 'outline' : 'warning'}>{critical ? 'Urgent' : info ? 'Information' : 'À surveiller'}</Badge>
                      {notification.source === 'stored' && <Badge variant="secondary">{notification.read ? 'Lue' : 'Non lue'}</Badge>}
                    </div>
                    <p className="mt-1 break-words text-sm text-muted-foreground">{notification.description}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{notification.source === 'alert' ? 'Date concernée' : 'Reçue le'} : {formatDateTime(notification.date)}</p>
                  </div>
                  <div className="flex w-full shrink-0 flex-col gap-2 sm:flex-row md:w-auto md:flex-col lg:flex-row">
                    <Button variant="outline" size="sm" className="w-full sm:flex-1 md:w-auto" asChild>
                      <Link
                        href={notification.href}
                        onClick={() => {
                          if (notification.source === 'stored' && !notification.read) markRead.mutate(notification.id);
                        }}
                      >
                        Ouvrir <ArrowUpRight className="ml-1 size-3.5" />
                      </Link>
                    </Button>
                    {notification.source === 'stored' && !notification.read && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-full sm:flex-1 md:w-auto"
                        onClick={() => markRead.mutate(notification.id)}
                        disabled={markRead.isPending}
                      >
                        <Check className="mr-1 size-3.5" /> Marquer lue
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
