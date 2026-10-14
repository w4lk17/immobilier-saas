"use client";

import { RoleGuard } from "@/features/auth/components/role-guard";
import { UserRole } from "@/types/enums";

export default function BillingSettingsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.OWNER]}>
			{children}
		</RoleGuard>
	);
}
