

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
  MapPin,
  Dna,
  UserSquare,
} from 'lucide-react';
import Link from 'next/link';
import type { UserRole } from '@/lib/types';

export function AppSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;
  const userRole = role; 

  const renderAdminLinks = () => (
    <>
       <SidebarMenuItem>
        <Link href="/farmers">
          <SidebarMenuButton
            isActive={isActive('/farmers')}
            icon={<UserSquare />}
          >
            Farmers
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
    </>
  )

  const renderFarmerLinks = () => (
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
        <Link href="/locations">
          <SidebarMenuButton
            isActive={isActive('/locations')}
            icon={<MapPin />}
          >
            Locations
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
       <SidebarMenuItem>
        <Link href="/breeds">
          <SidebarMenuButton
            isActive={isActive('/breeds')}
            icon={<Dna />}
          >
            Breeds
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
  )

  const renderCustomerLinks = () => (
     <>
        <SidebarMenuItem>
        <Link href="/my-animals?role=customer">
            <SidebarMenuButton
            isActive={isActive('/my-animals')}
            icon={<Box />}
            >
            My Animals
            </SidebarMenuButton>
        </Link>
        </SidebarMenuItem>
        <SidebarMenuItem>
        <Link href="/marketplace?role=customer">
            <SidebarMenuButton
            isActive={isActive('/marketplace')}
            icon={<ShoppingCart />}
            >
            Marketplace
            </SidebarMenuButton>
        </Link>
        </SidebarMenuItem>
    </>
  )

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
          { userRole === 'super_admin' && renderAdminLinks() }
          { (userRole === 'super_admin' || userRole === 'farmer') && renderFarmerLinks() }
          { userRole === 'customer' && renderCustomerLinks() }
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
