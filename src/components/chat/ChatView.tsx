import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../common/UserAvatar';
import { Send, MessageSquare, CheckCheck, User as UserIcon, Calendar } from 'lucide-react';

interface ChatViewProps {
  initialTargetUserId?: string;
  onViewMonitorProfile?: (monitorId: string) => void;
  onRequestTutoring?: (monitorId: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  initialTargetUserId,
  onViewMonitorProfile,
  onRequestTutoring,
}) => {
  const { currentUser, users, messages, sendMessage, appointments } = useApp();

  const contactList = useMemo(() => {
    const relatedUserIds = Array.from(
      new Set([
        ...messages
          .filter(m => m.senderId === currentUser?.id || m.receiverId === currentUser?.id)
          .map(m => (m.senderId === currentUser?.id ? m.receiverId : m.senderId)),
        ...appointments
          .filter(a => a.studentId === currentUser?.id || a.monitorId === currentUser?.id)
          .map(a => (a.studentId === currentUser?.id ? a.monitorId : a.studentId)),
        ...(initialTargetUserId ? [initialTargetUserId] : []),
      ])
    ).filter(id => id !== currentUser?.id);

    return relatedUserIds.length > 0
      ? users.filter(u => relatedUserIds.includes(u.id))
      : users.filter(u => u.id !== currentUser?.id);
  }, [messages, appointments, currentUser?.id, initialTargetUserId, users]);

  const [activeContactId, setActiveContactId] = useState<string>(() => {
    if (
      initialTargetUserId &&
      initialTargetUserId !== currentUser?.id &&
      users.some(u => u.id === initialTargetUserId)
    ) {
      return initialTargetUserId;
    }
    return contactList[0]?.id || '';
  });

  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTargetUserId && initialTargetUserId !== currentUser?.id) {
      setActiveContactId(initialTargetUserId);
    }
  }, [initialTargetUserId, currentUser?.id]);

  useEffect(() => {
    if (
      !activeContactId ||
      activeContactId === currentUser?.id ||
      !contactList.some(u => u.id === activeContactId)
    ) {
      setActiveContactId(contactList[0]?.id || '');
    }
  }, [currentUser?.id, contactList, activeContactId]);

  const activeContact = users.find(u => u.id === activeContactId);

  const conversationMessages = messages.filter(
    m =>
      (m.senderId === currentUser?.id && m.receiverId === activeContactId) ||
      (m.senderId === activeContactId && m.receiverId === currentUser?.id)
  );

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages.length, activeContactId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContactId) return;
    sendMessage(activeContactId, inputText);
    setInputText('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
          <MessageSquare className="w-6 h-6 text-[#2878C8]" />
          <span>Chat</span>
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Comunicação direta entre estudantes, monitores e professores.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden h-[580px] flex flex-col md:flex-row">
        {/* Left Contacts List */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col bg-slate-50/40 max-h-48 md:max-h-full">
          <div className="px-4 py-3 border-b border-slate-200 bg-white">
            <span className="text-xs font-bold text-[#163B65]">Conversas recentes</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {contactList.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                Nenhum contato disponível.
              </div>
            ) : (
              contactList.map(contact => {
                const isSelected = contact.id === activeContactId;
                const lastMsg = messages
                  .filter(
                    m =>
                      (m.senderId === currentUser?.id && m.receiverId === contact.id) ||
                      (m.senderId === contact.id && m.receiverId === currentUser?.id)
                  )
                  .slice(-1)[0];

                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => setActiveContactId(contact.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#EAF3FC]' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <UserAvatar name={contact.name} role={contact.role} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#163B65] truncate">
                          {contact.name}
                        </p>
                        {lastMsg && (
                          <span className="text-[10px] text-[#64748B] tabular-nums shrink-0">
                            {lastMsg.timestamp.split(' ')[1] || ''}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                        {lastMsg ? lastMsg.text : contact.grade || contact.role}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Conversation Pane */}
        <div className="flex-1 flex flex-col bg-white min-h-0">
          {activeContact ? (
            <>
              {/* Active Contact Header */}
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 bg-white shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar name={activeContact.name} role={activeContact.role} size="sm" />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[#163B65] truncate">
                      {activeContact.name}
                    </h2>
                    <div className="flex items-center gap-2 text-[11px] font-medium truncate">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          activeContact.status === 'active'
                            ? 'text-[#16A36A]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            activeContact.status === 'active'
                              ? 'bg-[#16A36A]'
                              : 'bg-slate-400'
                          }`}
                        />
                        {activeContact.status === 'active' ? 'Online' : 'Offline'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[#64748B] truncate">
                        {activeContact.role === 'monitor'
                          ? 'Monitor'
                          : activeContact.role === 'teacher'
                          ? 'Professor'
                          : activeContact.role === 'admin'
                          ? 'Coordenação'
                          : 'Estudante'}
                        {activeContact.grade ? ` (${activeContact.grade})` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {activeContact.role === 'monitor' && (onViewMonitorProfile || onRequestTutoring) && (
                  <div className="flex items-center gap-2 shrink-0">
                    {onViewMonitorProfile && (
                      <button
                        type="button"
                        onClick={() => onViewMonitorProfile(activeContact.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#EAF3FC] hover:bg-blue-100 text-[#2878C8] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Ver perfil do monitor"
                      >
                        <UserIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Ver perfil</span>
                      </button>
                    )}
                    {onRequestTutoring && (
                      <button
                        type="button"
                        onClick={() => onRequestTutoring(activeContact.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Solicitar monitoria"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Solicitar</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Messages Feed */}
              <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#F8FAFC]">
                {conversationMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-xs text-[#64748B]">
                    <MessageSquare className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="font-semibold text-[#163B65]">Inicie uma conversa</p>
                    <p className="mt-1 max-w-xs">
                      Combine horários, sala ou envie dúvidas sobre os exercícios antes da sessão.
                    </p>
                  </div>
                ) : (
                  conversationMessages.map(msg => {
                    const isMine = msg.senderId === currentUser?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                            isMine
                              ? 'bg-[#2878C8] text-white rounded-br-xs shadow-2xs'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs shadow-2xs'
                          }`}
                        >
                          <p>{msg.text}</p>
                        </div>
                        <div className="flex items-center gap-1 mt-1 px-1">
                          <span className="text-[10px] text-[#64748B] tabular-nums">
                            {msg.timestamp.split(' ')[1] || msg.timestamp}
                          </span>
                          {isMine && <CheckCheck className="w-3 h-3 text-[#2878C8]" />}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Quick shortcuts */}
              <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-[11px] shrink-0">
                {[
                  'Olá! Já separei os exercícios.',
                  'Estou na sala combinada.',
                  'Chegarei em 5 minutos.',
                ].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => sendMessage(activeContactId, preset)}
                    className="px-2.5 py-1 rounded-lg bg-[#EAF3FC] hover:bg-blue-100 text-[#163B65] font-medium whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2.5 shrink-0"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="Digite uma mensagem..."
                  className="flex-1 text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8] bg-[#F8FAFC]"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 px-4 bg-[#2878C8] hover:bg-[#1f66ac] disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                  aria-label="Enviar mensagem"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
              Selecione um contato para conversar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
