import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { AuthProvider } from './contexts/AuthContext';
import { StoreProvider } from './contexts/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { InventoryPage } from './pages/InventoryPage';
import { VehicleDetailPage } from './pages/VehicleDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { FinancingPage } from './pages/FinancingPage';
import { AccountPage } from './pages/AccountPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { CustomTabPage } from './pages/CustomTabPage';

const AdminPage = lazy(() =>
  import('./pages/admin/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

registerSW({ immediate: true });

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/estoque" element={<InventoryPage />} />
                <Route path="/veiculo/:id" element={<VehicleDetailPage />} />
                <Route path="/quem-somos" element={<AboutPage />} />
                <Route path="/servicos" element={<ServicesPage />} />
                <Route path="/financiamento" element={<FinancingPage />} />
                <Route path="/cadastre-se" element={<AccountPage />} />
                <Route path="/fale-conosco" element={<ContactPage />} />
                <Route path="/privacidade" element={<PrivacyPage />} />
                <Route path="/pagina/:slug" element={<CustomTabPage />} />
              </Route>
              <Route
                path="/admin"
                element={
                  <Suspense
                    fallback={
                      <div className="min-h-screen bg-[#080808] flex items-center justify-center text-xs text-[#A5A5A5]">
                        Carregando painel administrativo...
                      </div>
                    }
                  >
                    <AdminPage />
                  </Suspense>
                }
              />
              <Route path="*" element={<PublicLayout />}>
                <Route path="*" element={<HomePage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
