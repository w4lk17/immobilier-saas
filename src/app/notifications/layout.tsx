'use client';

import * as React from 'react';
import { AppSidebar } from '@/components/layouts/app-sidebar';
import { NavHeader } from '@/components/layouts/nav-header';
import { ModeSwitcher } from '@/components/shared/ModeSwitcher';
import { Notification } from '@/components/shared/Notifications';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { RoleGuard } from '@/features/auth/components/role-guard';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { UserRole } from '@/types/enums';

function variantForRole(role?: UserRole) {
  switch (role) {
    case UserRole.S_ADMIN: return 's_admin' as const;
    case UserRole.ADMIN: return 'admin' as const;
    case UserRole.OWNER: return 'owner' as const;
    case UserRole.TENANT: return 'tenant' as const;
    case UserRole.MANAGER: return 'manager' as const;
    default: return 'manager' as const;
  }
}

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const variant = variantForRole(user?.role);

  return (
    <RoleGuard allowedRoles={[UserRole.S_ADMIN, UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER, UserRole.TENANT]}>
      <SidebarProvider>
        <AppSidebar roleVariant={variant} />
        <SidebarInset>
          <header className="bg-background sticky inset-x-0 top-0 isolate z-10 flex shrink-0 items-center gap-2 border-b">
            <div className="flex h-14 w-full items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1.5" />
              <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
              <NavHeader />
              <div className="ml-auto flex items-center gap-2">
                <ModeSwitcher />
                <Notification />
              </div>
            </div>
          </header>
          <div className="container-wrapper section-soft flex min-w-0 flex-1 flex-col pb-6">
            <div className="theme-container flex min-w-0 scroll-mt-20 flex-col">
              <div className="bg-background m-4 flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border bg-clip-padding xl:rounded-xl">
                {children}
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </RoleGuard>
  );
}
