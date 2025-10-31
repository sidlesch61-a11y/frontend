"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Settings,
  Hospital,
  Stethoscope,
  ClipboardList,
  DollarSign,
  Receipt,
  FileCode,
  Clock,
  Zap,
  Package,
  BarChart3,
  Shield,
  Building2,
  UserCheck,
  Activity,
  Heart,
  Pill,
  Microscope,
  TrendingUp,
  CreditCard,
  FileSpreadsheet,
  Database,
  UserCog,
  Bell,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

// Define user roles and their permissions
const ROLES = {
  ADMIN: 'admin',
  SECRETARY: 'secretary', 
  DOCTOR: 'doctor',
  PATIENT: 'patient'
} as const;

// Role-based menu items configuration
const getMenuItemsByRole = (role: string, activeModules: string[]) => {
  const baseItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      url: "/",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR, ROLES.PATIENT],
      module: null,
    },
  ];

  const patientItems = [
    {
      title: "Meus Agendamentos",
      icon: Calendar,
      url: "/portal/appointments",
      roles: [ROLES.PATIENT],
      module: null,
    },
    {
      title: "Minhas Consultas",
      icon: FileText,
      url: "/portal/consultations",
      roles: [ROLES.PATIENT],
      module: null,
    },
    {
      title: "Meu Perfil",
      icon: UserCheck,
      url: "/portal/profile",
      roles: [ROLES.PATIENT],
      module: null,
    },
  ];

  const doctorItems = [
    {
      title: "Agenda do Dia",
      icon: Calendar,
      url: "/medico/agenda",
      roles: [ROLES.DOCTOR],
      module: "appointments",
    },
    {
      title: "Atendimentos",
      icon: Stethoscope,
      url: "/medico/atendimentos",
      roles: [ROLES.DOCTOR],
      module: "clinical",
    },
    {
      title: "Prontuários",
      icon: FileText,
      url: "/medico/prontuarios",
      roles: [ROLES.DOCTOR],
      module: "clinical",
    },
    {
      title: "Prescrições",
      icon: ClipboardList,
      url: "/medico/prescricoes",
      roles: [ROLES.DOCTOR],
      module: "clinical",
    },
    {
      title: "Exames",
      icon: Microscope,
      url: "/medico/exames",
      roles: [ROLES.DOCTOR],
      module: "clinical",
    },
  ];

  const secretaryItems = [
    {
      title: "Pacientes",
      icon: Users,
      url: "/secretaria/pacientes",
      roles: [ROLES.SECRETARY],
      module: "patients",
    },
    {
      title: "Agendamentos",
      icon: Calendar,
      url: "/secretaria/agendamentos",
      roles: [ROLES.SECRETARY],
      module: "appointments",
    },
    {
      title: "Recepção",
      icon: UserCheck,
      url: "/secretaria/recepcao",
      roles: [ROLES.SECRETARY],
      module: "appointments",
    },
    {
      title: "Cadastros",
      icon: Database,
      url: "/secretaria/cadastros",
      roles: [ROLES.SECRETARY],
      module: "patients",
    },
    {
      title: "Consultas",
      icon: FileText,
      url: "/secretaria/consultas",
      roles: [ROLES.SECRETARY],
      module: "clinical",
    },
    {
      title: "Médicos",
      icon: Stethoscope,
      url: "/secretaria/medicos",
      roles: [ROLES.SECRETARY],
      module: null, // Always available
    },
  ];

  const adminItems = [
    {
      title: "Usuários",
      icon: UserCog,
      url: "/admin/usuarios",
      roles: [ROLES.ADMIN],
      module: null,
    },
    {
      title: "Gestão de Clínicas",
      icon: Building2,
      url: "/admin/clinics",
      roles: [ROLES.ADMIN],
      module: null,
    },
    {
      title: "Configurações do Sistema",
      icon: Settings,
      url: "/admin/settings",
      roles: [ROLES.ADMIN],
      module: null,
    },
    {
      title: "Logs do Sistema",
      icon: Activity,
      url: "/admin/logs",
      roles: [ROLES.ADMIN],
      module: null,
    },
  ];

  const sharedItems = [
    {
      title: "Procedimentos",
      icon: Stethoscope,
      url: "/procedimentos",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR],
      module: "procedures",
    },
    {
      title: "Estoque",
      icon: Package,
      url: "/estoque",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "stock",
    },
    {
      title: "Relatórios",
      icon: BarChart3,
      url: "/relatorios",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR],
      module: "bi",
    },
    {
      title: "Relatórios Clínicos",
      icon: Activity,
      url: "/relatorios/clinico",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR],
      module: "bi",
    },
    {
      title: "Relatórios Financeiros",
      icon: TrendingUp,
      url: "/relatorios/financeiro",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "bi",
    },
    {
      title: "Relatórios Operacionais",
      icon: Clock,
      url: "/relatorios/operacional",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR],
      module: "bi",
    },
    {
      title: "Construtor de Relatórios",
      icon: FileSpreadsheet,
      url: "/relatorios/custom",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "bi",
    },
    {
      title: "Notificações",
      icon: Bell,
      url: "/notificacoes",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR, ROLES.PATIENT],
      module: null,
    },
  ];

  // Combine all items based on role
  let allItems = [...baseItems];
  
  if (role === ROLES.PATIENT) {
    allItems = [...allItems, ...patientItems];
  } else if (role === ROLES.DOCTOR) {
    allItems = [...allItems, ...doctorItems, ...sharedItems];
  } else if (role === ROLES.SECRETARY) {
    allItems = [...allItems, ...secretaryItems, ...sharedItems];
  } else if (role === ROLES.ADMIN) {
    allItems = [...allItems, ...adminItems, ...sharedItems];
  }

  // Filter by active modules - be more lenient for core role functionality
  return allItems.filter(item => {
    if (!item.module) return true;
    
    // If no modules are configured, show core functionality for the role
    if (activeModules.length === 0) {
      // For core role items, always show them even without module configuration
      const coreModules = ['patients', 'appointments', 'clinical'];
      if (coreModules.includes(item.module)) {
        return true;
      }
    }
    
    return activeModules.includes(item.module);
  });
};

