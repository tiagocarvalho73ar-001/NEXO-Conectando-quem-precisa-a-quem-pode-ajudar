import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import { ArrowLeft, Star, MapPin, Send, AlertCircle, Calendar, Clock, GraduationCap } from 'lucide-react';

interface RequestTutoringViewProps {
  monitorId: string;
  preselectedSlotId?: string;
  onBack: () => void;
  onSuccess: () => void;
}

const getUpcomingDateForWeekday = (dayName: string): string => {
  const targetMap: Record<string, number> = {
    'Domingo': 0,
    'Segunda-feira': 1,
    'Terça-feira': 2,
    'Quarta-feira': 3,
    'Quinta-feira': 4,
    'Sexta-feira': 5,
    'Sábado': 6,
  };
  const targetDay = targetMap[dayName] ?? 1;
  const now = new Date();
  const currentDay = now.getDay();
  let diff = (targetDay - currentDay + 7) % 7;
  if (diff === 0) diff = 7; // next occurrence
  const targetDate = new Date(now);
  targetDate.setDate(now.getDate() + diff);
  const yyyy = targetDate.getFullYear();
  const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
  const dd = String(targetDate.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatWeekdayChip = (dayName: string): string => {
  const shortMap: Record<string, string> = {
    'Domingo': 'Dom',
    'Segunda-feira': 'Seg',
    'Terça-feira': 'Ter',
    'Quarta-feira': 'Qua',
    'Quinta-feira': 'Qui',
    'Sexta-feira': 'Sex',
    'Sábado': 'Sáb',
  };
  const iso = getUpcomingDateForWeekday(dayName);
  const [, mm, dd] = iso.split('-');
  return `${shortMap[dayName] || dayName.slice(0, 3)}, ${dd}/${mm}`;
};

const addOneHour = (timeStr: string): string => {
  const [hh, mm] = timeStr.split(':').map(Number);
  const nextHour = ((hh || 14) + 1) % 24;
  return `${String(nextHour).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')}`;
};

export const RequestTutoringView: React.FC<RequestTutoringViewProps> = ({
  monitorId,
  preselectedSlotId,
  onBack,
  onSuccess,
}) => {
  const { users, disciplines, monitorProfiles, slots, createAppointment } = useApp();

  const monitor = users.find(u => u.id === monitorId);
  const profile = monitorProfiles.find(p => p.userId === monitorId);

  const availableSlots = slots.filter(
    s => s.monitorId === monitorId && s.active && !s.isBooked
  );

  const daysWithSlots = Array.from(new Set(availableSlots.map(s => s.dayOfWeek)));

  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  const [customDate, setCustomDate] = useState(() => getUpcomingDateForWeekday('Terça-feira'));
  const [customTime, setCustomTime] = useState('14:00');
  const [error, setError] = useState('');

  // Sync form defaults whenever monitorId or preselectedSlotId changes
  useEffect(() => {
    setError('');
    if (profile) {
      const match = disciplines.find(d => profile.disciplines.includes(d.name));
      setSelectedDisciplineId(match ? match.id : disciplines[0]?.id || '');
      setTopic(profile.specificTopics[0] || '');
    }

    const currentAvailable = slots.filter(
      s => s.monitorId === monitorId && s.active && !s.isBooked
    );
    const days = Array.from(new Set(currentAvailable.map(s => s.dayOfWeek)));

    if (preselectedSlotId) {
      const preSlot = currentAvailable.find(s => s.id === preselectedSlotId);
      if (preSlot) {
        setSelectedDay(preSlot.dayOfWeek);
        setSelectedSlotId(preSlot.id);
        return;
      }
    }

    const defaultDay = days[0] || '';
    setSelectedDay(defaultDay);
    const firstSlot = currentAvailable.find(s => s.dayOfWeek === defaultDay);
    setSelectedSlotId(firstSlot?.id || '');
  }, [monitorId, preselectedSlotId]);

  useEffect(() => {
    const slotsForDay = availableSlots.filter(s => s.dayOfWeek === selectedDay);
    if (slotsForDay.length > 0 && !slotsForDay.some(s => s.id === selectedSlotId)) {
      setSelectedSlotId(slotsForDay[0].id);
    }
  }, [selectedDay]);

  if (!monitor || !profile) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-sm text-[#64748B]">Monitor não encontrado.</p>
        <button onClick={onBack} className="mt-3 text-xs font-semibold text-[#2878C8] cursor-pointer">
          Voltar
        </button>
      </div>
    );
  }

  const daySlots = availableSlots.filter(s => s.dayOfWeek === selectedDay);
  const chosenSlot = availableSlots.find(s => s.id === selectedSlotId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!topic.trim()) {
      setError('Selecione ou informe o conteúdo que precisa de ajuda.');
      return;
    }

    if (!description.trim()) {
      setError('Descreva brevemente sua dúvida para que o monitor prepare o atendimento.');
      return;
    }

    if (availableSlots.length > 0 && !chosenSlot) {
      setError('Escolha um dos horários disponíveis do monitor.');
      return;
    }

    try {
      createAppointment({
        monitorId: monitor.id,
        disciplineId: selectedDisciplineId,
        topic: topic.trim(),
        description: description.trim(),
        slotId: chosenSlot?.id,
        requestedDate: chosenSlot
          ? getUpcomingDateForWeekday(chosenSlot.dayOfWeek)
          : customDate,
        startTime: chosenSlot ? chosenSlot.startTime : customTime,
        endTime: chosenSlot ? chosenSlot.endTime : addOneHour(customTime),
        location: chosenSlot ? chosenSlot.location : profile.classroom,
      });

      onSuccess();
    } catch (err: unknown) {
      setError((err as Error).message || 'Não foi possível enviar a solicitação.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-white border border-slate-200 text-[#163B65] hover:bg-slate-50 transition-colors cursor-pointer"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[#2878C8]" />
            <span>Solicitar Monitoria</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Escolha o conteúdo, descreva sua dúvida e selecione um horário disponível.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 text-center shadow-xs space-y-3">
          <UserAvatar name={monitor.name} role="monitor" size="xl" className="mx-auto" />
          <div>
            <h2 className="text-lg font-bold text-[#163B65]">{monitor.name}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">{monitor.grade}</p>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-bold text-[#163B65] tabular-nums">
              {profile.ratingAverage.toFixed(1)}
            </span>
            <span className="text-[#64748B]">({profile.totalSessionsCompleted})</span>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {profile.disciplines.map(d => (
              <span
                key={d}
                className="px-3 py-1 rounded-lg bg-[#EAF3FC] text-[#163B65] text-xs font-semibold"
              >
                {d}
              </span>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-[#64748B] flex items-center justify-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#2878C8] shrink-0" />
            <span>{chosenSlot ? chosenSlot.location : profile.classroom}</span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5"
        >
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#DC4545] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#163B65] mb-1.5">
                Disciplina
              </label>
              <select
                value={selectedDisciplineId}
                onChange={e => setSelectedDisciplineId(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
              >
                {disciplines
                  .filter(d => profile.disciplines.includes(d.name))
                  .concat(disciplines.filter(d => !profile.disciplines.includes(d.name)))
                  .map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#163B65] mb-1.5">
                Selecione o conteúdo
              </label>
              {profile.specificTopics.length > 0 ? (
                <div className="space-y-2">
                  <select
                    value={profile.specificTopics.includes(topic) ? topic : '__custom__'}
                    onChange={e => {
                      if (e.target.value === '__custom__') {
                        setTopic('');
                      } else {
                        setTopic(e.target.value);
                      }
                    }}
                    className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  >
                    {profile.specificTopics.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    <option value="__custom__">Outro conteúdo...</option>
                  </select>
                  {!profile.specificTopics.includes(topic) && (
                    <input
                      type="text"
                      value={topic}
                      onChange={e => setTopic(e.target.value)}
                      placeholder="Digite o conteúdo específico..."
                      className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                      required
                    />
                  )}
                </div>
              ) : (
                <input
                  type="text"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Ex: Lei de Newton, Trigonometria..."
                  className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  required
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#163B65] mb-1.5">
              Descreva sua dúvida ou dificuldade
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Explique sua dúvida aqui para que o monitor prepare o atendimento..."
              rows={3}
              className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
              required
            />
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-[#163B65]">
              Escolha um horário disponível
            </label>

            {availableSlots.length > 0 ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {daysWithSlots.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 tabular-nums ${
                        selectedDay === day
                          ? 'bg-[#EAF3FC] border-[#2878C8] text-[#163B65]'
                          : 'bg-white border-slate-200 text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#2878C8]" />
                      <span>{formatWeekdayChip(day)}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {daySlots.map(slot => {
                    const isSelected = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 tabular-nums ${
                          isSelected
                            ? 'bg-[#2878C8] border-[#2878C8] text-white shadow-xs'
                            : 'bg-white border-slate-200 text-[#163B65] hover:border-[#2878C8]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                    Data sugerida
                  </label>
                  <input
                    type="date"
                    value={customDate}
                    onChange={e => setCustomDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                    Horário sugerido
                  </label>
                  <input
                    type="time"
                    value={customTime}
                    onChange={e => setCustomTime(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Enviar Solicitação</span>
          </button>
        </form>
      </div>
    </div>
  );
};
