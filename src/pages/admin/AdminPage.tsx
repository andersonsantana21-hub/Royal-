import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellRing,
  Car,
  FileText,
  FolderPlus,
  LayoutDashboard,
  Lock,
  LogOut,
  MailCheck,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { isBootstrapAdminEmail, useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import {
  registerAdminFcmNotifications,
  subscribeForegroundFcmMessages,
  triggerBrowserLeadNotification,
} from '../../services/fcmService';
import {
  subscribeAdminCustomers,
  subscribeAdminLeads,
  subscribeAdminVehicles,
} from '../../services/firestoreService';
import type { CustomerRecord, Lead, Vehicle } from '../../types';
import { RoyalLogo } from '../../components/RoyalLogo';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminVehiclesTab } from './AdminVehiclesTab';
import { AdminLeadsTab } from './AdminLeadsTab';
import { AdminCustomersTab } from './AdminCustomersTab';
import { AdminCustomTabsTab } from './AdminCustomTabsTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'dashboard' | 'vehicles' | 'leads' | 'customers' | 'tabs' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    user,
    isAdmin,
    hasPasswordProvider,
    loading,
    signInWithEmail,
    resetPassword,
    sendVerification,
    refreshProfile,
    logout,
  } = useAuth();
  const { settings } = useStore();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submittingLogin, setSubmittingLogin] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginInfo, setLoginInfo] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);

  // Notificações em tempo real e push FCM para novos leads
  const [newLeadBanner, setNewLeadBanner] = useState<{ title: string; subtitle: string } | null>(
    null
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [fcmMessage, setFcmMessage] = useState<string | null>(null);
  const [fcmActive, setFcmActive] = useState(false);
  const seenLeadIds = useRef<Set<string>>(new Set());
  const initializedLeads = useRef(false);

  const canAccessAdmin = Boolean(user && isAdmin && hasPasswordProvider);

  useEffect(() => {
    if (!canAccessAdmin || !user) return;
    const unsubV = subscribeAdminVehicles(setVehicles);
    const unsubC = subscribeAdminCustomers(setCustomers);
    const unsubL = subscribeAdminLeads((list) => {
      setLeads(list);
      if (!initializedLeads.current) {
        list.forEach((l) => seenLeadIds.current.add(l.id));
        initializedLeads.current = true;
        return;
      }
      const newest = list.find((l) => !seenLeadIds.current.has(l.id));
      list.forEach((l) => seenLeadIds.current.add(l.id));
      if (newest) {
        const title = `Novo lead recebido em tempo real: ${newest.name}`;
        const subtitle = `${newest.vehicleTitle || newest.origin} · Protocolo ${newest.protocol}`;
        setNewLeadBanner({ title, subtitle });
        void triggerBrowserLeadNotification({
          title: 'Novo Lead — Royal Car Manaus',
          body: `${newest.name} (${newest.phone}) — ${newest.vehicleTitle || newest.origin}`,
          url: '/admin',
        });
      }
    });

    let unsubFcm: () => void = () => {};
    void subscribeForegroundFcmMessages((payload) => {
      setNewLeadBanner({ title: payload.title, subtitle: payload.body });
    }).then((fn) => {
      unsubFcm = fn;
    });

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      setFcmActive(true);
    }

    return () => {
      unsubV();
      unsubC();
      unsubL();
      unsubFcm();
    };
  }, [canAccessAdmin, user]);

  const handleEnableFcm = async () => {
    if (!user) return;
    const res = await registerAdminFcmNotifications(user.uid);
    setFcmMessage(res.message);
    if (res.status === 'registered' || res.status === 'vapid_missing') {
      setFcmActive(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-royal-bg flex items-center justify-center p-6">
        <div className="w-full max-w-md h-48 rounded-2xl bg-royal-surface border border-[#252525] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-royal-bg flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-royal-surface border border-[#252525] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <RoyalLogo logoUrl={settings.logoUrl} compact />
            <Link to="/" className="text-xs text-[#A5A5A5] hover:text-white">
              Voltar ao site
            </Link>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-royal-accent">
              <Lock className="w-3.5 h-3.5" />
              Acesso Restrito
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">Painel Administrativo</h1>
            <p className="text-xs text-[#A5A5A5] mt-1 leading-relaxed">
              Exclusivo para administrador autorizado com e-mail e senha.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-200">
              {loginError}
            </div>
          )}

          {loginInfo && (
            <div className="p-3 rounded-lg bg-royal-bg border border-royal-accent/50 text-xs text-royal-accent-light">
              {loginInfo}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginError(null);
              setLoginInfo(null);
              setSubmittingLogin(true);
              try {
                await signInWithEmail(email, password);
              } catch (err: unknown) {
                const code =
                  typeof err === 'object' && err !== null && 'code' in err
                    ? String((err as { code?: string }).code)
                    : '';
                const msg =
                  typeof err === 'object' && err !== null && 'message' in err
                    ? String((err as { message?: string }).message)
                    : '';
                if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
                  setLoginError('E-mail ou senha incorretos.');
                } else if (
                  code === 'auth/operation-not-allowed' ||
                  code === 'auth/password-login-disabled' ||
                  msg.includes('PASSWORD_LOGIN_DISABLED')
                ) {
                  setLoginError(
                    'O provedor E-mail/Senha ainda está desativado no Console do Firebase (Authentication > Sign-in method). Ative-o para liberar o login administrativo.'
                  );
                } else if (code === 'auth/too-many-requests') {
                  setLoginError('Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.');
                } else {
                  setLoginError('Não foi possível autenticar. Confira o e-mail e a senha de administrador.');
                }
              } finally {
                setSubmittingLogin(false);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="admin-email" className="block text-xs text-[#A5A5A5] mb-1">
                E-mail do administrador *
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@royalcar.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:border-royal-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs text-[#A5A5A5] mb-1">
                Senha *
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3.5 py-2.5 text-sm text-white focus:border-royal-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingLogin}
              className="w-full py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-bold hover:bg-royal-accent-light transition-colors cursor-pointer disabled:opacity-60"
            >
              {submittingLogin ? 'Verificando acesso...' : 'Entrar com e-mail e senha'}
            </button>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={async () => {
                  setLoginError(null);
                  setLoginInfo(null);
                  if (!email.trim()) {
                    setLoginError('Digite seu e-mail administrativo acima para redefinir a senha.');
                    return;
                  }
                  try {
                    await resetPassword(email);
                    setLoginInfo(
                      'Se o e-mail estiver cadastrado como administrador, enviaremos um link para redefinir a senha.'
                    );
                  } catch {
                    setLoginError('Não foi possível enviar o link de redefinição agora.');
                  }
                }}
                className="text-xs text-[#A5A5A5] hover:text-royal-accent-light cursor-pointer"
              >
                Esqueci minha senha
              </button>
              <span className="text-[11px] text-[#A5A5A5]">Protegido por Firebase Rules</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!canAccessAdmin) {
    const needsEmailVerification =
      hasPasswordProvider &&
      isBootstrapAdminEmail(user.email) &&
      !user.emailVerified;

    return (
      <div className="min-h-screen bg-royal-bg flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-royal-surface border border-[#252525] rounded-2xl p-8 text-center space-y-4">
          {needsEmailVerification ? (
            <>
              <MailCheck className="w-10 h-10 text-royal-accent mx-auto" />
              <h1 className="text-xl font-bold text-white">Confirme seu e-mail de administrador</h1>
              <p className="text-xs text-[#A5A5A5] leading-relaxed">
                A conta <strong className="text-white">{user.email}</strong> autenticou com sucesso,
                mas o Firebase exige que o e-mail esteja verificado para liberar gravações protegidas.
              </p>
              {verifyNotice && (
                <p className="p-2.5 rounded-lg bg-royal-bg border border-royal-accent/40 text-xs text-royal-accent-light">
                  {verifyNotice}
                </p>
              )}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await sendVerification();
                      setVerifyNotice('Link de verificação enviado para sua caixa de entrada.');
                    } catch {
                      setVerifyNotice('Não foi possível enviar o link agora. Tente em alguns instantes.');
                    }
                  }}
                  className="w-full py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
                >
                  Enviar e-mail de verificação
                </button>
                <button
                  type="button"
                  onClick={() => void refreshProfile()}
                  className="w-full py-2.5 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-royal-accent cursor-pointer"
                >
                  Já verifiquei meu e-mail — atualizar acesso
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="text-xs text-[#A5A5A5] hover:text-white pt-1 cursor-pointer"
                >
                  Sair e trocar conta
                </button>
              </div>
            </>
          ) : (
            <>
              <ShieldAlert className="w-10 h-10 text-royal-accent mx-auto" />
              <h1 className="text-xl font-bold text-white">
                {!hasPasswordProvider
                  ? 'Acesso exclusivo por e-mail e senha'
                  : 'Permissão administrativa necessária'}
              </h1>
              <p className="text-xs text-[#A5A5A5] leading-relaxed">
                {!hasPasswordProvider ? (
                  <>
                    Você está conectado como <strong className="text-white">{user.email}</strong> via
                    login social. O Painel Administrativo aceita exclusivamente acesso direto com{' '}
                    <strong className="text-white">e-mail e senha</strong> de administrador.
                  </>
                ) : (
                  <>
                    A conta <strong className="text-white">{user.email}</strong> não está autorizada
                    como administradora no servidor. O acesso é protegido por regras de segurança no
                    Firestore.
                  </>
                )}
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  to="/"
                  className="px-4 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white"
                >
                  Ir para o site
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
                >
                  Entrar com e-mail e senha
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const pendingLeads = leads.filter(
    (l) => l.status === 'novo_lead' || l.status === 'aguardando_contato'
  );

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'vehicles', label: 'Veículos & Estoque', icon: <Car className="w-4 h-4" /> },
    { id: 'leads', label: 'Propostas', icon: <FileText className="w-4 h-4" /> },
    { id: 'customers', label: 'Clientes CRM', icon: <Users className="w-4 h-4" /> },
    { id: 'tabs', label: 'Abas & Páginas', icon: <FolderPlus className="w-4 h-4" /> },
    { id: 'settings', label: 'Visual, Cores & Textos', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-royal-bg text-white flex flex-col lg:flex-row">
      {/* Sidebar Desktop / Nav Mobile */}
      <aside className="lg:w-64 bg-royal-surface border-b lg:border-b-0 lg:border-r border-[#252525] p-4 lg:p-6 flex flex-col justify-between gap-4 shrink-0">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2">
            <RoyalLogo logoUrl={settings.logoUrl} compact />
            <Link to="/" className="text-xs text-[#A5A5A5] hover:text-royal-accent-light shrink-0">
              Ver site
            </Link>
          </div>

          <nav aria-label="Menu administrativo" className="flex lg:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-royal-accent text-royal-bg'
                    : 'text-[#A5A5A5] hover:text-white hover:bg-[#191919]'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block pt-4 border-t border-[#252525] space-y-3">
          <p className="text-[11px] text-[#A5A5A5] truncate">{user.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 text-xs text-[#A5A5A5] hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-[#252525] flex items-center justify-between gap-4 bg-royal-bg">
          <p className="text-xs text-[#A5A5A5]">
            Painel Administrativo /{' '}
            <span className="text-white font-semibold">
              {navItems.find((n) => n.id === tab)?.label}
            </span>
          </p>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleEnableFcm()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                fcmActive
                  ? 'border-royal-accent/60 text-royal-accent-light bg-royal-accent/10'
                  : 'border-[#252525] text-[#A5A5A5] hover:text-white hover:border-royal-accent'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {fcmActive ? 'Push FCM Ativo' : 'Ativar Push FCM'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notificações de leads em tempo real"
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-royal-accent cursor-pointer"
            >
              <Bell className="w-4 h-4 text-royal-accent" />
              <span className="font-mono-tabular">{pendingLeads.length}</span>
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 bg-royal-surface border border-[#252525] rounded-xl p-4 shadow-2xl z-40 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Leads pendentes em tempo real
                </h3>
                {pendingLeads.length === 0 ? (
                  <p className="text-xs text-[#A5A5A5]">Nenhum lead aguardando atendimento.</p>
                ) : (
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {pendingLeads.slice(0, 6).map((l) => (
                      <li
                        key={l.id}
                        className="p-2.5 rounded-lg bg-royal-bg border border-[#252525] text-xs"
                      >
                        <p className="font-semibold text-white">{l.name}</p>
                        <p className="text-[#A5A5A5]">
                          {l.vehicleTitle || l.origin} · {l.protocol}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setTab('leads');
                  }}
                  className="w-full py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
                >
                  Abrir funil de vendas
                </button>
              </div>
            )}
          </div>
        </header>

        {fcmMessage && (
          <div className="mx-4 sm:mx-8 mt-4 rounded-xl bg-royal-surface border border-[#252525] px-4 py-3 text-xs text-royal-accent-light flex items-center justify-between gap-3">
            <span>{fcmMessage}</span>
            <button
              type="button"
              onClick={() => setFcmMessage(null)}
              className="text-[#A5A5A5] hover:text-white cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}

        {newLeadBanner && (
          <div
            role="status"
            className="mx-4 sm:mx-8 mt-4 p-4 rounded-xl bg-royal-surface border border-royal-accent flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="text-xs">
              <p className="font-bold text-royal-accent-light">{newLeadBanner.title}</p>
              <p className="text-white/90">{newLeadBanner.subtitle}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setTab('leads');
                  setNewLeadBanner(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
              >
                Ver no Funil
              </button>
              <button
                type="button"
                onClick={() => setNewLeadBanner(null)}
                className="px-3 py-1.5 rounded-lg border border-[#252525] text-xs text-white cursor-pointer"
              >
                Dispensar
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8">
          {tab === 'dashboard' && (
            <AdminDashboardTab vehicles={vehicles} leads={leads} customers={customers} />
          )}
          {tab === 'vehicles' && <AdminVehiclesTab vehicles={vehicles} />}
          {tab === 'leads' && <AdminLeadsTab leads={leads} />}
          {tab === 'customers' && <AdminCustomersTab customers={customers} />}
          {tab === 'tabs' && <AdminCustomTabsTab />}
          {tab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
};
