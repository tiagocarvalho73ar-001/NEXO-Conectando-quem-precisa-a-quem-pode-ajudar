import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { User, UserRole } from '../../types';
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface UsersManagementViewProps {
  mode: 'users' | 'disciplines';
}

export const UsersManagementView: React.FC<UsersManagementViewProps> = ({ mode }) => {
  const {
    currentUser,
    users,
    disciplines,
    adminCreateUser,
    updateUser,
    deleteUser,
    approveMonitor,
    toggleUserStatus,
    addDiscipline,
    resetDemoData,
  } = useApp();

  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;

  // Create/Edit User modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('student');
  const [formGrade, setFormGrade] = useState('2º Ano A');
  const [userModalError, setUserModalError] = useState<string | null>(null);

  // Discipline modal
  const [discModalOpen, setDiscModalOpen] = useState(false);
  const [discName, setDiscName] = useState('');
  const [discCategory, setDiscCategory] = useState<'Exatas' | 'Humanas' | 'Biológicas' | 'Linguagens'>('Exatas');
  const [discDesc, setDiscDesc] = useState('');
  const [discModalError, setDiscModalError] = useState<string | null>(null);

  // In-app confirmation modals (replaces window.confirm for iframe safety)
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<User | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const filteredUsers = users.filter(u => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      (u.grade || '').toLowerCase().includes(term);
    return matchesRole && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, searchTerm]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole('student');
    setFormGrade('2º Ano A - Ensino Médio');
    setUserModalError(null);
    setUserModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormRole(u.role);
    setFormGrade(u.grade || '');
    setUserModalError(null);
    setUserModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setUserModalError(null);
    if (!formName.trim() || !formEmail.trim()) {
      setUserModalError('Preencha nome e e-mail institucional.');
      return;
    }

    const res = editingUser
      ? updateUser(editingUser.id, {
          name: formName.trim(),
          email: formEmail.trim().toLowerCase(),
          role: formRole,
          grade: formGrade.trim(),
        })
      : adminCreateUser({
          name: formName,
          email: formEmail,
          role: formRole,
          grade: formGrade,
        });

    if (!res.ok) {
      setUserModalError(res.error || 'Não foi possível salvar o usuário.');
      return;
    }

    setUserModalOpen(false);
  };

  const handleCreateDiscipline = (e: React.FormEvent) => {
    e.preventDefault();
    setDiscModalError(null);
    if (!discName.trim()) {
      setDiscModalError('Informe o nome da disciplina.');
      return;
    }

    const res = addDiscipline({
      name: discName.trim(),
      category: discCategory,
      icon: 'BookOpen',
      description: discDesc.trim() || `Apoio acadêmico em ${discName.trim()}`,
      demandPercentage: 20,
    });

    if (!res.ok) {
      setDiscModalError(res.error || 'Não foi possível cadastrar a disciplina.');
      return;
    }

    setDiscName('');
    setDiscDesc('');
    setDiscModalOpen(false);
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'student':
        return 'Estudante';
      case 'monitor':
        return 'Monitor';
      case 'teacher':
        return 'Professor';
      case 'admin':
        return 'Coordenação';
    }
  };

  if (mode === 'disciplines') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-[#2878C8]" />
              <span>Disciplinas</span>
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Catálogo de disciplinas ofertadas para busca e monitoria escolar.
            </p>
          </div>

          <button
            onClick={() => {
              setDiscModalError(null);
              setDiscName('');
              setDiscDesc('');
              setDiscModalOpen(true);
            }}
            className="px-4 py-2.5 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Disciplina</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {disciplines.map(d => (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#163B65]">{d.name}</h2>
                  <span className="text-xs text-[#64748B]">{d.category}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#EAF3FC] text-[#163B65] text-xs font-semibold tabular-nums">
                  {d.activeMonitorsCount} {d.activeMonitorsCount === 1 ? 'monitor' : 'monitores'}
                </span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">{d.description}</p>
            </div>
          ))}
        </div>

        {discModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-[#163B65]">Adicionar Disciplina</h3>

              {discModalError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#DC4545] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{discModalError}</span>
                </div>
              )}

              <form onSubmit={handleCreateDiscipline} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">Nome</label>
                  <input
                    type="text"
                    value={discName}
                    onChange={e => setDiscName(e.target.value)}
                    placeholder="Ex: Geografia, Inglês..."
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">Área</label>
                  <select
                    value={discCategory}
                    onChange={e => setDiscCategory(e.target.value as 'Exatas' | 'Humanas' | 'Biológicas' | 'Linguagens')}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Exatas">Exatas</option>
                    <option value="Linguagens">Linguagens</option>
                    <option value="Biológicas">Biológicas</option>
                    <option value="Humanas">Humanas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">Descrição</label>
                  <textarea
                    value={discDesc}
                    onChange={e => setDiscDesc(e.target.value)}
                    rows={2}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDiscModalOpen(false)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2878C8] text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Cadastrar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header matching Mockup 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#2878C8]" />
            <span>Gerenciar Usuários</span>
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Administração de estudantes, monitores e professores cadastrados no NEXO.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setConfirmResetOpen(true)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#64748B] flex items-center gap-1.5 cursor-pointer"
            title="Restaurar dados de demonstração"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restaurar Demo</span>
          </button>

          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Usuário</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 border-b border-slate-200 pb-1 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'student', label: 'Estudantes' },
              { id: 'monitor', label: 'Monitores' },
              { id: 'teacher', label: 'Professores' },
            ] as { id: 'all' | UserRole; label: string }[]
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                roleFilter === tab.id
                  ? 'border-[#2878C8] text-[#163B65]'
                  : 'border-transparent text-[#64748B] hover:text-[#163B65]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar usuário..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
          />
        </div>
      </div>

      {/* Users Table matching Mockup 2 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[#64748B] font-bold bg-slate-50/50">
                <th className="py-3.5 px-5">Nome</th>
                <th className="py-3.5 px-4">Perfil</th>
                <th className="py-3.5 px-4">Turma / Depto</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#64748B]">
                    Nenhum usuário encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map(u => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-[#163B65]">{u.name}</p>
                        <p className="text-[11px] text-[#64748B]">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {getRoleLabel(u.role)}
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B]">{u.grade || '—'}</td>
                      <td className="py-3.5 px-4">
                        {u.status === 'active' ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#16A36A] font-semibold">
                            Ativo
                          </span>
                        ) : u.status === 'pending_approval' ? (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-semibold">
                            Pendente
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-red-50 text-[#DC4545] font-semibold">
                            Suspenso
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          {u.role === 'monitor' && u.status === 'pending_approval' && (
                            <button
                              onClick={() => approveMonitor(u.id)}
                              className="px-2.5 py-1 rounded-lg bg-[#16A36A] text-white font-semibold hover:bg-emerald-700 flex items-center gap-1 cursor-pointer"
                              title="Aprovar monitor"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Aprovar</span>
                            </button>
                          )}

                          {u.role !== 'admin' && !isSelf && (
                            <button
                              onClick={() => toggleUserStatus(u.id)}
                              className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#64748B] hover:bg-slate-100 cursor-pointer"
                            >
                              {u.status === 'active' ? 'Suspender' : 'Ativar'}
                            </button>
                          )}

                          <button
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded-lg text-[#2878C8] hover:bg-[#EAF3FC] cursor-pointer"
                            title="Editar usuário"
                            aria-label={`Editar ${u.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {u.role !== 'admin' && !isSelf && (
                            <button
                              onClick={() => setConfirmDeleteUser(u)}
                              className="p-1.5 rounded-lg text-[#DC4545] hover:bg-red-50 cursor-pointer"
                              title="Excluir usuário"
                              aria-label={`Excluir ${u.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination & Record Count Footer matching Mockup 2 */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40">
          <span className="text-xs text-[#64748B] tabular-nums">
            Exibindo {paginatedUsers.length} de {filteredUsers.length} usuários
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#163B65] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                aria-label="Página anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(page => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    page === safePage
                      ? 'bg-[#2878C8] text-white'
                      : 'text-[#64748B] hover:bg-slate-200/70'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#163B65] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                aria-label="Próxima página"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* LGPD compact institutional note */}
      <div className="flex items-center gap-2 text-xs text-[#64748B] px-1">
        <ShieldCheck className="w-4 h-4 text-[#2878C8] shrink-0" />
        <span>
          Gestão alinhada às diretrizes de privacidade escolar e LGPD (Lei nº 13.709/2018).
        </span>
      </div>

      {/* Create / Edit User Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-[#163B65]">
              {editingUser ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}
            </h3>

            {userModalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#DC4545] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{userModalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#163B65] mb-1">
                  Nome completo
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="Ex: Rafael Lima"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#163B65] mb-1">
                  E-mail institucional
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={e => setFormEmail(e.target.value)}
                  placeholder="rafael.lima@escola.edu.br"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">
                    Perfil
                  </label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value as UserRole)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="student">Estudante</option>
                    <option value="monitor">Monitor</option>
                    <option value="teacher">Professor</option>
                    <option value="admin">Coordenação</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#163B65] mb-1">
                    Turma / Depto
                  </label>
                  <input
                    type="text"
                    value={formGrade}
                    onChange={e => setFormGrade(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  {editingUser ? 'Salvar alterações' : 'Criar usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-[#163B65]">Remover usuário</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Tem certeza de que deseja remover <strong>{confirmDeleteUser.name}</strong> da plataforma? Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDeleteUser(null)}
                className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteUser(confirmDeleteUser.id);
                  setConfirmDeleteUser(null);
                }}
                className="px-4 py-2 bg-[#DC4545] hover:bg-red-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Remover usuário
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Data Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-[#163B65]">Restaurar dados iniciais</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Todos os agendamentos, cadastros e mensagens criados nesta sessão serão substituídos pelos dados originais de demonstração. Deseja continuar?
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Restaurar agora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
