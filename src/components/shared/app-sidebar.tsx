'use client';

import {
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { AppLogo } from '@/components/shared/icons';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Box,
  Heart,
  ShoppingCart,
  Receipt,
  FileText,
  LogOut,
  Settings,
  AreaChart,
} from 'lucide-react';
import Link from 'next/link';
import { MOCK_ADMIN_USER } from '@/lib/constants'; // Using mock for role-based logic

export function AppSidebar() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;
  const userRole = MOCK_ADMIN_USER.role; // In a real app, get this from an auth hook

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <AppLogo className="w-8 h-8 text-primary" />
          <span className="text-lg font-semibold">Baqra Mandi</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {userRole === 'admin' ? (
            <>
              <SidebarMenuItem>
                <Link href="/dashboard">
                  <SidebarMenuButton
                    isActive={isActive('/dashboard')}
                    icon={<LayoutDashboard />}
                  >
                    Dashboard
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/animals">
                  <SidebarMenuButton
                    isActive={isActive('/animals')}
                    icon={<Box />}
                  >
                    My Animals
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <Link href="/customers">
                  <SidebarMenuButton
                    isActive={isActive('/customers')}
                    icon={<Users />}
                  >
                    Customers
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/breeding">
                  <SidebarMenuButton
                    isActive={isActive('/breeding')}
                    icon={<Heart />}
                  >
                    Breeding
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/marketplace">
                  <SidebarMenuButton
                    isActive={isActive('/marketplace')}
                    icon={<ShoppingCart />}
                  >
                    Marketplace
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/payments">
                  <SidebarMenuButton
                    isActive={isActive('/payments')}
                    icon={<Receipt />}
                  >
                    Payments
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/expenses">
                  <SidebarMenuButton
                    isActive={isActive('/expenses')}
                    icon={<FileText />}
                  >
                    Expenses
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/reports">
                  <SidebarMenuButton
                    isActive={isActive('/reports')}
                    icon={<AreaChart />}
                  >
                    Reports
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            </>
          ) : (
            <>
              <SidebarMenuItem>
                <Link href="/my-animals">
                  <SidebarMenuButton
                    isActive={isActive('/my-animals')}
                    icon={<Box />}
                  >
                    My Animals
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/marketplace">
                  <SidebarMenuButton
                    isActive={isActive('/marketplace')}
                    icon={<ShoppingCart />}
                  >
                    Marketplace
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            </>
          )}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<Settings />}>Settings</SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/">
              <SidebarMenuButton icon={<LogOut />}>Logout</SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
