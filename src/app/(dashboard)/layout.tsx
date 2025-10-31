"use client";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useRequireAuth } from "@/contexts";
import { usePermissions } from "@/hooks/usePermissions";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon, Shield, Stethoscope, Users, UserCheck } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useRequireAuth();
  const { getRoleDisplayName, isAdmin, isSecretary, isDoctor, isPatient } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1 flex flex-col">
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center gap-4 px-6">
              <SidebarTrigger />
              <div className="flex-1 text-xs text-muted-foreground">Prontivus — Cuidado inteligente</div>
              <div className="flex items-center gap-4">
                {/* User info */}
                <div className="flex items-center gap-2">
                  {/* Role icon */}
                  {isAdmin() && <Shield className="h-4 w-4 text-red-500" />}
                  {isSecretary() && <Users className="h-4 w-4 text-blue-500" />}
                  {isDoctor() && <Stethoscope className="h-4 w-4 text-green-500" />}
                  {isPatient() && <UserCheck className="h-4 w-4 text-purple-500" />}
                  
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {getRoleDisplayName()}
                    </span>
                  </div>
                </div>
                
                {/* Logout button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => logout()}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </header>
          <div className="flex-1 p-6">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

