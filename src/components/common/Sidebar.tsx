import React from 'react';
import { useApp } from '../../context/AppContext';
import { NexoLogo } from './NexoLogo';
import {
  Home,
  Search,
  ClipboardList,
  Calendar,
  MessageSquare,
  Bell,
  User as UserIcon,
  LayoutDashboard,
  Users,
  BookOpen,
  LogOut,
  X,
} from 'lucide-react';

export type NavItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
};

interface SidebarProps {
  activeScreen: string;
  onNavigate: (screen: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeScreen,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  const { currentUser, unreadNotificationCount, appointments } = useApp();

  const pendingMonitorRequests =
    currentUser?.role === 'monitor'
      ? appointments.filter(a => a.monitorId === currentUser.id && a.status === 'pending').length
      : 0;

  const getNavItems = (): NavItem[] => {
    const role = currentUser?.role || 'student';

    if (role === 'student') {
      return [
        { id: 'home', label: 'Início', icon: Home },
        { id: 'find_monitors', label: 'Encontrar monitores', icon: Search },
        { id: 'my_requests', label: 'Minhas solicitações', icon: ClipboardList },
        { id: 'schedule', label: 'Agenda', icon: Calendar },
        { id: 'messages', label: 'Mensagens', icon: MessageSquare },
        { id: 'notifications', label: 'Notificações', icon: Bell, badge: unreadNotificationCount },
      ];
    }

    if (role === 'monitor') {
      return [
        { id: 'monitor_requests', label: 'Solicitações', icon: ClipboardList, badge: pendingMonitorRequests },
        { id: 'schedule', label: 'Agenda', icon: Calendar },
        { id: 'monitor_profile', label: 'Meu perfil', icon: UserIcon },
        { id: 'messages', label: 'Mensagens', icon: MessageSquare },
        { id: 'notifications', label: 'Notificações', icon: Bell, badge: unreadNotificationCount },
      ];
    }

    if (role === 'teacher') {
      return [
        { id: 'coordination', label: 'Painel de coordenação', icon: LayoutDashboard },
        { id: 'find_monitors', label: 'Monitores ativos', icon: Search },
        { id: 'schedule', label: 'Agenda geral', icon: Calendar },
        { id: 'messages', label: 'Mensagens', icon: MessageSquare },
        { id: 'notifications', label: 'Notificações', icon: Bell, badge: unreadNotificationCount },
      ];
    }

    // admin
    return [
      { id: 'coordination', label: 'Painel de coordenação', icon: LayoutDashboard },
      { id: 'users_management', label: 'Gerenciar usuários', icon: Users },
      { id: 'disciplines_management', label: 'Disciplinas', icon: BookOpen },
      { id: 'schedule', label: 'Agenda geral', icon: Calendar },
      { id: 'notifications', label: 'Notificações', icon: Bell, badge: unreadNotificationCount },
      { id: 'messages', label: 'Mensagens', icon: MessageSquare },
    ];
  };

  const navItems = getNavItems();

  const handleSelect = (id: string) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#163B65] text-white w-64 select-none">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          onClick={() => handleSelect(navItems[0]?.id || 'home')}
          className="focus:outline-none cursor-pointer"
        >
          <NexoLogo size="md" variant="light" />
        </button>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Menu principal">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#2878C8] text-white shadow-xs'
                  : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums shrink-0 ${
                    isActive ? 'bg-white text-[#163B65]' : 'bg-[#DC4545] text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom logout / exit */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          onClick={() => {
            onCloseMobile();
            onLogout();
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-blue-100/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:flex lg:shrink-0 lg:sticky lg:top-0 lg:h-screen shadow-sm z-30">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
