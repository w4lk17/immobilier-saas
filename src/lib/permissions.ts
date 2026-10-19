import { UserRole } from '@/types/enums';

/** Permission enumeration for RBAC (Role-Based Access Control). */
export enum Permission {
	USERS_READ = 'users:read',
	USERS_CREATE = 'users:create',
	USERS_UPDATE = 'users:update',
	USERS_DELETE = 'users:delete',
	PROPERTIES_READ = 'properties:read',
	PROPERTIES_CREATE = 'properties:create',
	PROPERTIES_UPDATE = 'properties:update',
	PROPERTIES_DELETE = 'properties:delete',
	RENTALS_READ = 'rentals:read',
	RENTALS_CREATE = 'rentals:create',
	RENTALS_UPDATE = 'rentals:update',
	RENTALS_DELETE = 'rentals:delete',
	CONTRACTS_READ = 'contracts:read',
	CONTRACTS_CREATE = 'contracts:create',
	CONTRACTS_UPDATE = 'contracts:update',
	CONTRACTS_DELETE = 'contracts:delete',
	CONTRACTS_APPROVE = 'contracts:approve',
	CONTRACTS_TERMINATE = 'contracts:terminate',
	OWNERS_READ = 'owners:read',
	OWNERS_CREATE = 'owners:create',
	OWNERS_UPDATE = 'owners:update',
	OWNERS_DELETE = 'owners:delete',
	TENANTS_READ = 'tenants:read',
	TENANTS_CREATE = 'tenants:create',
	TENANTS_UPDATE = 'tenants:update',
	TENANTS_DELETE = 'tenants:delete',
	MANAGERS_READ = 'managers:read',
	MANAGERS_CREATE = 'managers:create',
	MANAGERS_UPDATE = 'managers:update',
	MANAGERS_DELETE = 'managers:delete',
	EXPENSES_READ = 'expenses:read',
	EXPENSES_CREATE = 'expenses:create',
	EXPENSES_UPDATE = 'expenses:update',
	EXPENSES_DELETE = 'expenses:delete',
	INVOICES_READ = 'invoices:read',
	INVOICES_CREATE = 'invoices:create',
	INVOICES_UPDATE = 'invoices:update',
	INVOICES_DELETE = 'invoices:delete',
	INVOICES_CANCEL = 'invoices:cancel',
	REPORTS_VIEW = 'reports:view',
	REPORTS_EXPORT = 'reports:export',
}

/** Role-based permissions aligned with current backend controllers. */
const rolePermissions: Record<UserRole, Permission[]> = {
	[UserRole.S_ADMIN]: [...Object.values(Permission)],
	[UserRole.ADMIN]: [...Object.values(Permission)],
	[UserRole.MANAGER]: [
		Permission.PROPERTIES_READ,
		Permission.PROPERTIES_CREATE,
		Permission.PROPERTIES_UPDATE,
		Permission.RENTALS_READ,
		Permission.RENTALS_CREATE,
		Permission.RENTALS_UPDATE,
		Permission.CONTRACTS_READ,
		Permission.OWNERS_READ,
		Permission.TENANTS_READ,
		Permission.EXPENSES_READ,
		Permission.EXPENSES_CREATE,
		Permission.EXPENSES_UPDATE,
		Permission.EXPENSES_DELETE,
		Permission.INVOICES_READ,
		Permission.INVOICES_CREATE,
		Permission.INVOICES_UPDATE,
		Permission.INVOICES_DELETE,
		Permission.INVOICES_CANCEL,
		Permission.REPORTS_VIEW,
	],
	[UserRole.OWNER]: [
		Permission.PROPERTIES_READ,
		Permission.CONTRACTS_READ,
		Permission.EXPENSES_READ,
		Permission.INVOICES_READ,
		Permission.REPORTS_VIEW,
	],
	[UserRole.TENANT]: [Permission.CONTRACTS_READ, Permission.INVOICES_READ],
	[UserRole.USER]: [],
};

export function hasPermission(role: UserRole | undefined, permission: Permission): boolean {
	if (!role) return false;
	return rolePermissions[role]?.includes(permission) ?? false;
}

export function getPermissionsForRole(role: UserRole): Permission[] {
	return rolePermissions[role] ?? [];
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
	return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
	return permissions.every((permission) => hasPermission(role, permission));
}
