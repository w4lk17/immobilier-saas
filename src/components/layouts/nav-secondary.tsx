"use client"

import { Bell, CreditCard, type LucideIcon } from "lucide-react"

import {
	SidebarGroupContent,
	SidebarGroup,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuBadge,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as React from "react"
import { UserRole } from "@/types/enums"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { useNotificationCount } from "@/features/notifications/hooks"

export function NavSecondary({
	items,
	...props
}: {
	items: {
		title: string
		url: string
		icon?: LucideIcon
	}[]
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	const pathname = usePathname()
	const { user } = useAuth()
	const { data: notificationCount = 0 } = useNotificationCount()
	const canAccessBilling = user?.role === UserRole.ADMIN || user?.role === UserRole.OWNER
	void items

	return (
		<SidebarGroup {...props}>
			<SidebarGroupContent>
				<SidebarMenu className="gap-2">
					{/* {items.map((item) => ( */}
					{/* <SidebarMenuItem key={item.title}>
							<Link href={item.url}>
								<SidebarMenuButton isActive={item.url === activeUrl} tooltip={item.title}>
									{item.icon && <item.icon />}
									<span>{item.title}</span>
								</SidebarMenuButton> */}
					{/* {item.title === "Paiement" && (<SidebarMenuBadge>3</SidebarMenuBadge>)}
							{item.title === "Messages" && (<SidebarMenuBadge>2</SidebarMenuBadge>)} */}
					{/* </Link>
						</SidebarMenuItem> */}
					{/* ))} */}
					<SidebarMenuItem>
						<Link href="/notifications">
							<SidebarMenuButton isActive={pathname === "/notifications"} tooltip="Notifications">
								<Bell />
								<span>Notifications</span>
							</SidebarMenuButton>
						</Link>
						{notificationCount > 0 && (
							<SidebarMenuBadge>{notificationCount > 99 ? "99+" : notificationCount}</SidebarMenuBadge>
						)}
					</SidebarMenuItem>
					{canAccessBilling && (
						<SidebarMenuItem>
							<Link href="/settings/billing" >
								<SidebarMenuButton isActive={pathname === "/settings/billing"} tooltip={'Mon Abonnement'}>
									<CreditCard />
									<span>Abonnement & Facturation</span>
								</SidebarMenuButton>
							</Link>
						</SidebarMenuItem>
					)}
					{/* <SidebarMenuItem>
						<SidebarMenuButton
							onClick={() => {
								// trigger un event custom ici ou afficher un dialog selon ta logique globale
								const event = new CustomEvent('open-logout-dialog');
								window.dispatchEvent(event);
							}}
							isActive={false}
							tooltip={'Se déconnecter'}
						>
							<LogOut />
							<span>Se déconnecter</span>
						</SidebarMenuButton>
					</SidebarMenuItem> */}


				</SidebarMenu>
			</SidebarGroupContent>
		</SidebarGroup>
	)
}