// Financial items for admin and secretary roles
const getFinancialItems = (role: string, activeModules: string[]) => {
  const financialItems = [
    {
      title: "Faturamento",
      icon: Receipt,
      url: "/financeiro/faturamento",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "financial",
    },
    {
      title: "Itens de Serviço",
      icon: DollarSign,
      url: "/financeiro/servicos",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "financial",
    },
    {
      title: "Códigos TUSS",
      icon: FileCode,
      url: "/financeiro/tuss-codes",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "financial",
    },
    {
      title: "Validador TISS",
      icon: FileCode,
      url: "/financeiro/tiss-validator",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "tiss",
    },
    {
      title: "Histórico TISS",
      icon: Clock,
      url: "/financeiro/tiss-history",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "tiss",
    },
    {
      title: "Templates TISS",
      icon: FileCode,
      url: "/financeiro/tiss-templates",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "tiss",
    },
    {
      title: "Automação TISS",
      icon: Zap,
      url: "/financeiro/tiss-automation",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "tiss",
    },
    {
      title: "Configurações TISS",
      icon: Settings,
      url: "/financeiro/tiss-config",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "tiss",
    },
    {
      title: "Relatórios Financeiros",
      icon: TrendingUp,
      url: "/financeiro/relatorios",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "financial",
    },
    {
      title: "Pagamentos",
      icon: CreditCard,
      url: "/financeiro/pagamentos",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: "financial",
    },
    {
      title: "Faturamento Básico",
      icon: Receipt,
      url: "/financeiro/basico",
      roles: [ROLES.ADMIN, ROLES.SECRETARY],
      module: null, // Always available for basic functionality
    },
  ];

  return financialItems.filter(item => {
    if (!item.roles.includes(role)) return false;
    if (!item.module) return true;
    
    // If no modules are configured, show basic financial items
    if (activeModules.length === 0) {
      const basicFinancialModules = ['financial'];
      if (basicFinancialModules.includes(item.module)) {
        return true;
      }
    }
    
    return activeModules.includes(item.module);
  });
};

// Settings items
const getSettingsItems = (role: string) => {
  const baseSettings = [
    {
      title: "Configurações",
      icon: Settings,
      url: "/settings",
      roles: [ROLES.ADMIN, ROLES.SECRETARY, ROLES.DOCTOR, ROLES.PATIENT],
    },
  ];

  const adminSettings = [
    {
      title: "Configurações do Sistema",
      icon: Shield,
      url: "/admin/settings",
      roles: [ROLES.ADMIN],
    },
  ];

  let settings = [...baseSettings];
  if (role === ROLES.ADMIN) {
    settings = [...settings, ...adminSettings];
  }

  return settings.filter(item => item.roles.includes(role));
};

