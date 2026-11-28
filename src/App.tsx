import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/common/Sidebar';
import { TopBar } from './components/common/TopBar';
import { AuthScreen } from './components/auth/AuthScreen';
import { StudentHome } from './components/student/StudentHome';
import { FindMonitors } from './components/student/FindMonitors';
import { RequestTutoringView } from './components/student/RequestTutoringView';
import { MonitorProfileView } from './components/shared/MonitorProfileView';
import { ScheduleView } from './components/shared/ScheduleView';
import { MonitorRequestsView } from './components/monitor/MonitorRequestsView';
import { CoordinationDashboard } from './components/coordination/CoordinationDashboard';
import { UsersManagementView } from './components/admin/UsersManagementView';
import { ChatView } from './components/chat/ChatView';
import { NotificationsView } from './components/notifications/NotificationsView';
import { CheckCircle2 } from 'lucide-react';

const MainShell: React.FC = () => {
  const { currentUser, logoutUser } = useApp();

  const [activeScreen, setActiveScreen] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthOverlay, setShowAuthOverlay] = useState(false);

  // Navigation context parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonitorId, setSelectedMonitorId] = useState<string>('user_monitor_1');
  const [preselectedSlotId, setPreselectedSlotId] = useState<string | undefined>(undefined);
  const [previousScreen, setPreviousScreen] = useState<string>('find_monitors');
  const [chatTargetId, setChatTargetId] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Reset default landing screen whenever the active user role changes
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'student') {
      setActiveScreen('home');
    } else if (currentUser.role === 'monitor') {
      setActiveScreen('monitor_requests');
    } else if (currentUser.role === 'teacher' || currentUser.role === 'admin') {
      setActiveScreen('coordination');
    }
  }, [currentUser?.id, currentUser?.role]);

  // If no user is authenticated or user explicitly opened Auth screen
  if (!currentUser || showAuthOverlay) {
    return (
      <AuthScreen
        onSuccess={() => {
          setShowAuthOverlay(false);
        }}
        onCancel={currentUser ? () => setShowAuthOverlay(false) : undefined}
      />
    );
  }

  const getScreenTitle = () => {
    switch (activeScreen) {
      case 'home':
        return 'Início';
      case 'find_monitors':
        return 'Encontrar monitores';
      case 'monitor_profile':
        return currentUser.id === selectedMonitorId ? 'Meu perfil' : 'Perfil do monitor';
      case 'request_tutoring':
        return 'Solicitar monitoria';
      case 'my_requests':
        return 'Minhas solicitações';
      case 'schedule':
        return 'Minha agenda';
      case 'monitor_requests':
        return 'Solicitações recebidas';
      case 'coordination':
        return 'Painel de coordenação';
      case 'users_management':
        return 'Gerenciar usuários';
      case 'disciplines_management':
        return 'Disciplinas';
      case 'messages':
        return 'Chat';
      case 'notifications':
        return 'Notificações';
      default:
        return 'NEXO';
    }
  };

  const handleViewMonitorProfile = (monitorId: string) => {
    setPreviousScreen(activeScreen);
    setSelectedMonitorId(monitorId);
    setActiveScreen('monitor_profile');
  };

  const handleRequestMonitor = (monitorId: string, slotId?: string) => {
    setPreviousScreen(activeScreen);
    setSelectedMonitorId(monitorId);
    setPreselectedSlotId(slotId);
    setActiveScreen('request_tutoring');
  };

  const handleOpenChatWith = (userId: string) => {
    setChatTargetId(userId);
    setActiveScreen('messages');
  };

  const handleNavigate = (screen: string) => {
    if (screen === 'monitor_profile' && currentUser.role === 'monitor') {
      setSelectedMonitorId(currentUser.id);
    }
    setActiveScreen(screen);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800">
      {/* Persistent Left Sidebar (#163B65) */}
      <Sidebar
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={() => {
          logoutUser();
          setShowAuthOverlay(true);
        }}
      />

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          onOpenAuthScreen={() => setShowAuthOverlay(true)}
          screenTitle={getScreenTitle()}
          activeScreen={activeScreen}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {toastMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#16A36A] text-xs font-semibold flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toastMessage}</span>
              </div>
              <button
                onClick={() => setToastMessage(null)}
                className="text-emerald-800 hover:underline cursor-pointer"
              >
                Fechar
              </button>
            </div>
          )}

          {activeScreen === 'home' && (
            <StudentHome
              onSearchSubmit={query => {
                setSearchQuery(query);
                setActiveScreen('find_monitors');
              }}
              onNavigate={handleNavigate}
              onViewMonitorProfile={handleViewMonitorProfile}
              onRequestMonitor={id => handleRequestMonitor(id)}
            />
          )}

          {activeScreen === 'find_monitors' && (
            <FindMonitors
              initialSearch={searchQuery}
              onViewMonitorProfile={handleViewMonitorProfile}
              onRequestMonitor={id => handleRequestMonitor(id)}
            />
          )}

          {activeScreen === 'monitor_profile' && (
            <MonitorProfileView
              monitorId={
                currentUser.role === 'monitor' && selectedMonitorId === currentUser.id
                  ? currentUser.id
                  : selectedMonitorId
              }
              onBack={
                currentUser.role === 'monitor' && selectedMonitorId === currentUser.id
                  ? undefined
                  : () => setActiveScreen(previousScreen || 'find_monitors')
              }
              onRequestTutoring={
                currentUser.role === 'student'
                  ? (id, slotId) => handleRequestMonitor(id, slotId)
                  : undefined
              }
              onOpenChat={handleOpenChatWith}
            />
          )}

          {activeScreen === 'request_tutoring' && (
            <RequestTutoringView
              monitorId={selectedMonitorId}
              preselectedSlotId={preselectedSlotId}
              onBack={() => setActiveScreen(previousScreen || 'find_monitors')}
              onSuccess={() => {
                setToastMessage(
                  'Solicitação enviada com sucesso! Acompanhe a confirmação do monitor em sua agenda.'
                );
                setActiveScreen('my_requests');
                setTimeout(() => setToastMessage(null), 5000);
              }}
            />
          )}

          {(activeScreen === 'schedule' || activeScreen === 'my_requests') && (
            <ScheduleView
              mode={activeScreen === 'my_requests' ? 'my_requests' : 'schedule'}
              onOpenChatWith={handleOpenChatWith}
              onFindMonitors={() => setActiveScreen('find_monitors')}
            />
          )}

          {activeScreen === 'monitor_requests' && (
            <MonitorRequestsView onOpenChatWith={handleOpenChatWith} />
          )}

          {activeScreen === 'coordination' && (
            <CoordinationDashboard onNavigate={handleNavigate} />
          )}

          {activeScreen === 'users_management' && <UsersManagementView mode="users" />}

          {activeScreen === 'disciplines_management' && (
            <UsersManagementView mode="disciplines" />
          )}

          {activeScreen === 'messages' && (
            <ChatView
              initialTargetUserId={chatTargetId}
              onViewMonitorProfile={handleViewMonitorProfile}
              onRequestTutoring={
                currentUser.role === 'student'
                  ? id => handleRequestMonitor(id)
                  : undefined
              }
            />
          )}

          {activeScreen === 'notifications' && (
            <NotificationsView onNavigate={handleNavigate} />
          )}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
