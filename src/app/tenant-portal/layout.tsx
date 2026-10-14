import { cookies } from "next/headers";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { NavHeader } from "@/components/layouts/nav-header";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { UserRole } from "@/types/enums";
import { Notification } from "@/components/shared/Notifications";
import { ModeSwitcher } from "@/components/shared/ModeSwitcher";
import { Separator } from "@/components/ui/separator";

export default async function TenantLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const cookieStore = await cookies();
	const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

	return (
		<RoleGuard allowedRoles={[UserRole.TENANT]}>
			<SidebarProvider defaultOpen={defaultOpen}>
				<AppSidebar roleVariant="tenant" />
				<SidebarInset className="min-w-0 overflow-x-hidden">
					<header className="bg-background sticky inset-x-0 top-0 isolate z-10 flex shrink-0 items-center gap-2 border-b">
						<div className="flex h-14 w-full items-center gap-2 px-4">
							<SidebarTrigger className="-ml-1.5" />
							<Separator
								orientation="vertical"
								className="mr-2 data-[orientation=vertical]:h-4"
							/>
							<NavHeader />
							<div className="ml-auto flex items-center gap-2">
								<ModeSwitcher />
								<Notification />
							</div>
						</div>
					</header>
					<div className="container-wrapper section-soft flex min-w-0 flex-1 flex-col pb-6">
						<div className="theme-container flex min-w-0 scroll-mt-20 flex-col">
							<div className="bg-background m-4 flex min-w-0 flex-col overflow-hidden rounded-lg border bg-clip-padding md:flex-1 xl:rounded-xl">
								{children}
							</div>
						</div>
					</div>
				</SidebarInset>
			</SidebarProvider>
		</RoleGuard>
	);
}
