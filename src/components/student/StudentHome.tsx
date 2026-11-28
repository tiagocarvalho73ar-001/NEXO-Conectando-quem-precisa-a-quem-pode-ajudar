import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import {
  Search,
  ClipboardList,
  Clock,
  CheckCircle2,
  Star,
  ArrowRight,
  Calendar,
  MapPin,
} from 'lucide-react';

interface StudentHomeProps {
  onSearchSubmit: (query: string) => void;
  onNavigate: (screen: string) => void;
  onViewMonitorProfile: (monitorId: string) => void;
  onRequestMonitor: (monitorId: string) => void;
}

export const StudentHome: React.FC<StudentHomeProps> = ({
  onSearchSubmit,
  onNavigate,
  onViewMonitorProfile,
  onRequestMonitor,
}) => {
  const { currentUser, users, monitorProfiles, appointments, slots } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const firstName = currentUser?.name.split(' ')[0] || 'Estudante';

  const myAppointments = appointments.filter(a => a.studentId === currentUser?.id);
  const totalRequests = myAppointments.length;
  const activeCount = myAppointments.filter(
    a => a.status === 'pending' || a.status === 'confirmed'
  ).length;
  const completedCount = myAppointments.filter(a => a.status === 'completed').length;

  const upcomingSessions = myAppointments
    .filter(a => a.status === 'confirmed' || a.status === 'pending')
    .slice(0, 3);

  const featuredMonitors = users
    .filter(u => {
      if (u.role !== 'monitor' || u.status !== 'active') return false;
      const prof = monitorProfiles.find(p => p.userId === u.id);
      return prof?.isApproved !== false;
    })
    .slice(0, 3);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Search Hero */}
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight">
            Olá, {firstName}!
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Encontre um monitor e tire suas dúvidas.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por disciplina..."
              className="w-full pl-11 pr-4 py-3 text-sm bg-white border border-slate-200 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
          >
            Buscar
          </button>
        </form>
      </section>

      {/* 3 Summary KPI Cards matching Mockup 2 */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('my_requests')}
          className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center justify-center gap-2 hover:border-[#2878C8] transition-colors cursor-pointer shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#2878C8] flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <span className="text-3xl font-extrabold text-[#163B65] tabular-nums leading-none">
              {totalRequests}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#64748B]">Meus pedidos</span>
        </button>

        <button
          onClick={() => onNavigate('schedule')}
          className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center justify-center gap-2 hover:border-[#2878C8] transition-colors cursor-pointer shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-3xl font-extrabold text-[#163B65] tabular-nums leading-none">
              {activeCount}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#64748B]">Em andamento</span>
        </button>

        <button
          onClick={() => onNavigate('schedule')}
          className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center justify-center gap-2 hover:border-[#16A36A] transition-colors cursor-pointer shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A36A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-3xl font-extrabold text-[#163B65] tabular-nums leading-none">
              {completedCount}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#64748B]">Concluído</span>
        </button>
      </section>

      {/* Monitores em destaque */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#163B65]">Monitores em destaque</h2>
          <button
            onClick={() => onNavigate('find_monitors')}
            className="text-xs font-semibold text-[#2878C8] hover:text-[#163B65] flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredMonitors.map(monitor => {
            const profile = monitorProfiles.find(p => p.userId === monitor.id);
            if (!profile) return null;

            const freeSlotsCount = slots.filter(
              s => s.monitorId === monitor.id && s.active && !s.isBooked
            ).length;

            return (
              <div
                key={monitor.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center shadow-xs hover:border-blue-300 transition-all"
              >
                <UserAvatar name={monitor.name} role="monitor" size="lg" className="mb-3" />
                <h3 className="font-bold text-base text-[#163B65]">{monitor.name}</h3>
                <p className="text-xs font-medium text-[#64748B] mt-0.5">
                  {profile.disciplines.join(' · ')}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-[#163B65] tabular-nums">
                    {profile.ratingAverage.toFixed(1)}
                  </span>
                  <span className="text-[#64748B]">({profile.totalSessionsCompleted})</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-[#16A36A] font-medium">{freeSlotsCount} horários</span>
                </div>

                <div className="w-full grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => onViewMonitorProfile(monitor.id)}
                    className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#163B65] transition-colors cursor-pointer"
                  >
                    Ver perfil
                  </button>
                  <button
                    onClick={() => onRequestMonitor(monitor.id)}
                    className="py-2 px-3 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Solicitar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Próximos atendimentos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#163B65]">Próximos atendimentos</h2>
          <button
            onClick={() => onNavigate('schedule')}
            className="text-xs font-semibold text-[#2878C8] hover:text-[#163B65] cursor-pointer"
          >
            Abrir agenda
          </button>
        </div>

        {upcomingSessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-[#64748B]">
            Nenhum atendimento agendado no momento. Busque um monitor acima para solicitar apoio.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs">
            {upcomingSessions.map(app => (
              <div
                key={app.id}
                onClick={() => onNavigate('schedule')}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#163B65]">{app.disciplineName}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-[#64748B]">{app.topic}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2878C8]" />
                      {app.requestedDate} · {app.startTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2878C8]" />
                      {app.location}
                    </span>
                    <span>com {app.monitorName}</span>
                  </div>
                </div>

                <span
                  className={`self-start sm:self-center text-xs font-semibold px-2.5 py-1 rounded-lg ${
                    app.status === 'confirmed'
                      ? 'bg-emerald-50 text-[#16A36A]'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {app.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
