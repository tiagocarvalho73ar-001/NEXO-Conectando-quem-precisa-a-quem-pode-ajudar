import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  CheckCircle2,
  Hourglass,
  ArrowRight,
  Info,
  Plus,
  Check,
  UserCheck,
  BarChart3,
  ClipboardCheck,
  XCircle,
  Clock,
} from 'lucide-react';

interface CoordinationDashboardProps {
  onNavigate: (screen: string) => void;
}

export const CoordinationDashboard: React.FC<CoordinationDashboardProps> = ({
  onNavigate,
}) => {
  const {
    currentUser,
    users,
    disciplines,
    appointments,
    teacherReferrals,
    createTeacherReferral,
  } = useApp();

  const [subTab, setSubTab] = useState<'overview' | 'referrals'>('overview');
  const [period, setPeriod] = useState<'30d' | '7d' | 'all'>('30d');

  // Referral modal state
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentGrade, setStudentGrade] = useState('2º Ano A');
  const [discipline, setDiscipline] = useState(disciplines[0]?.name || 'Matemática');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [referralToast, setReferralToast] = useState(false);

  const activeMonitorsCount = users.filter(
    u => u.role === 'monitor' && u.status === 'active'
  ).length;
  const activeStudentsCount = users.filter(
    u => u.role === 'student' && u.status === 'active'
  ).length;

  // Filter appointments by selected time period around the active reference date
  const filteredAppointments = appointments.filter(app => {
    if (period === 'all') return true;
    const parsed = new Date(`${app.requestedDate}T12:00:00`).getTime();
    if (Number.isNaN(parsed)) return true;

    const nowMs = Date.now();
    const seedAnchorMs = new Date('2026-11-13T12:00:00').getTime();
    const referenceMs =
      Math.abs(nowMs - seedAnchorMs) > 45 * 86400000 ? seedAnchorMs : nowMs;
    const diffDays = Math.abs(parsed - referenceMs) / 86400000;
    return period === '7d' ? diffDays <= 7 : diffDays <= 30;
  });

  const totalRequests = filteredAppointments.length;
  const completedCount = filteredAppointments.filter(a => a.status === 'completed').length;
  const pendingCount = filteredAppointments.filter(a => a.status === 'pending').length;

  // Discipline demand bars computed from filtered appointments and sorted descending
  const maxRequests = Math.max(
    1,
    ...disciplines.map(
      d =>
        filteredAppointments.filter(
          a => a.disciplineId === d.id || a.disciplineName === d.name
        ).length
    )
  );

  const topDisciplines = disciplines
    .map(d => {
      const appCount = filteredAppointments.filter(
        a => a.disciplineId === d.id || a.disciplineName === d.name
      ).length;
      const computedPct =
        totalRequests > 0 && appCount > 0
          ? Math.round((appCount / totalRequests) * 100)
          : period === 'all' || period === '30d'
          ? Math.round(d.demandPercentage ?? 20)
          : 0;
      return {
        id: d.id,
        name: d.name.split('&')[0].trim(),
        pct: Math.min(100, computedPct),
        count: appCount,
        barWidth: appCount > 0 ? Math.max(18, Math.round((appCount / maxRequests) * 100)) : Math.min(100, computedPct),
      };
    })
    .sort((a, b) => b.count - a.count || b.pct - a.pct)
    .slice(0, 4);

  const formatShortDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}`;
  };

  const getActivityVisual = (
    status: string,
    studentName: string,
    monitorName: string,
    disciplineName: string
  ) => {
    const discShort = disciplineName.split('&')[0].trim();
    switch (status) {
      case 'confirmed':
        return {
          icon: CheckCircle2,
          iconBg: 'bg-emerald-50 text-[#16A36A]',
          actor: monitorName,
          action: `confirmou atendimento de ${discShort}`,
        };
      case 'completed':
        return {
          icon: Check,
          iconBg: 'bg-[#EAF3FC] text-[#2878C8]',
          actor: monitorName,
          action: `concluiu atendimento de ${discShort}`,
        };
      case 'rejected':
        return {
          icon: XCircle,
          iconBg: 'bg-red-50 text-[#DC4545]',
          actor: monitorName,
          action: `recusou solicitação de ${discShort}`,
        };
      case 'cancelled':
        return {
          icon: Clock,
          iconBg: 'bg-slate-100 text-[#64748B]',
          actor: studentName,
          action: `cancelou monitoria de ${discShort}`,
        };
      default:
        return {
          icon: ClipboardCheck,
          iconBg: 'bg-[#EAF3FC] text-[#2878C8]',
          actor: studentName,
          action: `solicitou monitoria em ${discShort}`,
        };
    }
  };

  const handleSubmitReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !topic.trim()) return;

    createTeacherReferral({
      studentName: studentName.trim(),
      studentGrade,
      discipline,
      topic: topic.trim(),
      notes: notes.trim(),
    });

    setStudentName('');
    setTopic('');
    setNotes('');
    setShowReferralModal(false);
    setReferralToast(true);
    setTimeout(() => setReferralToast(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#2878C8]" />
            <span>Painel de Coordenação</span>
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Visão geral das solicitações, demandas por disciplina e {activeMonitorsCount}{' '}
            {activeMonitorsCount === 1 ? 'monitor ativo' : 'monitores ativos'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={period}
            onChange={e => setPeriod(e.target.value as '30d' | '7d' | 'all')}
            aria-label="Período de análise"
            className="px-3.5 py-2.5 text-xs font-semibold text-[#163B65] bg-white border border-slate-200 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
          >
            <option value="30d">Últimos 30 dias</option>
            <option value="7d">Últimos 7 dias</option>
            <option value="all">Todo o semestre</option>
          </select>

          <button
            onClick={() => setShowReferralModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Encaminhar Estudante</span>
          </button>
        </div>
      </div>

      {referralToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A36A] text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Encaminhamento pedagógico registrado com sucesso!</span>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
        <button
          onClick={() => setSubTab('overview')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subTab === 'overview'
              ? 'bg-white text-[#163B65] shadow-xs'
              : 'text-[#64748B] hover:text-[#163B65]'
          }`}
        >
          Indicadores gerais
        </button>
        <button
          onClick={() => setSubTab('referrals')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            subTab === 'referrals'
              ? 'bg-white text-[#163B65] shadow-xs'
              : 'text-[#64748B] hover:text-[#163B65]'
          }`}
        >
          Encaminhamentos docentes ({teacherReferrals.length})
        </button>
      </div>

      {subTab === 'overview' ? (
        <>
          {/* 4 KPI Cards matching Mockup */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-start justify-center gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#2878C8] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <span className="text-3xl font-extrabold text-[#163B65] tabular-nums">
                  {totalRequests}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#64748B]">Total de solicitações</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-start justify-center gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A36A] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-3xl font-extrabold text-[#163B65] tabular-nums">
                  {completedCount}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#64748B]">Atendimentos concluídos</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-start justify-center gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Hourglass className="w-5 h-5" />
                </div>
                <span className="text-3xl font-extrabold text-[#163B65] tabular-nums">
                  {pendingCount}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#64748B]">Pendentes</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-start justify-center gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-3xl font-extrabold text-[#163B65] tabular-nums">
                  {activeStudentsCount}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#64748B]">Estudantes ativos</span>
            </div>
          </div>

          {/* 2-Column Grid: Demanda por disciplina + Atividade recente */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Demanda por disciplina */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <h2 className="text-base font-bold text-[#163B65] mb-5">
                Demanda por disciplina
              </h2>

              <div className="space-y-4 my-auto">
                {topDisciplines.map(d => (
                  <div key={d.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#163B65]">{d.name}</span>
                      <span className="font-bold text-[#64748B] tabular-nums">
                        {d.pct}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2878C8] rounded-full transition-all"
                        style={{ width: `${d.barWidth}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Atividade Recente matching Mockup */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#163B65]">Atividade Recente</h2>
                <button
                  onClick={() => onNavigate('schedule')}
                  className="text-xs font-semibold text-[#2878C8] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Ver todas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#64748B]">
                  Nenhum atendimento registrado neste período.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredAppointments.slice(0, 4).map(app => {
                    const visual = getActivityVisual(
                      app.status,
                      app.studentName,
                      app.monitorName,
                      app.disciplineName
                    );
                    const Icon = visual.icon;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => onNavigate('schedule')}
                        className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${visual.iconBg}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <p className="text-xs text-slate-700 truncate">
                            <span className="font-bold text-[#163B65]">{visual.actor}</span>{' '}
                            {visual.action}
                          </p>
                        </div>
                        <span className="text-[11px] font-medium text-[#64748B] tabular-nums shrink-0">
                          {formatShortDate(app.requestedDate)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Pending Requests Banner matching Mockup 1 */}
          {pendingCount > 0 && (
            <div className="bg-[#EAF3FC] rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#2878C8] text-white flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-[#163B65]">
                  {pendingCount}{' '}
                  {pendingCount === 1
                    ? 'solicitação aguarda resposta dos monitores'
                    : 'solicitações aguardam resposta dos monitores'}
                </span>
              </div>
              <button
                onClick={() => onNavigate('schedule')}
                className="text-xs font-bold text-[#163B65] hover:text-[#2878C8] flex items-center gap-1 cursor-pointer self-start sm:self-center"
              >
                <span>Ver detalhes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Pending Monitor Approvals Banner (Admin only) */}
          {currentUser?.role === 'admin' &&
            users.filter(u => u.role === 'monitor' && u.status === 'pending_approval').length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-amber-900">
                    {users.filter(u => u.role === 'monitor' && u.status === 'pending_approval').length}{' '}
                    novo(s) monitor(es) aguardando validação da coordenação
                  </span>
                </div>
                <button
                  onClick={() => onNavigate('users_management')}
                  className="text-xs font-bold text-amber-900 hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-center"
                >
                  <span>Revisar cadastros</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
        </>
      ) : (
        /* Encaminhamentos Docentes Tab */
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#163B65]">
                Encaminhamentos pedagógicos para monitoria
              </h2>
              <p className="text-xs text-[#64748B]">
                Estudantes sinalizados pelos professores para acompanhamento prioritário.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {teacherReferrals.map(ref => (
              <div key={ref.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#163B65]">{ref.studentName}</span>
                    <span className="text-xs text-[#64748B]">· {ref.studentGrade}</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#EAF3FC] text-[#163B65] text-xs font-semibold">
                      {ref.discipline}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg ${
                      ref.status === 'connected'
                        ? 'bg-emerald-50 text-[#16A36A]'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {ref.status === 'connected' ? 'Conectado ao monitor' : 'Aguardando agendamento'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800">Conteúdo: {ref.topic}</p>
                <p className="text-xs text-[#64748B]">
                  {ref.teacherName} · "{ref.notes}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Teacher Referral Modal */}
      {showReferralModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#163B65]">
                Encaminhar estudante para monitoria
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Registre o conteúdo de dificuldade para orientar o monitor responsável.
              </p>
            </div>

            <form onSubmit={handleSubmitReferral} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">
                    Estudante
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={e => setStudentName(e.target.value)}
                    placeholder="Nome do aluno"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">
                    Turma
                  </label>
                  <input
                    type="text"
                    value={studentGrade}
                    onChange={e => setStudentGrade(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#163B65] mb-1">
                  Disciplina
                </label>
                <select
                  value={discipline}
                  onChange={e => setDiscipline(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {disciplines.map(d => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#163B65] mb-1">
                  Conteúdo / Lacuna observada
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Ex: Funções quadráticas, Interpretação textual..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#163B65] mb-1">
                  Orientações ao monitor
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Recomendações de lista ou foco de revisão..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReferralModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Salvar encaminhamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
