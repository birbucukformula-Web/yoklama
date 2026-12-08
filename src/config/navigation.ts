import type { LucideIcon } from "lucide-react";
import {
  Archive,
  ArrowLeft,
  Backpack,
  BarChart3,
  Building2,
  ClipboardCheck,
  FileText,
  Home,
  QrCode,
  ScanLine,
  Settings,
  Shield,
  ShoppingBag,
  UserRound,
  Users,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const memberNavigation: NavItem[] = [
  {
    title: "Ana Sayfa",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "Atölye",
    href: "/workshop",
    icon: Building2,
  },
  {
    title: "QR Yoklama",
    href: "/attendance/scan",
    icon: ScanLine,
  },
  {
    title: "Avatar",
    href: "/avatar",
    icon: UserRound,
  },
  {
    title: "Mağaza",
    href: "/shop",
    icon: ShoppingBag,
  },
  {
    title: "Envanter",
    href: "/inventory",
    icon: Backpack,
  },
  {
    title: "Ayarlar",
    href: "/settings",
    icon: Settings,
  },
];

export const mobileMemberNavigation: NavItem[] = [
  {
    title: "Ana Sayfa",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "Atölye",
    href: "/workshop",
    icon: Building2,
  },
  {
    title: "Mağaza",
    href: "/shop",
    icon: ShoppingBag,
  },
  {
    title: "Ayarlar",
    href: "/settings",
    icon: Settings,
  },
];

export const captainNavigation: NavItem[] = [
  {
    title: "Kaptan Paneli",
    href: "/captain",
    icon: Shield,
    exact: true,
  },
  {
    title: "Üye Yönetimi",
    href: "/captain/members",
    icon: Users,
  },
  {
    title: "Yoklama Kayıtları",
    href: "/captain/attendance",
    icon: ClipboardCheck,
  },
  {
    title: "Haftalık QR",
    href: "/captain/qr",
    icon: QrCode,
  },
  {
    title: "Raporlar",
    href: "/captain/reports",
    icon: BarChart3,
  },
  {
    title: "Rapor Arşivi",
    href: "/captain/reports/archive",
    icon: Archive,
  },
  {
    title: "İşlem Logları",
    href: "/captain/audit-logs",
    icon: FileText,
  },
  {
    title: "Kaptan Ayarları",
    href: "/captain/settings",
    icon: Settings,
  },
];

export const mobileCaptainNavigation: NavItem[] = [
  {
    title: "Kaptan",
    href: "/captain",
    icon: Shield,
    exact: true,
  },
  {
    title: "Üyeler",
    href: "/captain/members",
    icon: Users,
  },
  {
    title: "Yoklama",
    href: "/captain/attendance",
    icon: ClipboardCheck,
  },
  {
    title: "Ayarlar",
    href: "/captain/settings",
    icon: Settings,
  },
];

export const memberReturnNavItem: NavItem = {
  title: "Üye Paneline Dön",
  href: "/dashboard",
  icon: ArrowLeft,
};

export const captainPanelNavItem: NavItem = {
  title: "Kaptan Paneli",
  href: "/captain",
  icon: Shield,
};

export const departmentWorkspaceNavItem: NavItem = {
  title: "Departmanım",
  href: "/department",
  icon: Users,
};

export function isNavItemActive(
  pathname: string,
  item: NavItem,
  allItems: NavItem[]
): boolean {
  if (pathname === item.href) {
    return true;
  }

  if (item.exact) {
    return false;
  }

  if (!pathname.startsWith(`${item.href}/`)) {
    return false;
  }

  const hasMoreSpecificMatch = allItems.some(
    (other) =>
      other.href !== item.href &&
      other.href.length > item.href.length &&
      (pathname === other.href || pathname.startsWith(`${other.href}/`))
  );

  return !hasMoreSpecificMatch;
}

export function getPageTitle(
  pathname: string,
  items: NavItem[],
  fallback: string
): string {
  const activeItem = items.find((item) =>
    isNavItemActive(pathname, item, items)
  );
  return activeItem?.title ?? fallback;
}
