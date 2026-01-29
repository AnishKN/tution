import { Outlet } from "react-router-dom";
import { AdminSidebar } from "@/components/admin/Sidebar";
import AdminHeader from "@/components/admin/Header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <AdminHeader />
        <div>
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}