'use client';

import Link from 'next/link';
import { AlertCircle, Bell, CheckCircle2, Clock3, Info } from 'lucide-react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useMarkNotificationRead, useNotificationCount, useNotifications } from '@/features/notifications/hooks';
import { formatDateTime } from '@/lib/dateUtils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { UserRole } from '@/types/enums';

export function Notification() {
	const { data: notifications = [], isLoading } = useNotifications(5);
	const { data: badgeCount = 0 } = useNotificationCount();
	const { mutate: markRead } = useMarkNotificationRead();
	const { user } = useAuth();
	const count = badgeCount;
	const emptyMessage = user?.role === UserRole.S_ADMIN
		? 'Aucune notification de la plateforme pour le moment.'
		: 'Aucune alerte importante.';

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className="relative h-8 w-8 px-0" aria-label={`Notifications${count > 0 ? `, ${count} élément(s) à traiter` : ''}`}>
					<Bell />
					{count > 0 && (
						<Badge className="absolute -right-1 -top-1 h-4 min-w-4 rounded-full px-1 text-[10px] leading-4">
							{count > 99 ? '99+' : count}
						</Badge>
					)}
					<span className="sr-only">Notifications</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-[min(380px,calc(100vw-2rem))] p-0">
				<div className="flex items-center justify-between gap-2 px-3 py-2">
					<DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
					{count > 0 && <span className="text-xs text-muted-foreground">{count} à traiter</span>}
				</div>
				<DropdownMenuSeparator className="m-0" />
				{isLoading ? (
					<div className="px-3 py-5 text-center text-sm text-muted-foreground">Chargement…</div>
				) : !notifications.length ? (
					<div className="flex items-center gap-2 px-3 py-5 text-sm text-muted-foreground">
						<CheckCircle2 className="size-4 shrink-0 text-emerald-500" /> <span>{emptyMessage}</span>
					</div>
				) : (
					<div className="max-h-[360px] overflow-y-auto py-1">
						{notifications.map((notification) => {
							const critical = notification.severity === 'critical';
							const info = notification.severity === 'info';
							return (
								<DropdownMenuItem key={notification.id} asChild className="cursor-pointer items-start gap-3 px-3 py-3">
									<Link
										href={notification.href}
										onClick={() => {
											if (notification.source === 'stored' && !notification.read) markRead(notification.id);
										}}
									>
										<span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${critical ? 'bg-red-100 text-red-600 dark:bg-red-950/40' : info ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/40' : 'bg-amber-100 text-amber-600 dark:bg-amber-950/40'}`}>
											{critical ? <AlertCircle className="size-4" /> : info ? <Info className="size-4" /> : <Clock3 className="size-4" />}
										</span>
										<span className="min-w-0 flex-1">
											<span className="flex items-start gap-2">
												<span className={`block min-w-0 flex-1 break-words text-sm font-medium ${notification.read ? 'text-muted-foreground' : ''}`}>{notification.title}</span>
												{notification.source === 'stored' && !notification.read && <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" aria-label="Non lue" />}
											</span>
											<span className="mt-0.5 block break-words text-xs text-muted-foreground">{notification.description}</span>
											<span className="mt-1 block text-[11px] text-muted-foreground">{formatDateTime(notification.date)}</span>
										</span>
									</Link>
								</DropdownMenuItem>
							);
						})}
					</div>
				)}
				<DropdownMenuSeparator className="m-0" />
				<DropdownMenuItem asChild className="cursor-pointer justify-center py-2.5 font-medium">
					<Link href="/notifications">Voir toutes les notifications</Link>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
