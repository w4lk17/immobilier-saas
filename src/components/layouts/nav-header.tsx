"use client"

import { usePathname } from "next/navigation"

import {
	NavigationMenu,
} from "@/components/ui/navigation-menu"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { UserRole } from "@/types/enums"
import { useBillingSubscription } from "@/features/billing/hooks/useBilling.hooks"
export function NavHeader() {
	const pathname = usePathname()
	const { user } = useAuth()
	const isAdmin = user?.organizationId && user?.role === UserRole.ADMIN
	const { data: subscription, isLoading: subscriptionLoading } = useBillingSubscription(Boolean(isAdmin))

	return (
		<NavigationMenu className="hidden sm:flex">
			{isAdmin && (
				<span className="flex items-center px-2 text-xs space-x-4">
					<span>
						Plan :{" "}
						<span className="font-bold ml-1">
							{subscriptionLoading
								? "…"
								: subscription?.planPrice?.plan?.name ?? "—"}
						</span>
					</span>
				</span>
			)}
			{/* <NavigationMenuList className="gap-2 *:data-[slot=navigation-menu-item]:h-7 **:data-[slot=navigation-menu-link]:py-1 **:data-[slot=navigation-menu-link]:font-medium">
				<NavigationMenuItem>
					<NavigationMenuLink asChild data-active={pathname === "/"}>
						<Link href="/">Home</Link>
					</NavigationMenuLink>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink asChild data-active={pathname === "/charts"}>
						<Link href="/charts">Charts</Link>
					</NavigationMenuLink>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink asChild data-active={pathname === "/forms"}>
						<Link href="/forms">Forms</Link>
					</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>*/}
		</NavigationMenu>
	)
}