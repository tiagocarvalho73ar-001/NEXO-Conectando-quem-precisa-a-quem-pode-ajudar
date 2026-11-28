import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import { Search, Calendar, BookOpen, Star } from 'lucide-react';

interface FindMonitorsProps {
  initialSearch?: string;
  onViewMonitorProfile: (monitorId: string) => void;
  onRequestMonitor: (monitorId: string) => void;
}

export const FindMonitors: React.FC<FindMonitorsProps> = ({
  initialSearch = '',
  onViewMonitorProfile,
  onRequestMonitor,
}) => {
  const { users, disciplines, monitorProfiles, slots } = useApp();

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedDiscipline, setSelectedDiscipline] = useState('Todas');
  const [selectedDay, setSelectedDay] = useState('Todos');
  const [selectedTopic, setSelectedTopic] = useState('Todos');

  useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  const approvedMonitors = users.filter(u => {
    if (u.role !== 'monitor' || u.status !== 'active') return false;
    const prof = monitorProfiles.find(p => p.userId === u.id);
    return prof?.isApproved !== false;
  });

  // Collect all topics for dropdown
  const allTopics = Array.from(
    new Set(
      monitorProfiles.flatMap(p => p.specificTopics)
    )
  ).sort();

  const daysList = [
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
  ];

  const filteredMonitors = approvedMonitors.filter(m => {
    const profile = monitorProfiles.find(p => p.userId === m.id);
    if (!profile) return false;

    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      m.name.toLowerCase().includes(term) ||
      profile.disciplines.some(d => d.toLowerCase().includes(term)) ||
      profile.specificTopics.some(t => t.toLowerCase().includes(term));

    const matchesDiscipline =
      selectedDiscipline === 'Todas' ||
      profile.disciplines.includes(selectedDiscipline);

    const monitorSlots = slots.filter(
      s => s.monitorId === m.id && s.active && !s.isBooked
    );
    const matchesDay =
      selectedDay === 'Todos' ||
      monitorSlots.some(s => s.dayOfWeek === selectedDay) ||
      profile.availableDays.includes(selectedDay);

    const matchesTopic =
      selectedTopic === 'Todos' ||
      profile.specificTopics.includes(selectedTopic);

    return matchesSearch && matchesDiscipline && matchesDay && matchesTopic;
  });

  const formatShortDays = (days: string[]) => {
    const map: Record<string, string> = {
      'Segunda-feira': 'Seg',
      'Terça-feira': 'Ter',
      'Quarta-feira': 'Qua',
      'Quinta-feira': 'Qui',
      'Sexta-feira': 'Sex',
      'Sábado': 'Sáb',
    };
    return days.map(d => map[d] || d).join(', ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
          <Search className="w-6 h-6 text-[#2878C8]" />
          <span>Encontre um monitor</span>
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Escolha a disciplina e veja quem pode ajudar.
        </p>
      </div>

      {/* Search + Dropdown Filters matching Mockup 1 */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar disciplina ou conteúdo..."
            className="w-full pl-11 pr-20 py-3 text-sm bg-white border border-slate-200 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-3 text-xs font-medium text-[#64748B] hover:text-[#163B65] cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedDiscipline}
            onChange={e => setSelectedDiscipline(e.target.value)}
            aria-label="Filtrar por disciplina"
            className="px-3.5 py-2 text-xs font-semibold text-[#163B65] bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8] cursor-pointer"
          >
            <option value="Todas">Disciplina: Todas</option>
            {disciplines.map(d => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDay}
            onChange={e => setSelectedDay(e.target.value)}
            aria-label="Filtrar por disponibilidade"
            className="px-3.5 py-2 text-xs font-semibold text-[#163B65] bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8] cursor-pointer"
          >
            <option value="Todos">Disponibilidade: Todos os dias</option>
            {daysList.map(day => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>

          <select
            value={selectedTopic}
            onChange={e => setSelectedTopic(e.target.value)}
            aria-label="Filtrar por conteúdo"
            className="px-3.5 py-2 text-xs font-semibold text-[#163B65] bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8] cursor-pointer max-w-[240px]"
          >
            <option value="Todos">Conteúdo: Todos</option>
            {allTopics.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {(selectedDiscipline !== 'Todas' || selectedDay !== 'Todos' || selectedTopic !== 'Todos' || searchTerm) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedDiscipline('Todas');
                setSelectedDay('Todos');
                setSelectedTopic('Todos');
              }}
              className="text-xs font-medium text-[#2878C8] hover:underline px-2 py-1 cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#64748B]">
        <span>{filteredMonitors.length} monitor(es) disponível(is)</span>
      </div>

      {/* 3-Column Monitor Grid matching Mockup 1 */}
      {filteredMonitors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-[#163B65]">
            Nenhum monitor encontrado com esses filtros.
          </p>
          <p className="text-xs text-[#64748B]">
            Tente selecionar outra disciplina ou limpar a busca para ver todos os monitores.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedDiscipline('Todas');
              setSelectedDay('Todos');
              setSelectedTopic('Todos');
            }}
            className="px-4 py-2 bg-[#2878C8] text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Ver todos os monitores
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredMonitors.map(monitor => {
            const profile = monitorProfiles.find(p => p.userId === monitor.id);
            if (!profile) return null;

            const activeMonitorDays = Array.from(
              new Set(
                slots
                  .filter(s => s.monitorId === monitor.id && s.active && !s.isBooked)
                  .map(s => s.dayOfWeek)
              )
            );
            const daysDisplay =
              activeMonitorDays.length > 0
                ? formatShortDays(activeMonitorDays)
                : formatShortDays(profile.availableDays);

            return (
              <div
                key={monitor.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between items-center text-center shadow-xs hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="w-full flex flex-col items-center">
                  <UserAvatar name={monitor.name} role="monitor" size="lg" className="mb-3" />

                  <h3 className="text-base font-bold text-[#163B65]">{monitor.name}</h3>
                  <p className="text-xs font-medium text-[#64748B] mt-0.5">
                    {profile.disciplines.join(' · ')}
                  </p>

                  {/* Rating line */}
                  <div className="flex items-center gap-1 text-xs text-[#64748B] mt-1.5">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-[#163B65] tabular-nums">
                      {profile.ratingAverage.toFixed(1)}
                    </span>
                    <span>· {profile.totalSessionsCompleted} atendimentos</span>
                  </div>

                  {/* Topic highlights (max 2 concise tags in #EAF3FC as in Mockup 1) */}
                  <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                    {profile.specificTopics.slice(0, 2).map(topic => (
                      <span
                        key={topic}
                        className="px-2.5 py-1 rounded-lg bg-[#EAF3FC] text-[#163B65] text-[11px] font-medium"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  {/* Available days */}
                  <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748B] mt-4">
                    <Calendar className="w-3.5 h-3.5 text-[#2878C8]" />
                    <span>{daysDisplay || 'Horários flexíveis'}</span>
                  </div>
                </div>

                {/* Actions: Ver perfil + Solicitar */}
                <div className="w-full grid grid-cols-2 gap-2.5 mt-5 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => onViewMonitorProfile(monitor.id)}
                    className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#163B65] transition-colors cursor-pointer"
                  >
                    Ver perfil
                  </button>
                  <button
                    onClick={() => onRequestMonitor(monitor.id)}
                    className="py-2 px-3 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                  >
                    Solicitar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
