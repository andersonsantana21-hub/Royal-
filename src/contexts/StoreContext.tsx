import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_SERVICES,
  DEFAULT_STORE_SETTINGS,
  subscribeApprovedTestimonials,
  subscribePublicCustomTabs,
  subscribePublicServices,
  subscribePublicVehicles,
  subscribeStoreSettings,
} from '../services/firestoreService';
import type { CustomTab, ServiceItem, StoreSettings, Testimonial, Vehicle } from '../types';
import { normalizeWhatsAppDigits } from '../utils/formatters';
import { DEFAULT_THEME_COLORS, sanitizeHexColor } from '../utils/media';

interface StoreContextValue {
  vehicles: Vehicle[];
  loadingVehicles: boolean;
  vehiclesError: string | null;
  settings: StoreSettings;
  services: ServiceItem[];
  customTabs: CustomTab[];
  testimonials: Testimonial[];
  effectiveWhatsapp: string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [vehiclesError, setVehiclesError] = useState<string | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [customTabs, setCustomTabs] = useState<CustomTab[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [serverWhatsapp, setServerWhatsapp] = useState('');

  useEffect(() => {
    fetch('/api/public-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { whatsappEnv?: string } | null) => {
        if (data?.whatsappEnv) {
          setServerWhatsapp(data.whatsappEnv);
        }
      })
      .catch(() => {
        // Ignore optional runtime fallback
      });

    const unsubVehicles = subscribePublicVehicles(
      (list) => {
        setVehicles(list);
        setLoadingVehicles(false);
        setVehiclesError(null);
      },
      () => {
        setLoadingVehicles(false);
        setVehiclesError('Não foi possível carregar o estoque no momento.');
      }
    );

    const unsubSettings = subscribeStoreSettings(setSettings);
    const unsubServices = subscribePublicServices(setServices);
    const unsubCustomTabs = subscribePublicCustomTabs(setCustomTabs);
    const unsubTestimonials = subscribeApprovedTestimonials(setTestimonials);

    return () => {
      unsubVehicles();
      unsubSettings();
      unsubServices();
      unsubCustomTabs();
      unsubTestimonials();
    };
  }, []);

  // Aplica dinamicamente as cores configuradas no Painel Administrativo via CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(
      '--royal-accent',
      sanitizeHexColor(settings.panelAccentColor, DEFAULT_THEME_COLORS.accent)
    );
    root.style.setProperty(
      '--royal-accent-light',
      sanitizeHexColor(settings.panelAccentLightColor, DEFAULT_THEME_COLORS.accentLight)
    );
    root.style.setProperty(
      '--royal-bg',
      sanitizeHexColor(settings.panelBgColor, DEFAULT_THEME_COLORS.bg)
    );
    root.style.setProperty(
      '--royal-surface',
      sanitizeHexColor(settings.panelSurfaceColor, DEFAULT_THEME_COLORS.surface)
    );
  }, [
    settings.panelAccentColor,
    settings.panelAccentLightColor,
    settings.panelBgColor,
    settings.panelSurfaceColor,
  ]);

  const whatsappCandidates = [
    settings.whatsapp,
    serverWhatsapp,
    import.meta.env.VITE_WHATSAPP_NUMBER,
  ];
  const effectiveWhatsapp =
    whatsappCandidates.find((c) => typeof c === 'string' && normalizeWhatsAppDigits(c).length >= 12) ||
    '';

  return (
    <StoreContext.Provider
      value={{
        vehicles,
        loadingVehicles,
        vehiclesError,
        settings,
        services,
        customTabs,
        testimonials,
        effectiveWhatsapp,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser utilizado dentro de StoreProvider');
  return ctx;
}
