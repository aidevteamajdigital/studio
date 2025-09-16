"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { LineChart, FileUp, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export function MainNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const pathname = usePathname();

  const menuItems = [
    {
      href: "/dashboard/demo/demo",
      label: "Dashboard",
      icon: <LineChart />,
    },
    {
      href: "/dashboard/imports",
      label: "Imports",
      icon: <FileUp />,
    },
    {
      href: "/dashboard/reports/sample-report",
      label: "Reports",
      icon: <FileText />,
    },
  ];

  return (
    <nav className={cn("flex flex-col gap-2 p-2", className)} {...props}>
      <SidebarMenu>
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith(item.href)}
              tooltip={item.label}
            >
              <Link href={item.href}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </nav>
  );
}
