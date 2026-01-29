import * as React from "react"
import { GalleryVerticalEnd } from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/auth.store"
import { NavLink, useLocation } from "react-router-dom"

export const adminSidebarData = [
    {
        title: "Dashboard",
        url: "/app/admin/dashboard",
        items: [
            { title: "Tution Centers", url: "/app/admin/tution-centers" },
            { title: "Students", url: "/app/admin/students" },
        ],
    },
    {
        title: "Utilities",
        url: "/admin/utilities",
        items: [
            { title: "Generate User ID", url: "/admin/generate-userid" },
            { title: "Generate Password", url: "/admin/generate-password" },
        ],
    },
];

export function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user } = useAuthStore()
    const location = useLocation()

    const navData =
        user?.role === "ADMIN" ? adminSidebarData : []

    return (
        <Sidebar {...props} collapsible="offcanvas">
            <SidebarHeader className="bg-white">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <a href="/admin">
                                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                                    <GalleryVerticalEnd className="size-4" />
                                </div>
                                <div className="flex flex-col gap-0.5 leading-none">
                                    <span className="font-medium">TCMS</span>
                                    <span className="text-xs">Admin Panel</span>
                                </div>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="bg-white">
                <SidebarGroup>
                    <SidebarMenu>
                        {navData.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild>
                                    <NavLink to={item.url}>
                                        {item.title}
                                    </NavLink>
                                </SidebarMenuButton>

                                {item.items?.length ? (
                                    <SidebarMenuSub>
                                        {item.items.map((sub) => (
                                            <SidebarMenuSubItem key={sub.title}>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={location.pathname === sub.url}
                                                >

                                                    <NavLink to={sub.url}>
                                                        {sub.title}
                                                    </NavLink>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        ))}
                                    </SidebarMenuSub>
                                ) : null}
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarRail />
        </Sidebar>
    )
}
