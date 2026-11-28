import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AppointmentRequest, AttendanceStatus } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
} from 'lucide-react';

interface ScheduleViewProps {
  mode: 'schedule' | 'my_requests';
  onOpenChatWith: (userId: string) => void;
  onFindMonitors?: () => void;
}

const formatScheduleDate = (dateStr: string, startTime: string): string => {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  if (dateStr === todayIso) {
    return `Hoje · ${startTime}`;
  }
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return `${dateStr} · ${startTime}`;
  }
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const wd = weekdays[parsed.getDay()];
  const [, mm, dd] = dateStr.split('-');
  return `${wd}, ${dd}/${mm} · ${startTime}`;
};

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  mode,
  onOpenChatWith,
  onFindMonitors,
}) => {
  const { currentUser, appointments, updateAppointmentStatus, markAttendance } = useApp();

  const [activeFilter, setActiveFilter] = useState<'upcoming' | 'pending' | 'completed'>(
    mode === 'my_requests' ? 'pending' : 'upcoming'
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Monitor completion modal state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceStatus>('present');
  const [completionNotes, setCompletionNotes] = useState('');

  // Reset active filter and open state when switching between Agenda and Minhas Solicitações
  useEffect(() => {
    setActiveFilter(mode === 'my_requests' ? 'pending' : 'upcoming');
    setExpandedId(null);
    setConfirmCancelId(null);
    setCompletingId(null);
  }, [mode]);

  // Filter appointments relevant to the logged-in user
  const myAppointments = appointments.filter(app => {
    if (currentUser?.role === 'student') return app.studentId === currentUser.id;
    if (currentUser?.role === 'monitor') return app.monitorId === currentUser.id;
    return true; // teacher / admin sees all
  });

  const upcomingList = myAppointments.filter(
    a => a.status === 'confirmed' || a.status === 'pending'
  );
  const pendingList = myAppointments.filter(a => a.status === 'pending');
  const completedList = myAppointments.filter(
    a => a.status === 'completed' || a.status === 'cancelled' || a.status === 'rejected'
  );

  const displayedList: AppointmentRequest[] =
    activeFilter === 'upcoming'
      ? upcomingList
      : activeFilter === 'pending'
      ? pendingList
      : completedList;

  const getStatusMeta = (status: AppointmentRequest['status']) => {
    switch (status) {
      case 'confirmed':
        return { label: 'Confirmado', dot: 'bg-[#16A36A]', badge: 'bg-emerald-50 text-[#16A36A]' };
      case 'pending':
        return { label: 'Pendente', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700' };
      case 'completed':
        return { label: 'Concluído', dot: 'bg-[#2878C8]', badge: 'bg-[#EAF3FC] text-[#163B65]' };
      case 'cancelled':
        return { label: 'Cancelado', dot: 'bg-slate-400', badge: 'bg-slate-100 text-[#64748B]' };
      case 'rejected':
        return { label: 'Recusado', dot: 'bg-[#DC4545]', badge: 'bg-red-50 text-[#DC4545]' };
    }
  };

  const handleConfirmComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingId) return;
    markAttendance(completingId, attendance, completionNotes);
    setCompletingId(null);
    setCompletionNotes('');
    setAttendance('present');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <Calendar className="w-6 h-6 text-[#2878C8]" />
            <span>{mode === 'my_requests' ? 'Minhas Solicitações' : 'Minha Agenda'}</span>
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {mode === 'my_requests'
              ? 'Acompanhe o andamento dos seus pedidos de monitoria.'
              : 'Visualize atendimentos futuros, pendentes e concluídos.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {currentUser?.role === 'student' && onFindMonitors && (
            <button
              onClick={onFindMonitors}
              className="px-4 py-2.5 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Solicitação</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              currentUser?.role === 'student' && onFindMonitors
                ? onFindMonitors()
                : setActiveFilter('upcoming')
            }
            title={
              currentUser?.role === 'student'
                ? 'Agendar nova monitoria'
                : 'Ver próximos atendimentos'
            }
            aria-label={
              currentUser?.role === 'student'
                ? 'Agendar nova monitoria'
                : 'Ver próximos atendimentos'
            }
            className="w-10 h-10 rounded-xl bg-[#EAF3FC] hover:bg-blue-100 text-[#2878C8] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Calendar className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Segmented Tabs matching Mockup 2 */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
        <button
          onClick={() => setActiveFilter('upcoming')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeFilter === 'upcoming'
              ? 'bg-white text-[#163B65] shadow-xs'
              : 'text-[#64748B] hover:text-[#163B65]'
          }`}
        >
          Próximos ({upcomingList.length})
        </button>
        <button
          onClick={() => setActiveFilter('pending')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeFilter === 'pending'
              ? 'bg-white text-[#163B65] shadow-xs'
              : 'text-[#64748B] hover:text-[#163B65]'
          }`}
        >
          Pendentes ({pendingList.length})
        </button>
        <button
          onClick={() => setActiveFilter('completed')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeFilter === 'completed'
              ? 'bg-white text-[#163B65] shadow-xs'
              : 'text-[#64748B] hover:text-[#163B65]'
          }`}
        >
          Concluídos ({completedList.length})
        </button>
      </div>

      {/* List Card */}
      {displayedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-xs">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-[#163B65]">
            Nenhum atendimento nesta categoria.
          </p>
          {currentUser?.role === 'student' && onFindMonitors && (
            <button
              onClick={onFindMonitors}
              className="px-4 py-2 bg-[#2878C8] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Encontrar monitores
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
          {displayedList.map(app => {
            const meta = getStatusMeta(app.status);
            const isExpanded = expandedId === app.id;
            const counterpartId =
              currentUser?.role === 'monitor' ? app.studentId : app.monitorId;
            const counterpartLabel =
              currentUser?.role === 'monitor'
                ? `Estudante: ${app.studentName} (${app.studentGrade})`
                : currentUser?.role === 'teacher' || currentUser?.role === 'admin'
                ? `Estudante: ${app.studentName} → Monitor: ${app.monitorName}`
                : `com ${app.monitorName}`;

            return (
              <div key={app.id} className="transition-colors">
                {/* Summary Row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : app.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${meta.dot}`} />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-[#163B65] tabular-nums">
                        {formatScheduleDate(app.requestedDate, app.startTime)}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {app.disciplineName} · <span className="font-medium text-[#64748B]">{app.topic}</span>
                      </p>
                      <p className="text-xs text-[#64748B]">{counterpartLabel}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${meta.badge}`}>
                      {meta.label}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 bg-slate-50/60 border-t border-slate-100 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4 text-[#64748B]">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#2878C8]" />
                        {app.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#2878C8]" />
                        Criado em {app.createdAt}
                      </span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200/80 text-slate-700">
                      <span className="font-semibold text-[#163B65] block mb-0.5">
                        Dúvida informada:
                      </span>
                      <p className="italic">"{app.description}"</p>
                    </div>

                    {app.rejectionReason && (
                      <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-[#DC4545] flex items-start gap-2">
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Motivo da recusa:</strong> {app.rejectionReason}
                        </span>
                      </div>
                    )}

                    {app.completionNotes && (
                      <div className="p-3 bg-[#EAF3FC] rounded-xl text-[#163B65] flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A36A]" />
                        <span>
                          <strong>Registro do atendimento:</strong> {app.completionNotes}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenChatWith(counterpartId)}
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#163B65] flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#2878C8]" />
                        <span>Conversar no chat</span>
                      </button>

                      {currentUser?.role === 'monitor' && app.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAttendance('present');
                            setCompletionNotes('');
                            setCompletingId(app.id);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#16A36A] hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Concluir atendimento</span>
                        </button>
                      )}

                      {(app.status === 'pending' || app.status === 'confirmed') &&
                        currentUser?.role !== 'teacher' && (
                          confirmCancelId === app.id ? (
                            <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-xl border border-red-200">
                              <span className="text-[#DC4545] font-medium flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Confirmar cancelamento?
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  updateAppointmentStatus(app.id, 'cancelled', 'Cancelado pelo usuário');
                                  setConfirmCancelId(null);
                                }}
                                className="px-2.5 py-1 bg-[#DC4545] text-white rounded-lg font-semibold cursor-pointer"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="px-2 py-1 text-slate-600 hover:underline cursor-pointer"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(app.id)}
                              className="px-3.5 py-2 rounded-xl border border-red-200 text-[#DC4545] hover:bg-red-50 text-xs font-semibold cursor-pointer"
                            >
                              Cancelar atendimento
                            </button>
                          )
                        )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Complete Session Modal (Monitor in Minha Agenda) */}
      {completingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#163B65]">Registrar atendimento concluído</h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Confirme a presença do estudante e adicione observações da sessão.
              </p>
            </div>
            <form onSubmit={handleConfirmComplete} className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAttendance('present')}
                  className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                    attendance === 'present'
                      ? 'border-[#16A36A] bg-emerald-50 text-[#16A36A]'
                      : 'border-slate-200 text-[#64748B]'
                  }`}
                >
                  Estudante presente
                </button>
                <button
                  type="button"
                  onClick={() => setAttendance('absent')}
                  className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                    attendance === 'absent'
                      ? 'border-[#DC4545] bg-red-50 text-[#DC4545]'
                      : 'border-slate-200 text-[#64748B]'
                  }`}
                >
                  Estudante ausente
                </button>
              </div>

              <textarea
                value={completionNotes}
                onChange={e => setCompletionNotes(e.target.value)}
                rows={3}
                placeholder="Resumo do conteúdo trabalhado (opcional)..."
                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompletingId(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#16A36A] hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Salvar registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
