import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import { SlotModal } from '../monitor/SlotModal';
import {
  ArrowLeft,
  Star,
  MapPin,
  Edit3,
  MessageSquare,
  Calendar,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  User as UserIcon,
} from 'lucide-react';

interface MonitorProfileViewProps {
  monitorId: string;
  onBack?: () => void;
  onRequestTutoring?: (monitorId: string, preselectedSlotId?: string) => void;
  onOpenChat?: (monitorId: string) => void;
}

export const MonitorProfileView: React.FC<MonitorProfileViewProps> = ({
  monitorId,
  onBack,
  onRequestTutoring,
  onOpenChat,
}) => {
  const {
    currentUser,
    users,
    disciplines,
    monitorProfiles,
    slots,
    updateMonitorProfile,
    deleteSlot,
    toggleSlotActive,
  } = useApp();

  const monitor = users.find(u => u.id === monitorId);
  const profile = monitorProfiles.find(p => p.userId === monitorId);
  const isOwnProfile = currentUser?.id === monitorId;

  const [isEditing, setIsEditing] = useState(false);
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);

  // Edit state
  const [bioEdit, setBioEdit] = useState(profile?.bio || '');
  const [classroomEdit, setClassroomEdit] = useState(profile?.classroom || '');
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>(
    profile?.disciplines || []
  );
  const [topicsList, setTopicsList] = useState<string[]>(profile?.specificTopics || []);
  const [newTopic, setNewTopic] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Reset edit state whenever viewing a different monitor profile
  useEffect(() => {
    setIsEditing(false);
    setNewTopic('');
    setSavedNotice(false);
    if (profile) {
      setBioEdit(profile.bio);
      setClassroomEdit(profile.classroom);
      setSelectedDisciplines(profile.disciplines);
      setTopicsList(profile.specificTopics);
    }
  }, [monitorId]);

  if (!monitor || !profile) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-sm text-[#64748B]">Perfil de monitor não encontrado.</p>
        {onBack && (
          <button
            onClick={onBack}
            className="mt-3 text-xs font-semibold text-[#2878C8] hover:underline cursor-pointer"
          >
            Voltar
          </button>
        )}
      </div>
    );
  }

  const monitorSlots = slots.filter(s => s.monitorId === monitor.id);

  const handleToggleDiscipline = (discName: string) => {
    setSelectedDisciplines(prev =>
      prev.includes(discName)
        ? prev.length > 1
          ? prev.filter(d => d !== discName)
          : prev
        : [...prev, discName]
    );
  };

  const handleAddTopic = () => {
    const clean = newTopic.trim();
    if (clean && !topicsList.includes(clean)) {
      setTopicsList(prev => [...prev, clean]);
      setNewTopic('');
    }
  };

  const handleTopicKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTopic();
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMonitorProfile(monitor.id, {
      bio: bioEdit.trim(),
      classroom: classroomEdit.trim() || 'Sala de Monitoria 101',
      disciplines: selectedDisciplines,
      specificTopics: topicsList.length > 0 ? topicsList : ['Revisão Geral'],
    });
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const shortDay = (day: string) => day.slice(0, 3);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-white border border-slate-200 text-[#163B65] hover:bg-slate-50 transition-colors cursor-pointer"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <UserIcon className="w-6 h-6 text-[#2878C8]" />
            <span>{isOwnProfile ? 'Meu Perfil' : 'Perfil do Monitor'}</span>
          </h1>
        </div>

        {savedNotice && (
          <span className="text-xs font-semibold text-[#16A36A] bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" />
            Alterações salvas
          </span>
        )}
      </div>

      {/* Pending approval banner (RN02) */}
      {isOwnProfile && monitor.status === 'pending_approval' && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">Cadastro aguardando aprovação pedagógica</p>
            <p className="mt-0.5 text-amber-700 leading-relaxed">
              Você já pode configurar suas disciplinas, conteúdos e horários disponíveis abaixo. Assim que a coordenação aprovar seu perfil, ele ficará visível para os estudantes.
            </p>
          </div>
        </div>
      )}

      {/* Main Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Top identity block */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <UserAvatar name={monitor.name} role="monitor" size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-[#163B65]">{monitor.name}</h2>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#EAF3FC] text-[#2878C8]">
                  Monitor
                </span>
              </div>
              <p className="text-sm font-medium text-[#64748B] mt-1">
                {profile.disciplines.join(' · ')}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#64748B]">
                <span className="flex items-center gap-1 font-semibold text-[#163B65]">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums">{profile.ratingAverage.toFixed(1)}</span>
                  <span className="font-normal text-[#64748B]">
                    ({profile.totalSessionsCompleted} atendimentos)
                  </span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2878C8]" />
                  {profile.classroom}
                </span>
              </div>
            </div>
          </div>

          {!isOwnProfile ? (
            <div className="flex items-center gap-2.5 shrink-0">
              {onOpenChat && (
                <button
                  onClick={() => onOpenChat(monitor.id)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#163B65] flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#2878C8]" />
                  <span>Mensagem</span>
                </button>
              )}
              {onRequestTutoring && (
                <button
                  onClick={() => onRequestTutoring(monitor.id)}
                  className="px-5 py-2.5 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Solicitar Monitoria</span>
                </button>
              )}
            </div>
          ) : isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#64748B] cursor-pointer self-start sm:self-center"
            >
              Cancelar edição
            </button>
          ) : null}
        </div>

        {/* Edit Mode Form (Monitor only) */}
        {isEditing && isOwnProfile ? (
          <form onSubmit={handleSaveEdit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#163B65] mb-2">
                Disciplinas atendidas
              </label>
              <div className="flex flex-wrap gap-2">
                {disciplines.map(d => {
                  const selected = selectedDisciplines.includes(d.name);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleToggleDiscipline(d.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#2878C8] border-[#2878C8] text-white'
                          : 'bg-white border-slate-200 text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#163B65] mb-1.5">
                Sobre mim
              </label>
              <textarea
                value={bioEdit}
                onChange={e => setBioEdit(e.target.value)}
                rows={3}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#163B65] mb-1.5">
                Local preferencial de atendimento
              </label>
              <input
                type="text"
                value={classroomEdit}
                onChange={e => setClassroomEdit(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#163B65] mb-1.5">
                Conteúdos específicos
              </label>
              <div className="flex gap-2 mb-2.5">
                <input
                  type="text"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  onKeyDown={handleTopicKeyDown}
                  placeholder="Adicionar conteúdo (ex: Equações de 2º grau)"
                  className="flex-1 text-xs px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                />
                <button
                  type="button"
                  onClick={handleAddTopic}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#163B65] rounded-xl cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topicsList.map(t => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-lg bg-[#EAF3FC] text-[#163B65] text-xs font-medium flex items-center gap-1.5"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => setTopicsList(topicsList.filter(x => x !== t))}
                      className="text-slate-400 hover:text-[#DC4545] cursor-pointer font-bold"
                      aria-label={`Remover ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Salvar perfil
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Sobre mim */}
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#163B65]">Sobre mim</h3>
              <p className="text-sm text-[#64748B] leading-relaxed">{profile.bio}</p>
            </div>

            {/* Conteúdos atendidos */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#163B65]">Conteúdos atendidos</h3>
              <div className="flex flex-wrap gap-2">
                {profile.specificTopics.map(topic => (
                  <span
                    key={topic}
                    className="px-3 py-1.5 rounded-xl bg-[#EAF3FC] text-[#163B65] text-xs font-semibold"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Horários disponíveis */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#163B65]">Horários disponíveis</h3>
                {isOwnProfile && (
                  <button
                    onClick={() => setIsSlotModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Novo horário</span>
                  </button>
                )}
              </div>

              {monitorSlots.length === 0 ? (
                <p className="text-xs text-[#64748B] bg-slate-50 p-4 rounded-xl">
                  Nenhum horário cadastrado no momento.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {monitorSlots.map(slot => {
                    const available = slot.active && !slot.isBooked;
                    return (
                      <div
                        key={slot.id}
                        onClick={() => {
                          if (!isOwnProfile && available && onRequestTutoring) {
                            onRequestTutoring(monitor.id, slot.id);
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-center transition-all ${
                          available
                            ? 'bg-[#EAF3FC] border-blue-200 hover:border-[#2878C8]'
                            : 'bg-slate-50 border-slate-200 opacity-75'
                        } ${!isOwnProfile && available ? 'cursor-pointer' : ''}`}
                      >
                        <p className="text-xs font-bold text-[#163B65]">{shortDay(slot.dayOfWeek)}</p>
                        <p className="text-xs font-semibold text-[#2878C8] tabular-nums mt-0.5">
                          {slot.startTime}–{slot.endTime}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-1" title={slot.location}>
                          {slot.location}
                        </p>

                        {isOwnProfile ? (
                          <div className="flex items-center justify-center gap-2 mt-2.5 pt-2 border-t border-blue-200/60">
                            {slot.isBooked ? (
                              <span
                                className="text-[11px] font-semibold text-amber-700"
                                title="Horário vinculado a um atendimento ativo"
                              >
                                Reservado
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    toggleSlotActive(slot.id);
                                  }}
                                  className="text-[11px] font-semibold text-[#163B65] hover:underline cursor-pointer"
                                  title={slot.active ? 'Pausar horário' : 'Ativar horário'}
                                >
                                  {slot.active ? 'Ativo' : 'Pausado'}
                                </button>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    deleteSlot(slot.id);
                                  }}
                                  className="text-slate-400 hover:text-[#DC4545] cursor-pointer"
                                  title="Remover horário"
                                  aria-label="Remover horário"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`inline-block mt-1.5 text-[10px] font-semibold ${
                              available ? 'text-[#16A36A]' : 'text-[#64748B]'
                            }`}
                          >
                            {slot.isBooked ? 'Ocupado' : slot.active ? 'Disponível' : 'Indisponível'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Full-width Editar Perfil button matching mockup */}
            {isOwnProfile && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setBioEdit(profile.bio);
                    setClassroomEdit(profile.classroom);
                    setSelectedDisciplines(profile.disciplines);
                    setTopicsList(profile.specificTopics);
                    setIsEditing(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-[#EAF3FC] hover:border-[#2878C8]/40 text-xs font-semibold text-[#2878C8] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Editar Perfil</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {isOwnProfile && (
        <SlotModal
          isOpen={isSlotModalOpen}
          onClose={() => setIsSlotModalOpen(false)}
          monitorId={monitor.id}
        />
      )}
    </div>
  );
};
