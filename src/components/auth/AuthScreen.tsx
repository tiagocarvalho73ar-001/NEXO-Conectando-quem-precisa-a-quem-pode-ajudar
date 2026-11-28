import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NexoLogo } from '../common/NexoLogo';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User as UserIcon,
  BookOpen,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { UserRole } from '../../types';

interface AuthScreenProps {
  onSuccess: () => void;
  onCancel?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess, onCancel }) => {
  const { currentUser, loginUser, registerUser, switchUser } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [grade, setGrade] = useState('2º Ano A - Ensino Médio');
  const [bio, setBio] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'error' | 'info' | 'success'; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (mode === 'login') {
      if (!email.trim()) {
        setFeedback({ type: 'error', text: 'Informe seu e-mail institucional para acessar.' });
        return;
      }
      if (!password.trim()) {
        setFeedback({ type: 'error', text: 'Digite sua senha de acesso.' });
        return;
      }
      const res = loginUser(email);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error || 'Não foi possível entrar.' });
        return;
      }
      onSuccess();
      return;
    }

    if (!name.trim() || !email.trim()) {
      setFeedback({ type: 'error', text: 'Preencha seu nome completo e e-mail institucional.' });
      return;
    }

    if (password.trim().length < 4) {
      setFeedback({ type: 'error', text: 'A senha deve conter pelo menos 4 caracteres.' });
      return;
    }

    const res = registerUser({
      name: name.trim(),
      email: email.trim(),
      role,
      grade: grade.trim(),
      bio: bio.trim(),
    });

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || 'Erro ao concluir cadastro.' });
      return;
    }

    onSuccess();
  };

  const handleQuickDemo = (userId: string) => {
    switchUser(userId);
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Brand & Illustration Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#163B65] via-[#1B4A7E] to-[#2878C8] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#2878C8]/25 pointer-events-none" />

          <div className="relative z-10 text-center pt-6 space-y-4">
            <div className="flex justify-center">
              <NexoLogo size="lg" variant="light" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold leading-snug text-white max-w-[260px] mx-auto text-balance">
              Conectando quem precisa a quem pode ajudar.
            </h1>
          </div>

          <div className="relative z-10 mt-8 flex justify-center">
            <svg
              viewBox="0 0 320 210"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-72 h-auto"
              aria-hidden="true"
            >
              {/* Soft background glow */}
              <circle cx="160" cy="116" r="84" fill="#FFFFFF" fillOpacity="0.06" />

              {/* Decorative study nodes */}
              <circle cx="52" cy="54" r="4" fill="#93C5FD" fillOpacity="0.55" />
              <circle cx="272" cy="48" r="5" fill="#FBBF24" fillOpacity="0.7" />
              <circle cx="282" cy="126" r="3.5" fill="#93C5FD" fillOpacity="0.45" />

              {/* Stacked colorful books on left */}
              <rect x="44" y="148" width="112" height="20" rx="4" fill="#1E40AF" />
              <rect x="52" y="153" width="84" height="10" rx="2" fill="#EAF3FC" />
              <rect x="52" y="128" width="98" height="20" rx="4" fill="#2878C8" />
              <rect x="60" y="133" width="70" height="10" rx="2" fill="#93C5FD" />
              <rect x="60" y="108" width="82" height="20" rx="4" fill="#D97706" />
              <rect x="68" y="113" width="56" height="10" rx="2" fill="#FDE68A" />

              {/* Graduation cap atop books */}
              <polygon points="101,62 150,82 101,102 52,82" fill="#0F2846" stroke="#60A5FA" strokeWidth="1.5" />
              <path d="M76 92V106C76 110 87 114 101 114C115 114 126 110 126 106V92" fill="#163B65" />
              <line x1="142" y1="84" x2="142" y2="108" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
              <circle cx="142" cy="111" r="4" fill="#FBBF24" />

              {/* Glowing open laptop on right */}
              <rect x="166" y="88" width="112" height="72" rx="8" fill="#0F2846" stroke="#93C5FD" strokeWidth="2.5" />
              <rect x="174" y="96" width="96" height="56" rx="4" fill="#EAF3FC" />
              <rect x="184" y="106" width="44" height="7" rx="3.5" fill="#2878C8" />
              <rect x="184" y="120" width="76" height="5" rx="2.5" fill="#94A3B8" />
              <rect x="184" y="130" width="60" height="5" rx="2.5" fill="#94A3B8" />
              <circle cx="252" cy="110" r="8" fill="#16A36A" fillOpacity="0.2" />
              <path d="M248.5 110L251 112.5L255.5 107.5" stroke="#16A36A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M152 160H292L282 168H162L152 160Z" fill="#CBD5E1" />

              {/* Ground surface */}
              <rect x="28" y="168" width="268" height="8" rx="4" fill="#93C5FD" fillOpacity="0.35" />
            </svg>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            {currentUser && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2878C8] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para o painel ({currentUser.name})</span>
              </button>
            )}

            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#163B65] tracking-tight">
                {mode === 'login' ? 'Bem-vindo ao NEXO!' : 'Solicite seu cadastro'}
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                {mode === 'login'
                  ? 'Acesse sua conta para continuar.'
                  : 'Crie seu acesso como estudante, monitor ou professor.'}
              </p>
            </div>

            <div className="flex border-b border-slate-200 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setFeedback(null);
                }}
                className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'border-[#2878C8] text-[#163B65]'
                    : 'border-transparent text-[#64748B] hover:text-[#163B65]'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFeedback(null);
                }}
                className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'border-[#2878C8] text-[#163B65]'
                    : 'border-transparent text-[#64748B] hover:text-[#163B65]'
                }`}
              >
                Cadastrar
              </button>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs mb-4 flex items-center gap-2 ${
                  feedback.type === 'error'
                    ? 'bg-red-50 border border-red-200 text-[#DC4545]'
                    : feedback.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-[#16A36A]'
                    : 'bg-[#EAF3FC] border border-blue-200 text-[#163B65]'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Perfil de usuário
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { value: 'student', label: 'Estudante' },
                          { value: 'monitor', label: 'Monitor' },
                          { value: 'teacher', label: 'Professor' },
                        ] as { value: UserRole; label: string }[]
                      ).map(item => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setRole(item.value)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            role === item.value
                              ? 'border-[#2878C8] bg-[#EAF3FC] text-[#163B65]'
                              : 'border-slate-200 text-[#64748B] hover:bg-slate-50'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome completo
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Ex: Ana Clara Souza"
                        className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  E-mail institucional
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="clara.menezes@escola.edu.br"
                    className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                    required
                  />
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Turma / Série ou Departamento
                    </label>
                    <div className="relative">
                      <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={grade}
                        onChange={e => setGrade(e.target.value)}
                        placeholder="Ex: 2º Ano A - Ensino Médio"
                        className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                      />
                    </div>
                  </div>

                  {role === 'monitor' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Breve apresentação (opcional)
                      </label>
                      <textarea
                        value={bio}
                        onChange={e => setBio(e.target.value)}
                        rows={2}
                        placeholder="Conteúdos em que você pode ajudar os colegas..."
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                      />
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2878C8]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Mostrar ou ocultar senha"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-[#64748B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-[#2878C8] focus:ring-[#2878C8]"
                    />
                    <span>Manter conectado</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback({
                        type: 'info',
                        text: 'Para redefinir sua senha escolar, utilize um dos acessos rápidos abaixo ou contate a coordenação.',
                      })
                    }
                    className="text-[#2878C8] hover:underline font-medium cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {mode === 'register' && role === 'monitor' && (
                <p className="text-[11px] text-[#64748B] bg-[#EAF3FC] p-2.5 rounded-xl">
                  Cadastros de monitores passam por aprovação da coordenação pedagógica antes da abertura da agenda.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 bg-[#2878C8] hover:bg-[#1f66ac] text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{mode === 'login' ? 'Entrar' : 'Criar conta'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-7 pt-5 border-t border-slate-100">
              <p className="text-xs text-center text-[#64748B] mb-3">
                Acesso rápido para demonstração dos perfis:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'user_student_1', label: 'Estudante' },
                  { id: 'user_monitor_1', label: 'Monitor' },
                  { id: 'user_teacher_1', label: 'Professor' },
                  { id: 'user_admin_1', label: 'Coordenação' },
                ].map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuickDemo(p.id)}
                    className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-[#2878C8] hover:bg-[#EAF3FC] text-xs font-semibold text-[#163B65] transition-colors cursor-pointer text-center"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
