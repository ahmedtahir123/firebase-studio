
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

export function AppSidebar({ role, farmerId, farmName }: { role: UserRole, farmerId?: string, farmName?: string }) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;
  
  const queryParams = new URLSearchParams();
  queryParams.set('role', role);
  if (farmerId) {
    queryParams.set('farmerId', farmerId);
  }
  if (farmName) {
    queryParams.set('farmName', farmName);
  }
  const queryString = queryParams.toString();

  const adminLinks = (
    <SidebarMenuItem>
      <Link href={`/farmers?${queryString}`}>
        <SidebarMenuButton
          isActive={isActive('/farmers')}
          icon={<UserSquare />}
        >
          Farmers
        </SidebarMenuButton>
      </Link>
    </SidebarMenuItem>
  );

  const farmerLinks = (
    <>
      <SidebarMenuItem>
        <Link href={`/dashboard?${queryString}`}>
          <SidebarMenuButton
            isActive={isActive('/dashboard')}
            icon={<LayoutDashboard />}
          >
            Dashboard
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <Link href={`/animals?${queryString}`}>
          <SidebarMenuButton
            isActive={isActive('/animals')}
            icon={<Box />}
          >
            My Animals
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
       <SidebarMenuItem>
        <Link href={`/customers?${queryString}`}>
          <SidebarMenuButton
            isActive={isActive('/customers')}
            icon={<Users />}
          >
            Customers
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <Link href={`/payments?${queryString}`}>
          <SidebarMenuButton
            isActive={isActive('/payments')}
            icon={<Receipt />}
          >
            Payments
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
    </>
  );
  
  const farmerOnlyLinks = (
     <>
        <SidebarMenuItem>
            <Link href={`/breeding?${queryString}`}>
              <SidebarMenuButton
                isActive={isActive('/breeding')}
                icon={<Heart />}
              >
                Breeding
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href={`/locations?${queryString}`}>
              <SidebarMenuButton
                isActive={isActive('/locations')}
                icon={<MapPin />}
              >
                Locations
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href={`/breeds?${queryString}`}>
              <SidebarMenuButton
                isActive={isActive('/breeds')}
                icon={<Dna />}
              >
                Breeds
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <Link href={`/marketplace?${queryString}`}>
              <SidebarMenuButton
                isActive={isActive('/marketplace')}
                icon={<ShoppingCart />}
              >
                Marketplace
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <Link href={`/expenses?${queryString}`}>
              <SidebarMenuButton
                isActive={isActive('/expenses')}
                icon={<FileText />}
              >
                Expenses
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href={`/reports?${queryString}`}>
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

  const customerLinks = (
     <>
        <SidebarMenuItem>
        <Link href={`/my-animals?${queryString}`}>
            <SidebarMenuButton
            isActive={isActive('/my-animals')}
            icon={<Box />}
            >
            My Animals
            </SidebarMenuButton>
        </Link>
        </SidebarMenuItem>
        <SidebarMenuItem>
        <Link href={`/marketplace?${queryString}`}>
            <SidebarMenuButton
            isActive={isActive('/marketplace')}
            icon={<ShoppingCart />}
            >
            Marketplace
            </SidebarMenuButton>
        </Link>
        </SidebarMenuItem>
    </>
  );

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <AppLogo className="w-8 h-8 text-primary" />
          <span className="text-lg font-semibold truncate">{farmName || 'Baqra Mandi'}</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {role === 'super_admin' && (
            <>
              {adminLinks}
              {farmerLinks}
            </>
          )}
          {role === 'farmer' && (
            <>
                {farmerLinks}
                {farmerOnlyLinks}
            </>
          )}
          {role === 'customer' && customerLinks}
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
