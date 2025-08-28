
'use client';

import type { ReactNode } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/shared/app-sidebar';
import { AppHeader } from '@/components/shared/app-header';
import { useSearchParams } from 'next/navigation';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';
import type { Customer } from '@/lib/types';

// This layout is shared by all authenticated routes.
// It sets up the main sidebar navigation and content area.
export default function MainAppLayout({ children }: { children: ReactNode }) {
    const searchParams = useSearchParams();
    const role = (searchParams.get('role') as UserRole) || MOCK_ADMIN_USER.role;
    const farmerId = searchParams.get('farmerId');
    const farmName = searchParams.get('farmName');
    
  return (
    <SidebarProvider>
      <Sidebar>
        <AppSidebar role={role} farmerId={farmerId || undefined} farmName={farmName || undefined} />
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
