import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  Info,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  CheckCheck,
} from 'lucide-react';
import { NotificationItem } from '../../types';

interface NotificationsViewProps {
  onNavigate?: (screen: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ onNavigate }) => {
  const {
    currentUser,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useApp();

  const myNotifications = currentUser
    ? notifications.filter(n => n.userId === currentUser.id)
    : [];

  const unreadCount = myNotifications.filter(n => !n.read).length;

  const getNotifVisual = (type: NotificationItem['type']) => {
    switch (type) {
      case 'request_confirmed':
      case 'request_created':
        return {
          icon: Info,
          iconBg: 'bg-[#EAF3FC] text-[#2878C8]',
        };
      case 'reminder':
        return {
          icon: AlertTriangle,
          iconBg: 'bg-amber-50 text-amber-600',
        };
      case 'session_completed':
        return {
          icon: CheckCircle2,
          iconBg: 'bg-emerald-50 text-[#16A36A]',
        };
      case 'request_rejected':
      case 'request_cancelled':
        return {
          icon: XCircle,
          iconBg: 'bg-red-50 text-[#DC4545]',
        };
      default:
        return {
          icon: Bell,
          iconBg: 'bg-slate-100 text-[#163B65]',
        };
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#2878C8]" />
            <span>Notificações</span>
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Confirmações, recusas, lembretes e atualizações dos seus atendimentos.
          </p>
        </div>
      </div>

      {/* Notifications List */}
      {myNotifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 shadow-xs">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-[#163B65]">Tudo em dia por aqui.</p>
          <p className="text-xs text-[#64748B]">
            Você receberá avisos sobre confirmações de horário e mensagens neste painel.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
            {myNotifications.map(n => {
              const visual = getNotifVisual(n.type);
              const Icon = visual.icon;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationAsRead(n.id);
                    if (onNavigate && n.relatedRequestId) {
                      onNavigate(currentUser?.role === 'monitor' ? 'monitor_requests' : 'schedule');
                    }
                  }}
                  className={`w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left transition-colors cursor-pointer ${
                    n.read ? 'bg-white hover:bg-slate-50' : 'bg-[#EAF3FC]/45 hover:bg-[#EAF3FC]/70'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${visual.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#163B65]">{n.title}</p>
                        {!n.read && (
                          <span className="text-[10px] font-bold text-[#2878C8] bg-[#EAF3FC] px-2 py-0.5 rounded">
                            Nova
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B] leading-relaxed">{n.message}</p>
                    </div>
                  </div>

                  <span className="text-[11px] text-[#64748B] whitespace-nowrap shrink-0 tabular-nums">
                    {n.createdAt}
                  </span>
                </button>
              );
            })}
          </div>

          {unreadCount > 0 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={markAllNotificationsAsRead}
                className="text-xs font-semibold text-[#2878C8] hover:underline flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Marcar todas como lidas</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
