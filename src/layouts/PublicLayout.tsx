import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, MessageCircle, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { RoyalLogo } from '../components/RoyalLogo';
import { OfflineIndicator, PWAInstallButton } from '../components/PWAInstallButton';
import { RoyalAssistantWidget } from '../components/RoyalAssistantWidget';
import { WhatsAppFloatingButton } from '../components/WhatsAppFloatingButton';
import { buildWhatsAppUrl } from '../utils/formatters';

const BASE_NAV_LINKS = [
  { to: '/', label: 'Início' },
  { to: '/estoque', label: 'Nosso Estoque' },
  { to: '/quem-somos', label: 'Quem Somos' },
  { to: '/servicos', label: 'Nossos Serviços' },
  { to: '/financiamento', label: 'Financiamento' },
  { to: '/cadastre-se', label: 'Cadastre-se' },
  { to: '/fale-conosco', label: 'Fale Conosco' },
];

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { settings, customTabs, effectiveWhatsapp } = useStore();

  const navLinks = useMemo(() => {
    const dynamicLinks = customTabs
      .filter((t) => t.active && t.showInMenu)
      .map((t) => ({ to: `/pagina/${t.slug}`, label: t.title }));
    return [...BASE_NAV_LINKS, ...dynamicLinks];
  }, [customTabs]);

  const whatsappUrl = buildWhatsAppUrl(
    effectiveWhatsapp,
    'Olá, Royal Car Manaus! Gostaria de conversar com um consultor.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-royal-bg text-white">
      <header className="sticky top-0 z-40 bg-royal-bg/95 backdrop-blur-md border-b border-[#252525]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zona 1: Logotipo Royal Car */}
          <Link to="/" aria-label="Royal Car Manaus - Página inicial" className="shrink-0">
            <RoyalLogo logoUrl={settings.logoUrl} compact />
          </Link>

          {/* Zona 2: Menu de navegação dinâmico */}
          <nav
            aria-label="Menu principal"
            className="hidden xl:flex items-center gap-5 overflow-x-auto max-w-[680px]"
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-xs font-medium tracking-wide whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    isActive
                      ? 'text-royal-accent-light border-royal-accent'
                      : 'text-[#A5A5A5] border-transparent hover:text-white hover:border-[#252525]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zona 3: Ação principal + Acesso cliente */}
          <div className="flex items-center gap-3 shrink-0">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-semibold hover:bg-royal-accent-light transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            ) : (
              <Link
                to="/fale-conosco"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-semibold hover:bg-royal-accent-light transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </Link>
            )}

            <Link
              to="/cadastre-se"
              aria-label={user ? 'Acessar minha conta' : 'Área do Cliente'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#252525] text-[#A5A5A5] hover:text-royal-accent-light hover:border-royal-accent transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                aria-label="Painel Administrativo"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-royal-accent/40 text-xs font-medium text-royal-accent-light hover:bg-royal-accent/10 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu de navegação"
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#252525] text-white hover:border-royal-accent cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end bg-black/75">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navegação mobile"
            className="w-full max-w-xs bg-royal-surface border-l border-[#252525] h-full flex flex-col p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-5 border-b border-[#252525]">
              <RoyalLogo logoUrl={settings.logoUrl} compact />
              <button
                type="button"
                aria-label="Fechar menu"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-[#A5A5A5] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="py-6 flex flex-col gap-2">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-royal-accent/15 text-royal-accent-light'
                        : 'text-[#A5A5A5] hover:text-white hover:bg-[#191919]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-royal-accent-light hover:bg-[#191919]"
                >
                  Painel Administrativo
                </NavLink>
              )}
            </nav>

            <div className="mt-auto pt-5 border-t border-[#252525] space-y-3">
              <PWAInstallButton variant="full" />
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar no WhatsApp
                </a>
              ) : (
                <Link
                  to="/fale-conosco"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-royal-accent text-royal-bg text-sm font-semibold"
                >
                  Fale Conosco
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-royal-surface border-t border-[#252525] mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4 md:col-span-2">
            <RoyalLogo logoUrl={settings.logoUrl} />
            <p className="text-sm text-[#A5A5A5] max-w-md leading-relaxed">
              {settings.storeName} · {settings.city} – {settings.state} · Brasil.{' '}
              {settings.footerTagline ||
                'Curadoria automotiva, transparência comercial e atendimento consultivo.'}
            </p>
            <div className="text-xs text-[#A5A5A5] space-y-1">
              <p>Instagram: {settings.instagram}</p>
              {settings.address && <p>Endereço: {settings.address}</p>}
              {settings.businessHours && <p>Horário: {settings.businessHours}</p>}
              {settings.email && <p>E-mail: {settings.email}</p>}
            </div>
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Navegação
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A5A5A5]">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-royal-accent-light transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Institucional e LGPD
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A5A5A5]">
              <li>
                <Link to="/privacidade" className="hover:text-royal-accent-light transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link to="/cadastre-se" className="hover:text-royal-accent-light transition-colors">
                  Área do Cliente
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-royal-accent-light transition-colors">
                  Acesso Administrativo
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#252525] py-5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A5A5A5]">
            <p>
              © {new Date().getFullYear()} {settings.storeName} Manaus. Todos os direitos
              reservados.
            </p>
            <p>
              {settings.city} – {settings.state === 'AM' ? 'Amazonas' : settings.state} – Brasil
            </p>
          </div>
        </div>
      </footer>

      <WhatsAppFloatingButton />
      <RoyalAssistantWidget />
      <OfflineIndicator />
    </div>
  );
};
