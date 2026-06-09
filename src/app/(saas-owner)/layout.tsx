"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarProvider, SidebarTrigger, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import { LayoutDashboard, Store, CreditCard, Settings, LogOut, Loader2 } from "lucide-react"
import Link from 'next/link';
import { getMe, isLoggedIn, adminLogout } from "@/lib/api";

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    
    const fetchUser = async () => {
      try {
        const res = await getMe();
        if (res.success) {
          setUser(res.data);
        } else if (res.status === 401 || res.status === 403) {
          // Only logout on actual auth failures, not server errors
          adminLogout();
          router.replace("/login");
        } else {
          // Server error (500 etc.) — keep the session, just show fallback
          console.warn("getMe failed with status", res.status, res.message);
          setUser({ email: "Admin" });
        }
      } catch {
        // Network error — don't nuke the session
        console.warn("getMe network error — keeping session");
        setUser({ email: "Admin" });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = () => {
    adminLogout();
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  const menuItems = [
    { label: "Global Dashboard", icon: LayoutDashboard, href: "/" },
    { label: "Tenants (Shops)", icon: Store, href: "/shops" },
    { label: "Subscriptions", icon: CreditCard, href: "/subscriptions" },
    { label: "Platform Settings", icon: Settings, href: "/settings" },
  ];

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-slate-200">
        <SidebarHeader className="h-20 flex flex-col justify-center items-center px-4 border-b border-sidebar-border bg-slate-50">
            <h1 className="text-2xl font-black tracking-tighter text-blue-700 select-none">TAPER<span className="text-slate-800">HQ</span></h1>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">SaaS Administrator</span>
        </SidebarHeader>
        <SidebarContent className="bg-slate-50 flex flex-col h-full">
          <SidebarMenu className="mt-4 px-2 space-y-1 flex-1">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton 
                  tooltip={item.label} 
                  render={<Link href={item.href} />}
                  isActive={pathname === item.href}
                  className={pathname === item.href ? "bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800" : ""}
                >
                  <item.icon className={`w-4 h-4 mr-2 ${pathname === item.href ? "text-blue-600" : "text-slate-500"}`} />
                  <span className="font-medium">{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          
          <div className="p-4 border-t border-slate-200">
             <button 
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
             >
               <LogOut className="w-4 h-4" />
               Sign Out
             </button>
          </div>
        </SidebarContent>
      </Sidebar>
      <main className="flex-1 overflow-auto bg-white flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
            <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-md transition-colors" />
            <div className="ml-auto text-sm font-bold text-slate-600 px-4 py-1.5 bg-slate-100 rounded-full border border-slate-200">
              {user?.email || "Admin"}
            </div>
        </div>
        <div className="p-8 h-full bg-slate-50/50">
          {children}
        </div>
      </main>
    </SidebarProvider>
  )
}