export function AppSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  
  if (!user) {
    return null; // Don't render sidebar if user is not authenticated
  }
  
  // Get active modules from user's clinic
  const activeModules = user?.clinic?.active_modules || [];
  
  // Get menu items based on user role
  // Build allowed items and deduplicate by URL
  const menuItemsRaw = getMenuItemsByRole(user.role, activeModules)
    .filter((i: any) => i.roles?.includes(user.role));
  const menuItemsMap = new Map<string, any>();
  for (const item of menuItemsRaw) {
    if (!menuItemsMap.has(item.url)) menuItemsMap.set(item.url, item);
  }
  const menuItems = Array.from(menuItemsMap.values());
  const financialItems = getFinancialItems(user.role, activeModules);
  const settingsItems = getSettingsItems(user.role);
  
  // Get role display name
  const getRoleDisplayName = (role: string) => {
    const roleNames = {
      [ROLES.ADMIN]: 'Administrador',
      [ROLES.SECRETARY]: 'Secretária',
      [ROLES.DOCTOR]: 'Médico',
      [ROLES.PATIENT]: 'Paciente'
    };
    return roleNames[role as keyof typeof roleNames] || role;
  };
  
  const renderItem = (item: any) => {
    const active = pathname === item.url;
    const Icon = item.icon;
    return (
      <SidebarMenuItem key={item.title}>
        <SidebarMenuButton asChild className={active ? "bg-primary/10 text-primary font-semibold" : ""}>
          <Link href={item.url} className="flex items-center gap-2">
            <Icon className={active ? "h-5 w-5 text-primary" : "h-5 w-5 text-muted-foreground"} />
            <span>{item.title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const [openSecretaria, setOpenSecretaria] = React.useState(true);
  const [openMedico, setOpenMedico] = React.useState(true);
  const [openFinanceiro, setOpenFinanceiro] = React.useState(true);

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <Image
            src={"/Logo/Prontivus Horizontal Transparents.png"}
            alt="Prontivus"
            width={150}
            height={28}
            priority
            style={{ height: 28, width: "auto" }}
          />
          <div className="ml-1">
            <div className="text-xs text-muted-foreground">
              {getRoleDisplayName(user.role)}
            </div>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {/* Secretaria */}
        {user.role === ROLES.SECRETARY || user.role === ROLES.ADMIN ? (
          <SidebarGroup>
            <SidebarGroupLabel>
              <button onClick={() => setOpenSecretaria(v => !v)} className="w-full text-left">Secretaria</button>
            </SidebarGroupLabel>
            {openSecretaria && (
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.filter(m => m.url?.startsWith('/secretaria')).map(renderItem)}
                </SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        ) : null}

        {/* Médico */}
        {user.role === ROLES.DOCTOR || user.role === ROLES.ADMIN ? (
          <SidebarGroup>
            <SidebarGroupLabel>
              <button onClick={() => setOpenMedico(v => !v)} className="w-full text-left">Médico</button>
            </SidebarGroupLabel>
            {openMedico && (
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.filter(m => m.url?.startsWith('/medico')).map(renderItem)}
                </SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        ) : null}
        
        {/* Financial Menu - Only for Admin and Secretary */}
        {financialItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>
              <button onClick={() => setOpenFinanceiro(v => !v)} className="w-full text-left">Financeiro</button>
            </SidebarGroupLabel>
            {openFinanceiro && (
              <SidebarGroupContent>
                <SidebarMenu>
                  {financialItems.map(renderItem)}
                </SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        )}
        
        {/* Geral (itens fora de grupos específicos) */}
        {menuItems.filter(m => !m.url?.startsWith('/secretaria') && !m.url?.startsWith('/medico') && !m.url?.startsWith('/financeiro')).length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Geral</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.filter(m => !m.url?.startsWith('/secretaria') && !m.url?.startsWith('/medico') && !m.url?.startsWith('/financeiro')).map(renderItem)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Settings Menu */}
        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="border-t p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            <div className="font-medium">{user.first_name} {user.last_name}</div>
            <div className="text-xs">{user.username}</div>
          </div>
          <button
            onClick={async () => {
              if (confirm('Deseja sair da aplicação?')) {
                try {
                  // Clear any persisted tokens if present
                  if (typeof window !== 'undefined') {
                    localStorage.removeItem('prontivus_access_token');
                    localStorage.removeItem('refresh_token');
                  }
                  await logout();
                  router.push('/login');
                } catch (e) {
                  router.push('/login');
                }
              }
            }}
            className="text-xs px-3 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 transition"
          >
            Sair
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

