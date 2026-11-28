import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import {
  Clock,
  CheckCircle2,
  Check,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import { AttendanceStatus } from '../../types';

interface MonitorRequestsViewProps {
  onOpenChatWith: (studentId: string) => void;
}

export const MonitorRequestsView: React.FC<MonitorRequestsViewProps> = ({
  onOpenChatWith,
}) => {
  const { currentUser, appointments, updateAppointmentStatus, markAttendance } = useApp();

  const myAppointments = appointments.filter(a => a.monitorId === currentUser?.id);
  const pendingList = myAppointments.filter(a => a.status === 'pending');
  const confirmedList = myAppointments.filter(a => a.status === 'confirmed');
  const completedList = myAppointments.filter(a => a.status === 'completed');

  const [expandedId, setExpandedId] = useState<string | null>(
    pendingList[0]?.id || confirmedList[0]?.id || null
  );

  // Reject inline state
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Conflito de horário com outra atividade.');

  // Complete attendance modal state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceStatus>('present');
  const [completionNotes, setCompletionNotes] = useState('');

  const getStatusMeta = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'Pendente', className: 'bg-amber-50 text-amber-700' };
      case 'confirmed':
        return { label: 'Confirmada', className: 'bg-emerald-50 text-[#16A36A]' };
      case 'completed':
        return { label: 'Concluída', className: 'bg-[#EAF3FC] text-[#163B65]' };
      case 'rejected':
        return { label: 'Recusada', className: 'bg-red-50 text-[#DC4545]' };
      default:
        return { label: 'Cancelada', className: 'bg-slate-100 text-[#64748B]' };
    }
  };

  const openRejectModal = (id: string) => {
    setRejectReason('Conflito de horário com outra atividade.');
    setRejectingId(id);
  };

  const openCompleteModal = (id: string) => {
    setAttendance('present');
    setCompletionNotes('');
    setCompletingId(id);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;
    updateAppointmentStatus(rejectingId, 'rejected', rejectReason);
    setRejectingId(null);
  };

  const handleConfirmComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingId) return;
    markAttendance(completingId, attendance, completionNotes);
    setCompletingId(null);
    setCompletionNotes('');
  };

  const sortedAppointments = [
    ...pendingList,
    ...confirmedList,
    ...myAppointments.filter(a => a.status !== 'pending' && a.status !== 'confirmed'),
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight">
          Solicitações recebidas
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Analise os pedidos de monitoria, aceite horários e registre atendimentos realizados.
        </p>
      </div>

      {/* Pending approval notice for newly registered monitors (RN02) */}
      {currentUser?.status === 'pending_approval' && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">Seu cadastro de monitor está aguardando aprovação da coordenação</p>
            <p className="mt-0.5 text-amber-700 leading-relaxed">
              Enquanto sua conta não é ativada, você não aparecerá na busca dos estudantes. Aproveite para revisar suas disciplinas e horários em <strong>Meu perfil</strong>.
            </p>
          </div>
        </div>
      )}

      {/* 3 KPI Summary Cards matching Mockup 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-xs">
          <div className="w-11 h-11 rounded-full bg-[#2878C8] text-white flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-[#64748B] block">Pendentes</span>
            <span className="text-2xl font-extrabold text-[#163B65] tabular-nums">
              {String(pendingList.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-xs">
          <div className="w-11 h-11 rounded-full bg-[#16A36A] text-white flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-[#64748B] block">Confirmadas</span>
            <span className="text-2xl font-extrabold text-[#163B65] tabular-nums">
              {String(confirmedList.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-xs">
          <div className="w-11 h-11 rounded-full bg-[#64748B] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-[#64748B] block">Concluídas</span>
            <span className="text-2xl font-extrabold text-[#163B65] tabular-nums">
              {String(completedList.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Requests Table matching Mockup 1 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Header (desktop) */}
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 border-b border-slate-200 text-xs font-bold text-[#64748B] bg-slate-50/50">
          <div className="col-span-3">Estudante</div>
          <div className="col-span-4">Disciplina / Conteúdo</div>
          <div className="col-span-2">Horário solicitado</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Ação</div>
        </div>

        {sortedAppointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            Nenhuma solicitação recebida até o momento.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedAppointments.map(req => {
              const isExpanded = expandedId === req.id;
              const statusMeta = getStatusMeta(req.status);

              return (
                <div
                  key={req.id}
                  className={isExpanded ? 'bg-[#EAF3FC]/35 transition-colors' : 'hover:bg-slate-50/70 transition-colors'}
                >
                  {/* Row */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : req.id)}
                    className="w-full px-5 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center text-left cursor-pointer"
                  >
                    <div className="md:col-span-3 flex items-center gap-3 min-w-0">
                      <UserAvatar name={req.studentName} role="student" size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#163B65] truncate">{req.studentName}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{req.studentGrade}</p>
                      </div>
                    </div>

                    <div className="md:col-span-4 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{req.disciplineName}</p>
                      <p className="text-xs text-[#64748B] truncate">{req.topic}</p>
                    </div>

                    <div className="md:col-span-2 text-xs font-medium text-slate-700 tabular-nums">
                      {req.requestedDate} · {req.startTime}
                    </div>

                    <div className="md:col-span-2 flex items-center">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusMeta.className}`}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="md:col-span-1 flex items-center justify-end">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[#163B65]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Detail Drawer inside Row */}
                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 space-y-3">
                      <div className="bg-white rounded-xl border border-blue-100 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-start gap-2 text-xs text-slate-700">
                            <MessageSquare className="w-4 h-4 text-[#2878C8] shrink-0 mt-0.5" />
                            <p className="leading-relaxed">{req.description}</p>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-[#64748B] pl-6">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#2878C8]" />
                              {req.location}
                            </span>
                            {req.teacherReferredBy && (
                              <span className="text-[#163B65] font-medium">
                                · Encaminhado por {req.teacherReferredBy}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions based on status */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenChatWith(req.studentId)}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#163B65] cursor-pointer"
                          >
                            Chat
                          </button>

                          {req.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openRejectModal(req.id)}
                                className="px-4 py-2 rounded-xl border border-red-200 text-[#DC4545] hover:bg-red-50 text-xs font-semibold cursor-pointer"
                              >
                                Recusar
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAppointmentStatus(req.id, 'confirmed')}
                                className="px-4 py-2 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold shadow-xs cursor-pointer"
                              >
                                Aceitar solicitação
                              </button>
                            </>
                          )}

                          {req.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => openCompleteModal(req.id)}
                              className="px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                            >
                              Concluir atendimento
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-[#163B65]">Recusar solicitação</h3>
            <p className="text-xs text-[#64748B]">
              Informe brevemente o motivo para o estudante escolher outro horário.
            </p>
            <form onSubmit={handleConfirmReject} className="space-y-3">
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                rows={3}
                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingId(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#DC4545] hover:bg-red-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Confirmar recusa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Session & Attendance Modal */}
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
