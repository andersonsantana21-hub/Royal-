import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, Save, Trash2, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  createLead,
  subscribeUserFavorites,
  subscribeUserLeads,
  toggleFavorite,
  upsertUserProfile,
} from '../services/firestoreService';
import type { Favorite, Lead } from '../types';
import {
  formatCurrencyBRL,
  generateProposalProtocol,
  LEAD_STATUS_LABELS,
} from '../utils/formatters';

type AuthMode = 'login' | 'register' | 'reset';

export const AccountPage: React.FC = () => {
  const {
    user,
    profile,
    loading,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    logout,
    refreshProfile,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Auth form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Manaus');
  const [state, setState] = useState('AM');
  const [lgpdConsent, setLgpdConsent] = useState(false);

  // Authenticated customer data
  const [myLeads, setMyLeads] = useState<Lead[]>([]);
  const [myFavorites, setMyFavorites] = useState<Favorite[]>([]);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setMyLeads([]);
      setMyFavorites([]);
      return;
    }
    setEditName(profile?.name || user.displayName || '');
    setEditPhone(profile?.phone || '');
    setEditCity(profile?.city || 'Manaus');
    setEditState(profile?.state || 'AM');

    const unsubLeads = subscribeUserLeads(user.uid, setMyLeads);
    const unsubFavs = subscribeUserFavorites(user.uid, setMyFavorites);
    return () => {
      unsubLeads();
      unsubFavs();
    };
  }, [user, profile]);

  const mapAuthError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('operation-not-allowed')) {
      return 'O login por e-mail/senha precisa ser ativado em Authentication > Sign-in method no Console do Firebase, ou utilize "Entrar com Google".';
    }
    if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
      return 'E-mail ou senha incorretos.';
    }
    if (msg.includes('email-already-in-use')) {
      return 'Este e-mail já possui cadastro. Tente entrar ou recuperar sua senha.';
    }
    if (msg.includes('weak-password')) {
      return 'Use uma senha com pelo menos 6 caracteres.';
    }
    return 'Não foi possível concluir a autenticação. Verifique os dados ou tente entrar com Google.';
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else if (mode === 'register') {
        if (!lgpdConsent) {
          setAuthError('É necessário aceitar a Política de Privacidade (LGPD) para criar conta.');
          setBusy(false);
          return;
        }
        await registerWithEmail({ name, email, password, phone, city, state });
      } else {
        await resetPassword(email);
        setAuthInfo('Enviamos um e-mail com instruções para redefinir sua senha.');
      }
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileMsg(null);
    setBusy(true);
    try {
      await upsertUserProfile({
        uid: user.uid,
        name: editName,
        email: user.email || '',
        phone: editPhone,
        city: editCity,
        state: editState,
      });
      await refreshProfile();
      setProfileMsg('Dados pessoais atualizados com sucesso.');
    } catch {
      setProfileMsg('Erro ao atualizar dados pessoais.');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestDeletion = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await createLead({
        protocol: generateProposalProtocol(),
        userId: user.uid,
        type: 'contato',
        name: editName || user.displayName || 'Cliente',
        email: user.email || '',
        phone: editPhone || '(92) 00000-0000',
        notes: 'Solicitação formal de exclusão de dados pessoais (LGPD).',
        origin: 'Área do Cliente - LGPD',
        lgpdPurpose: 'Solicitação de exclusão de dados pessoais conforme LGPD',
      });
      setProfileMsg('Solicitação de exclusão registrada com protocolo LGPD.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-64 rounded-2xl bg-[#111111] border border-[#252525] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#111111] border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A24A]">
              Área do Cliente
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">
              {mode === 'login' && 'Entrar na sua conta'}
              {mode === 'register' && 'Criar conta Royal Car'}
              {mode === 'reset' && 'Recuperar senha'}
            </h1>
            <p className="text-xs text-[#A5A5A5] mt-1">
              Acompanhe propostas enviadas, veículos favoritos e mantenha seus dados atualizados.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#080808] border border-[#252525]">
            {(
              [
                ['login', 'Entrar'],
                ['register', 'Criar conta'],
                ['reset', 'Senha'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setAuthError(null);
                  setAuthInfo(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === key ? 'bg-[#C9A24A] text-[#080808]' : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-200">
              {authError}
            </div>
          )}
          {authInfo && (
            <div className="p-3 rounded-lg bg-[#1A160C] border border-[#C9A24A]/50 text-xs text-[#E5C77D]">
              {authInfo}
            </div>
          )}

          <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="acc-name" className="block text-xs font-medium text-[#A5A5A5] mb-1">
                  Nome completo *
                </label>
                <input
                  id="acc-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
              </div>
            )}

            <div>
              <label htmlFor="acc-email" className="block text-xs font-medium text-[#A5A5A5] mb-1">
                E-mail *
              </label>
              <input
                id="acc-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label htmlFor="acc-pass" className="block text-xs font-medium text-[#A5A5A5] mb-1">
                  Senha *
                </label>
                <input
                  id="acc-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                />
              </div>
            )}

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="acc-phone"
                      className="block text-xs font-medium text-[#A5A5A5] mb-1"
                    >
                      Telefone/WhatsApp
                    </label>
                    <input
                      id="acc-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="acc-city"
                      className="block text-xs font-medium text-[#A5A5A5] mb-1"
                    >
                      Cidade
                    </label>
                    <input
                      id="acc-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A24A]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-[#A5A5A5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lgpdConsent}
                    onChange={(e) => setLgpdConsent(e.target.checked)}
                    className="mt-0.5 accent-[#C9A24A]"
                  />
                  <span>
                    Concordo com a{' '}
                    <Link to="/privacidade" className="text-[#E5C77D] underline">
                      Política de Privacidade (LGPD)
                    </Link>
                    . *
                  </span>
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-lg bg-[#C9A24A] text-[#080808] text-sm font-bold hover:bg-[#E5C77D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {busy
                ? 'Processando...'
                : mode === 'login'
                  ? 'Entrar'
                  : mode === 'register'
                    ? 'Criar conta'
                    : 'Enviar link de recuperação'}
            </button>
          </form>

          <div className="relative py-1">
            <div className="border-t border-[#252525]" />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2 bg-[#111111] px-3 text-[11px] text-[#A5A5A5]">
              ou
            </span>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void signInWithGoogle().catch((e) => setAuthError(mapAuthError(e)))}
            className="w-full py-3 rounded-lg border border-[#252525] text-sm font-semibold text-white hover:border-[#C9A24A] transition-colors cursor-pointer"
          >
            Continuar com Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#252525] pb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#C9A24A]/15 border border-[#C9A24A]/40 flex items-center justify-center text-[#C9A24A]">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Olá, {profile?.name || user.displayName || 'Cliente'}
            </h1>
            <p className="text-xs text-[#A5A5A5]">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-[#A5A5A5] hover:text-white hover:border-[#C9A24A] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sair da conta
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Dados Pessoais */}
        <section className="lg:col-span-5 bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-white">Meus dados cadastrais</h2>
          {profileMsg && (
            <p className="text-xs text-[#E5C77D] bg-[#1A160C] border border-[#C9A24A]/40 rounded-lg p-3">
              {profileMsg}
            </p>
          )}
          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Nome completo</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A5A5A5] mb-1">Telefone / WhatsApp</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A5A5A5] mb-1">Cidade</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A5A5A5] mb-1">Estado</label>
                <input
                  type="text"
                  maxLength={2}
                  value={editState}
                  onChange={(e) => setEditState(e.target.value.toUpperCase())}
                  className="w-full rounded-lg bg-[#080808] border border-[#252525] px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#C9A24A] text-[#080808] text-xs font-bold hover:bg-[#E5C77D] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Salvar alterações
            </button>
          </form>

          <div className="pt-4 border-t border-[#252525]">
            <button
              type="button"
              onClick={() => void handleRequestDeletion()}
              className="text-xs text-[#A5A5A5] hover:text-red-400 underline cursor-pointer"
            >
              Solicitar exclusão dos meus dados (LGPD)
            </button>
          </div>
        </section>

        {/* Propostas e Favoritos */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Minhas propostas e solicitações</h2>
            {myLeads.length === 0 ? (
              <p className="text-sm text-[#A5A5A5]">
                Você ainda não enviou propostas autenticado nesta conta.{' '}
                <Link to="/estoque" className="text-[#E5C77D] underline">
                  Ver veículos disponíveis
                </Link>
              </p>
            ) : (
              <div className="space-y-3">
                {myLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-4 rounded-xl bg-[#080808] border border-[#252525] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-mono-tabular text-[#C9A24A]">{lead.protocol}</p>
                      <p className="text-sm font-semibold text-white">
                        {lead.vehicleTitle || lead.origin}
                      </p>
                      <p className="text-xs text-[#A5A5A5]">
                        {lead.paymentMethod || lead.type}
                        {lead.vehiclePrice ? ` · ${formatCurrencyBRL(lead.vehiclePrice)}` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#E5C77D]">
                      {LEAD_STATUS_LABELS[lead.status]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#111111] border border-[#252525] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#C9A24A]" />
              <h2 className="text-lg font-bold text-white">Veículos favoritos</h2>
            </div>
            {myFavorites.length === 0 ? (
              <p className="text-sm text-[#A5A5A5]">
                Nenhum veículo favoritado no momento. Ao visitar um anúncio, clique em "Salvar
                favorito".
              </p>
            ) : (
              <div className="space-y-2.5">
                {myFavorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="p-3.5 rounded-xl bg-[#080808] border border-[#252525] flex items-center justify-between gap-3"
                  >
                    <Link
                      to={`/veiculo/${fav.vehicleId}`}
                      className="text-sm font-medium text-white hover:text-[#E5C77D]"
                    >
                      {fav.vehicleTitle || fav.vehicleId}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remover ${fav.vehicleTitle || 'veículo'} dos favoritos`}
                      onClick={() =>
                        void toggleFavorite(user.uid, fav.vehicleId, fav.vehicleTitle || '', true)
                      }
                      className="p-1.5 text-[#A5A5A5] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
