import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from './UserAvatar';
import { NexoLogo } from './NexoLogo';
import {
  Bell,
  ChevronDown,
  Menu,
  LogIn,
  UserCheck,
  Check,
  Home,
  Search,
  ClipboardList,
  Calendar,
  MessageSquare,
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  User as UserIcon,
} from 'lucide-react';
import { UserRole } from '../../types';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onNavigate: (screen: string) => void;
  onOpenAuthScreen: () => void;
  screenTitle: string;
  activeScreen: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileMenu,
  onNavigate,
  onOpenAuthScreen,
  screenTitle,
  activeScreen,
}) => {
  const { currentUser, switchUser, unreadNotificationCount, appointments } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const demoRoles: { role: UserRole; id: string; label: string; sub: string }[] = [
    { role: 'student', id: 'user_student_1', label: 'Clara Menezes', sub: 'Estudante · 2º Ano A' },
    { role: 'monitor', id: 'user_monitor_1', label: 'Lucas Silva', sub: 'Monitor · Matemática e Física' },
    { role: 'teacher', id: 'user_teacher_1', label: 'Profª. Helena Duarte', sub: 'Professora · Coord. Exatas' },
    { role: 'admin', id: 'user_admin_1', label: 'Coord. Carlos Mendes', sub: 'Administrador · Gestão' },
  ];

  const getRoleLabel = (role?: UserRole) => {
    switch (role) {
      case 'student':
        return 'Estudante';
      case 'monitor':
        return 'Monitor';
      case 'teacher':
        return 'Professor';
      case 'admin':
        return 'Coordenação';
      default:
        return '';
    }
  };

  const getScreenIcon = () => {
    switch (activeScreen) {
      case 'home':
        return Home;
      case 'find_monitors':
        return Search;
      case 'monitor_profile':
        return UserIcon;
      case 'request_tutoring':
        return GraduationCap;
      case 'my_requests':
      case 'monitor_requests':
        return ClipboardList;
      case 'schedule':
        return Calendar;
      case 'coordination':
        return LayoutDashboard;
      case 'users_management':
        return Users;
      case 'disciplines_management':
        return BookOpen;
      case 'messages':
        return MessageSquare;
      case 'notifications':
        return Bell;
      default:
        return Home;
    }
  };

  const ScreenIcon = getScreenIcon();

  const homeTarget =
    currentUser?.role === 'monitor'
      ? 'monitor_requests'
      : currentUser?.role === 'teacher' || currentUser?.role === 'admin'
      ? 'coordination'
      : 'home';

  const pendingMonitorCount =
    currentUser?.role === 'monitor'
      ? appointments.filter(a => a.monitorId === currentUser.id && a.status === 'pending').length
      : 0;

  return (
    <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile menu button + brand or desktop screen icon + title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden">
          <NexoLogo size="sm" variant="dark" />
        </div>

        <div className="hidden lg:flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#EAF3FC] text-[#2878C8] flex items-center justify-center shrink-0">
            <ScreenIcon className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-[#163B65] truncate">
            {screenTitle}
          </span>
        </div>
      </div>

      {/* Right: Quick navigation icons (Início, Agenda, Chat, Notificações) + Profile Dropdown */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate(homeTarget)}
          className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
            activeScreen === homeTarget
              ? 'bg-[#EAF3FC] text-[#2878C8]'
              : 'text-slate-600 hover:text-[#163B65] hover:bg-slate-100'
          }`}
          aria-label="Início"
          title="Início"
        >
          <Home className="w-4 h-4" />
          <span className="hidden xl:inline">Início</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('schedule')}
          className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold relative ${
            activeScreen === 'schedule'
              ? 'bg-[#EAF3FC] text-[#2878C8]'
              : 'text-slate-600 hover:text-[#163B65] hover:bg-slate-100'
          }`}
          aria-label="Agenda"
          title="Minha Agenda"
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden xl:inline">Agenda</span>
          {pendingMonitorCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#2878C8] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
              {pendingMonitorCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
            activeScreen === 'messages'
              ? 'bg-[#EAF3FC] text-[#2878C8]'
              : 'text-slate-600 hover:text-[#163B65] hover:bg-slate-100'
          }`}
          aria-label="Chat"
          title="Chat e Mensagens"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden xl:inline">Chat</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notifications')}
          className={`relative p-2 rounded-xl transition-colors cursor-pointer ${
            activeScreen === 'notifications'
              ? 'bg-[#EAF3FC] text-[#2878C8]'
              : 'text-slate-600 hover:text-[#163B65] hover:bg-[#EAF3FC]'
          }`}
          aria-label="Notificações"
          title="Ver notificações"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationCount > 0 && (
            <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-[#DC4545] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
              {unreadNotificationCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

        {/* Profile & Demo Role Switcher */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2.5 py-1.5 px-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {currentUser && (
              <UserAvatar name={currentUser.name} role={currentUser.role} size="sm" />
            )}
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#163B65] max-w-[140px] truncate">
                {currentUser?.name || 'Visitante'}
              </p>
              <p className="text-[11px] text-[#64748B]">{getRoleLabel(currentUser?.role)}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-[#64748B]">
                  Alternar perfil de acesso
                </p>
              </div>
              <div className="py-1">
                {demoRoles.map(item => {
                  const isCurrent = currentUser?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        switchUser(item.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        isCurrent ? 'bg-[#EAF3FC] text-[#163B65] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate">{item.label}</p>
                        <p className="text-[11px] text-[#64748B] truncate font-normal">{item.sub}</p>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-[#2878C8] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-1 mt-1 px-2 space-y-1">
                {currentUser?.role === 'monitor' && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('monitor_profile');
                    }}
                    className="w-full px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 text-[#2878C8]" />
                    <span>Meu Perfil de Monitor</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAuthScreen();
                  }}
                  className="w-full px-2.5 py-2 text-left text-xs text-[#2878C8] hover:bg-[#EAF3FC] rounded-lg flex items-center gap-2 font-medium cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Tela de Login e Cadastro</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
