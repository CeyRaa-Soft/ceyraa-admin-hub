"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Boxes,
  Truck,
  Users,
  ShoppingBag,
  Layers,
  Bot,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { buildBotSsoUrl } from "@/lib/auth";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/collections", label: "Collections", icon: Layers },
  { href: "/supplier-orders", label: "Supplier Orders", icon: Truck },
  { href: "/customer-orders", label: "Customer Orders", icon: ShoppingBag },
  { href: "/suppliers", label: "Suppliers", icon: Users },
];

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SidebarGroup>
      <SidebarMenu>
        {links.map((link) => {
          const isActive =
            pathname === link.href ||
            (link.href !== "/dashboard" && pathname.startsWith(link.href));

          return (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton asChild isActive={isActive}>
                <Link href={link.href} onClick={() => router.push(link.href)}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}

        <SidebarMenuItem className="mt-3 pt-3 border-t">
          <SidebarMenuButton
            onClick={() => {
              window.open(buildBotSsoUrl("/inbox"), "_blank", "noopener");
            }}
          >
            <Bot />
            <span className="flex-1">Cey-Bot Sales AI</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-60" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
