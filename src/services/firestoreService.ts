import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import type {
  CustomerRecord,
  CustomTab,
  Favorite,
  Lead,
  LeadStatus,
  ServiceItem,
  StoreSettings,
  Testimonial,
  UserProfile,
  Vehicle,
  VehiclePrivate,
  VehicleStatus,
} from '../types';
import { DEFAULT_THEME_COLORS, sanitizeHexColor, slugifyTabTitle } from '../utils/media';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Royal Car',
  instagram: '@royalcar092',
  city: 'Manaus',
  state: 'AM',
  address: '',
  phone: '',
  whatsapp: '',
  email: '',
  businessHours: 'Segunda a Sexta: 08h30 às 18h · Sábado: 09h às 14h',
  logoUrl: '',
  heroImageUrl: '/src/assets/images/hero_royal_showroom_1796027692259.jpg',
  heroVideoUrl: '',
  aboutImageUrl: '/src/assets/images/about_showroom_lounge_1796027692250.jpg',
  heroBadge: '',
  heroTitle: 'O carro ideal para você está aqui.',
  heroSubtitle: 'Qualidade, confiança e garantia para sua próxima conquista.',
  heroPrimaryCta: 'VER NOSSO ESTOQUE',
  heroSecondaryCta: 'FALAR COM UM CONSULTOR',
  featuredBadge: 'Vitrine Atualizada',
  featuredTitle: 'Veículos em destaque',
  aboutHeroTitle: 'Credibilidade e transparência em cada negociação automotiva.',
  aboutHistory:
    'A Royal Car atua em Manaus, Amazonas, oferecendo curadoria automotiva, negociação transparente e atendimento consultivo para quem busca qualidade e procedência na compra, venda ou repasse do seu veículo.',
  aboutMission:
    'Conectar clientes em Manaus e região ao veículo ideal com total transparência documental, análise criteriosa e atendimento próximo em cada etapa da negociação.',
  aboutVision:
    'Ser referência em confiabilidade, curadoria de seminovos e experiência digital automotiva no Amazonas.',
  aboutValues:
    'Transparência nas negociações, procedência verificada, respeito ao cliente, agilidade consultiva e proteção de dados.',
  aboutCommitment:
    'Cada negociação é conduzida com clareza sobre condições, histórico apresentado e suporte completo antes, durante e após a entrega.',
  commercialInfo:
    'Atendimento presencial sob agendamento em Manaus e consultoria digital via WhatsApp.',
  privacyPolicy:
    'A Royal Car Manaus trata seus dados pessoais (nome, e-mail, telefone, cidade e informações de interesse comercial) exclusivamente para atendimento consultivo, elaboração de propostas comerciais e contato solicitado por você, em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018). Não coletamos senhas manualmente nem dados de cartões bancários neste portal. Você pode solicitar atualização ou exclusão de seus dados a qualquer momento pela Área do Cliente ou pelo canal Fale Conosco.',
  finalCtaTitle: 'Pronto para encontrar o seu próximo veículo em Manaus?',
  finalCtaSubtitle:
    'Fale com a equipe da Royal Car para agendar visita, enviar proposta ou avaliar seu seminovo.',
  footerTagline: 'Curadoria automotiva, transparência comercial e atendimento consultivo.',
  panelAccentColor: DEFAULT_THEME_COLORS.accent,
  panelAccentLightColor: DEFAULT_THEME_COLORS.accentLight,
  panelBgColor: DEFAULT_THEME_COLORS.bg,
  panelSurfaceColor: DEFAULT_THEME_COLORS.surface,
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'compra-de-veiculos',
    title: 'Compra de Veículos',
    slug: 'compra-de-veiculos',
    iconName: 'Car',
    description:
      'Curadoria de veículos selecionados em Manaus com apresentação transparente de histórico, quilometragem e condições comerciais.',
    advantages: [
      'Veículos previamente conferidos',
      'Atendimento consultivo sem pressão',
      'Negociação clara e segura',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Gostaria de receber atendimento para compra de um veículo.',
    order: 1,
    active: true,
  },
  {
    id: 'venda-de-veiculos',
    title: 'Venda de Veículos',
    slug: 'venda-de-veiculos',
    iconName: 'BadgeCheck',
    description:
      'Quer vender seu carro em Manaus com segurança? Avaliamos seu veículo e apresentamos propostas objetivas ou captação qualificada.',
    advantages: [
      'Avaliação justa de mercado',
      'Segurança documental na transferência',
      'Agilidade na negociação',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Tenho interesse em vender meu veículo e gostaria de uma avaliação.',
    order: 2,
    active: true,
  },
  {
    id: 'repasse-de-veiculos',
    title: 'Repasse de Veículos',
    slug: 'repasse-de-veiculos',
    iconName: 'Repeat',
    description:
      'Modalidade transparente de repasse automotivo para lojistas e clientes que buscam condições diferenciadas de oportunidade.',
    advantages: [
      'Condições comerciais diretas',
      'Informações claras do estado do veículo',
      'Mediação profissional Royal Car',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Gostaria de saber mais sobre oportunidades de repasse de veículos.',
    order: 3,
    active: true,
  },
  {
    id: 'intermediacao-automotiva',
    title: 'Intermediação Automotiva',
    slug: 'intermediacao-automotiva',
    iconName: 'Handshake',
    description:
      'Conectamos comprador e vendedor com segurança jurídica, vistoria acompanhada e condução completa do fechamento.',
    advantages: [
      'Divulgação profissional do anúncio',
      'Filtragem de interessados reais',
      'Acompanhamento até a quitação e entrega',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Gostaria de anunciar meu veículo por meio de intermediação automotiva.',
    order: 4,
    active: true,
  },
  {
    id: 'financiamento',
    title: 'Financiamento',
    slug: 'financiamento',
    iconName: 'Landmark',
    description:
      'Encaminhamento para análise comercial junto às principais instituições financeiras, conforme perfil e condições vigentes.',
    advantages: [
      'Simulação ilustrativa inicial online',
      'Orientação sobre entrada e prazos',
      'Suporte documental com consultor',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Gostaria de solicitar uma análise comercial de financiamento.',
    order: 5,
    active: true,
  },
  {
    id: 'avaliacao-e-negociacao',
    title: 'Avaliação e Negociação',
    slug: 'avaliacao-e-negociacao',
    iconName: 'ClipboardCheck',
    description:
      'Análise técnica e comercial presencial ou preliminar para troca, compra ou venda do seu automóvel em Manaus.',
    advantages: [
      'Critérios objetivos de mercado regional',
      'Possibilidade de troca na negociação',
      'Retorno rápido pelo WhatsApp',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Quero solicitar uma avaliação do meu veículo.',
    order: 6,
    active: true,
  },
  {
    id: 'atendimento-personalizado',
    title: 'Atendimento Personalizado',
    slug: 'atendimento-personalizado',
    iconName: 'Crown',
    description:
      'Busca sob demanda caso você procure um modelo, ano ou configuração específica que ainda não esteja publicada no estoque.',
    advantages: [
      'Consultor dedicado à sua necessidade',
      'Aviso prioritário de novas entradas',
      'Atendimento digital e presencial em Manaus',
    ],
    whatsappTemplate:
      'Olá, Royal Car! Gostaria de atendimento personalizado para encontrar um veículo específico.',
    order: 7,
    active: true,
  },
];

// --- Public Subscribers ---

export function subscribePublicVehicles(
  onData: (vehicles: Vehicle[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'vehicles';
  const q = query(collection(db, path), where('status', '==', 'disponivel'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Vehicle[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Vehicle, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminVehicles(
  onData: (vehicles: Vehicle[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'vehicles';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Vehicle[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Vehicle, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function getPublicVehicleById(vehicleId: string): Promise<Vehicle | null> {
  const docPath = `vehicles/${vehicleId}`;
  try {
    const snap = await getDoc(doc(db, 'vehicles', vehicleId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Vehicle, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function getVehiclePrivateMeta(vehicleId: string): Promise<VehiclePrivate | null> {
  const docPath = `vehicles/${vehicleId}/private/meta`;
  try {
    const snap = await getDoc(doc(db, 'vehicles', vehicleId, 'private', 'meta'));
    if (!snap.exists()) return null;
    return snap.data() as VehiclePrivate;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export function subscribeStoreSettings(onData: (settings: StoreSettings) => void): Unsubscribe {
  return onSnapshot(
    doc(db, 'settings', 'general'),
    (snap) => {
      if (snap.exists()) {
        onData({ ...DEFAULT_STORE_SETTINGS, ...(snap.data() as StoreSettings) });
      } else {
        onData(DEFAULT_STORE_SETTINGS);
      }
    },
    () => {
      onData(DEFAULT_STORE_SETTINGS);
    }
  );
}

export function subscribePublicServices(onData: (services: ServiceItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'services'), where('active', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_SERVICES);
        return;
      }
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      onData(list);
    },
    () => {
      onData(DEFAULT_SERVICES);
    }
  );
}

export function subscribePublicCustomTabs(onData: (tabs: CustomTab[]) => void): Unsubscribe {
  const q = query(collection(db, 'custom_tabs'), where('active', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CustomTab, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      onData(list);
    },
    () => {
      onData([]);
    }
  );
}

export function subscribeAdminCustomTabs(
  onData: (tabs: CustomTab[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'custom_tabs'),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CustomTab, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'custom_tabs');
    }
  );
}

export function subscribeApprovedTestimonials(
  onData: (testimonials: Testimonial[]) => void
): Unsubscribe {
  const q = query(collection(db, 'testimonials'), where('approved', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Testimonial, 'id'>),
      }));
      onData(list);
    },
    () => {
      onData([]);
    }
  );
}

export function subscribeAdminTestimonials(
  onData: (testimonials: Testimonial[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'testimonials'),
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Testimonial, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'testimonials');
    }
  );
}

// --- Leads ---

export interface CreateLeadPayload {
  protocol: string;
  userId?: string | null;
  type: Lead['type'];
  name: string;
  email: string;
  phone: string;
  city?: string;
  state?: string;
  vehicleId?: string | null;
  vehicleTitle?: string | null;
  vehiclePrice?: number | null;
  paymentMethod?: string | null;
  downPayment?: number | null;
  desiredInstallment?: number | null;
  desiredTermMonths?: number | null;
  profession?: string | null;
  monthlyIncome?: number | null;
  employmentTime?: string | null;
  bestContactTime?: string | null;
  notes?: string | null;
  origin: string;
  lgpdPurpose: string;
}

export async function createLead(payload: CreateLeadPayload): Promise<string> {
  const id = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${id}`;
  try {
    const docData: Record<string, unknown> = {
      protocol: payload.protocol,
      userId: payload.userId ?? null,
      type: payload.type,
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 160),
      phone: payload.phone.trim().slice(0, 30),
      city: payload.city?.trim().slice(0, 80) || null,
      state: payload.state?.trim().slice(0, 4) || null,
      vehicleId: payload.vehicleId ?? null,
      vehicleTitle: payload.vehicleTitle?.slice(0, 180) ?? null,
      vehiclePrice: typeof payload.vehiclePrice === 'number' ? payload.vehiclePrice : null,
      paymentMethod: payload.paymentMethod ?? null,
      downPayment: typeof payload.downPayment === 'number' ? payload.downPayment : null,
      desiredInstallment:
        typeof payload.desiredInstallment === 'number' ? payload.desiredInstallment : null,
      desiredTermMonths:
        typeof payload.desiredTermMonths === 'number' ? Math.round(payload.desiredTermMonths) : null,
      profession: payload.profession?.trim().slice(0, 80) || null,
      monthlyIncome: typeof payload.monthlyIncome === 'number' ? payload.monthlyIncome : null,
      employmentTime: payload.employmentTime?.trim().slice(0, 60) || null,
      bestContactTime: payload.bestContactTime?.trim().slice(0, 60) || null,
      notes: payload.notes?.trim().slice(0, 1500) || null,
      origin: payload.origin.slice(0, 80),
      status: 'novo_lead',
      assignedTo: null,
      internalNotes: null,
      lgpdConsent: true,
      lgpdPurpose: payload.lgpdPurpose.slice(0, 200),
      lgpdConsentAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'leads', id), docData);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserLeads(
  userId: string,
  onData: (leads: Lead[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'leads'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leads');
    }
  );
}

export function subscribeAdminLeads(
  onData: (leads: Lead[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) })));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'leads');
    }
  );
}

export async function updateLeadAdmin(
  leadId: string,
  updates: {
    status: LeadStatus;
    assignedTo?: string | null;
    internalNotes?: string | null;
  }
) {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      status: updates.status,
      assignedTo: updates.assignedTo?.trim().slice(0, 100) || null,
      internalNotes: updates.internalNotes?.trim().slice(0, 1500) || null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Favorites ---

export function subscribeUserFavorites(
  userId: string,
  onData: (favorites: Favorite[]) => void
): Unsubscribe {
  const q = query(collection(db, 'favorites'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Favorite, 'id'>) })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'favorites');
    }
  );
}

export async function toggleFavorite(
  userId: string,
  vehicleId: string,
  vehicleTitle: string,
  currentlyFavorite: boolean
): Promise<void> {
  const favId = `${userId}_${vehicleId}`;
  const path = `favorites/${favId}`;
  try {
    if (currentlyFavorite) {
      await deleteDoc(doc(db, 'favorites', favId));
    } else {
      await setDoc(doc(db, 'favorites', favId), {
        userId,
        vehicleId,
        vehicleTitle: vehicleTitle.slice(0, 180),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- User Profile ---

export async function upsertUserProfile(profile: {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
}): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    const existing = await getDoc(doc(db, 'users', profile.uid));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', profile.uid), {
        name: profile.name.trim().slice(0, 120),
        email: profile.email.trim().slice(0, 160),
        phone: profile.phone?.trim().slice(0, 30) || null,
        city: profile.city?.trim().slice(0, 80) || null,
        state: profile.state?.trim().slice(0, 4) || null,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', profile.uid), {
        uid: profile.uid,
        name: profile.name.trim().slice(0, 120),
        email: profile.email.trim().slice(0, 160),
        phone: profile.phone?.trim().slice(0, 30) || null,
        city: profile.city?.trim().slice(0, 80) || null,
        state: profile.state?.trim().slice(0, 4) || null,
        role: 'customer',
        lgpdConsent: true,
        lgpdPurpose: 'Cadastro na Área do Cliente Royal Car Manaus',
        lgpdConsentAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- Admin Vehicle CRUD & Media Storage ---

export async function saveVehicleAdmin(
  vehicleId: string | null,
  data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>,
  privateMeta?: { plate: string; internalNotes?: string }
): Promise<string> {
  const id = vehicleId || `veh_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `vehicles/${id}`;

  const payload: Record<string, unknown> = {
    brand: data.brand.trim().slice(0, 60),
    model: data.model.trim().slice(0, 80),
    version: data.version?.trim().slice(0, 100) || null,
    bodyType: data.bodyType || 'SUV',
    yearFab: Math.round(Number(data.yearFab)),
    yearModel: Math.round(Number(data.yearModel)),
    mileage: Number(data.mileage),
    engine: data.engine?.trim().slice(0, 60) || null,
    power: data.power?.trim().slice(0, 40) || null,
    transmission: data.transmission,
    fuel: data.fuel,
    color: data.color.trim().slice(0, 40),
    doors: Math.round(Number(data.doors || 4)),
    optionals: (data.optionals || []).slice(0, 40),
    description: data.description?.trim().slice(0, 3000) || '',
    additionalInfo: data.additionalInfo?.trim().slice(0, 1500) || null,
    negotiationTerms: data.negotiationTerms?.trim().slice(0, 500) || null,
    price: Number(data.price),
    promoPrice: data.promoPrice && data.promoPrice > 0 ? Number(data.promoPrice) : null,
    isPromo: Boolean(data.isPromo),
    featured: Boolean(data.featured),
    internalCode: data.internalCode?.trim().slice(0, 40) || null,
    status: data.status,
    photos: (data.photos || []).map((p) => p.trim()).filter(Boolean).slice(0, 15),
    videos: (data.videos || []).map((v) => v.trim()).filter(Boolean).slice(0, 6),
    mainPhotoIndex: Math.max(0, Math.round(Number(data.mainPhotoIndex || 0))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (vehicleId) {
      await updateDoc(doc(db, 'vehicles', id), payload);
    } else {
      await setDoc(doc(db, 'vehicles', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }

    if (privateMeta) {
      await setDoc(doc(db, 'vehicles', id, 'private', 'meta'), {
        plate: privateMeta.plate.trim().toUpperCase().slice(0, 15),
        internalNotes: privateMeta.internalNotes?.trim().slice(0, 1000) || null,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, vehicleId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateVehicleStatusAdmin(
  vehicleId: string,
  status: VehicleStatus,
  featured?: boolean
) {
  const path = `vehicles/${vehicleId}`;
  try {
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof featured === 'boolean') {
      updateData.featured = featured;
    }
    await updateDoc(doc(db, 'vehicles', vehicleId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVehicleAdmin(vehicleId: string) {
  const path = `vehicles/${vehicleId}`;
  try {
    await deleteDoc(doc(db, 'vehicles', vehicleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadVehiclePhoto(vehicleId: string, file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione apenas arquivos de imagem válidos (JPG, PNG, WEBP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Cada imagem deve ter no máximo 10 MB.');
  }
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `vehicles/${vehicleId}/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadVehicleVideo(vehicleId: string, file: File): Promise<string> {
  if (!file.type.startsWith('video/')) {
    throw new Error('Selecione apenas arquivos de vídeo válidos (MP4, WebM, MOV).');
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('Cada vídeo deve ter no máximo 50 MB.');
  }
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `vehicles/${vehicleId}/videos/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadBrandingAsset(file: File, kind: 'image' | 'video'): Promise<string> {
  if (kind === 'image') {
    if (!file.type.startsWith('image/')) {
      throw new Error('Selecione uma imagem válida (PNG, JPG, SVG, WEBP).');
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error('A imagem deve ter no máximo 8 MB.');
    }
  } else {
    if (!file.type.startsWith('video/')) {
      throw new Error('Selecione um arquivo de vídeo válido (MP4, WebM, MOV).');
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new Error('O vídeo deve ter no máximo 50 MB.');
    }
  }
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `branding/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadCustomTabMedia(
  tabId: string,
  file: File,
  kind: 'image' | 'video'
): Promise<string> {
  if (kind === 'image') {
    if (!file.type.startsWith('image/')) {
      throw new Error('Selecione apenas imagens válidas (JPG, PNG, WEBP).');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Cada imagem deve ter no máximo 10 MB.');
    }
  } else {
    if (!file.type.startsWith('video/')) {
      throw new Error('Selecione apenas arquivos de vídeo válidos (MP4, WebM, MOV).');
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new Error('Cada vídeo deve ter no máximo 50 MB.');
    }
  }
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `tabs/${tabId}/${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// --- Admin Settings, Custom Tabs, Services, Customers & Testimonials ---

export async function saveStoreSettingsAdmin(settings: StoreSettings) {
  const path = 'settings/general';
  const payload = {
    storeName: (settings.storeName || 'Royal Car').trim().slice(0, 100),
    instagram: (settings.instagram || '@royalcar092').trim().slice(0, 60),
    city: (settings.city || 'Manaus').trim().slice(0, 60),
    state: (settings.state || 'AM').trim().slice(0, 4),
    address: settings.address?.trim().slice(0, 200) || '',
    phone: settings.phone?.trim().slice(0, 30) || '',
    whatsapp: settings.whatsapp?.trim().slice(0, 30) || '',
    email: settings.email?.trim().slice(0, 160) || '',
    businessHours: settings.businessHours?.trim().slice(0, 200) || '',
    logoUrl: settings.logoUrl?.trim().slice(0, 1000) || '',
    heroImageUrl: settings.heroImageUrl?.trim().slice(0, 1000) || '',
    heroVideoUrl: settings.heroVideoUrl?.trim().slice(0, 1000) || '',
    aboutImageUrl: settings.aboutImageUrl?.trim().slice(0, 1000) || '',
    heroBadge: settings.heroBadge?.trim().slice(0, 160) || '',
    heroTitle: settings.heroTitle?.trim().slice(0, 200) || '',
    heroSubtitle: settings.heroSubtitle?.trim().slice(0, 400) || '',
    heroPrimaryCta: settings.heroPrimaryCta?.trim().slice(0, 80) || '',
    heroSecondaryCta: settings.heroSecondaryCta?.trim().slice(0, 80) || '',
    featuredBadge: settings.featuredBadge?.trim().slice(0, 100) || '',
    featuredTitle: settings.featuredTitle?.trim().slice(0, 140) || '',
    aboutHeroTitle: settings.aboutHeroTitle?.trim().slice(0, 200) || '',
    aboutHistory: settings.aboutHistory?.trim().slice(0, 4000) || '',
    aboutMission: settings.aboutMission?.trim().slice(0, 1500) || '',
    aboutVision: settings.aboutVision?.trim().slice(0, 1500) || '',
    aboutValues: settings.aboutValues?.trim().slice(0, 2000) || '',
    aboutCommitment: settings.aboutCommitment?.trim().slice(0, 2000) || '',
    commercialInfo: settings.commercialInfo?.trim().slice(0, 2000) || '',
    privacyPolicy: settings.privacyPolicy?.trim().slice(0, 8000) || '',
    finalCtaTitle: settings.finalCtaTitle?.trim().slice(0, 200) || '',
    finalCtaSubtitle: settings.finalCtaSubtitle?.trim().slice(0, 400) || '',
    footerTagline: settings.footerTagline?.trim().slice(0, 300) || '',
    panelAccentColor: sanitizeHexColor(
      settings.panelAccentColor,
      DEFAULT_THEME_COLORS.accent
    ),
    panelAccentLightColor: sanitizeHexColor(
      settings.panelAccentLightColor,
      DEFAULT_THEME_COLORS.accentLight
    ),
    panelBgColor: sanitizeHexColor(settings.panelBgColor, DEFAULT_THEME_COLORS.bg),
    panelSurfaceColor: sanitizeHexColor(
      settings.panelSurfaceColor,
      DEFAULT_THEME_COLORS.surface
    ),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'general'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCustomTabAdmin(
  tabId: string | null,
  data: Omit<CustomTab, 'id' | 'updatedAt'>
): Promise<string> {
  const id = tabId || `tab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `custom_tabs/${id}`;
  const cleanSlug = slugifyTabTitle(data.slug || data.title) || `aba-${Date.now()}`;

  try {
    await setDoc(doc(db, 'custom_tabs', id), {
      title: data.title.trim().slice(0, 80),
      slug: cleanSlug.slice(0, 80),
      subtitle: data.subtitle?.trim().slice(0, 300) || null,
      content: (data.content || '').trim().slice(0, 10000),
      photos: (data.photos || []).map((p) => p.trim()).filter(Boolean).slice(0, 10),
      videos: (data.videos || []).map((v) => v.trim()).filter(Boolean).slice(0, 4),
      ctaLabel: data.ctaLabel?.trim().slice(0, 80) || null,
      ctaUrl: data.ctaUrl?.trim().slice(0, 500) || null,
      showInMenu: Boolean(data.showInMenu),
      order: Math.max(0, Math.min(100, Math.round(Number(data.order || 1)))),
      active: Boolean(data.active),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCustomTabAdmin(tabId: string) {
  const path = `custom_tabs/${tabId}`;
  try {
    await deleteDoc(doc(db, 'custom_tabs', tabId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveServiceAdmin(service: ServiceItem) {
  const id = service.id || `srv_${Date.now()}`;
  const path = `services/${id}`;
  try {
    await setDoc(doc(db, 'services', id), {
      title: service.title.trim().slice(0, 100),
      slug: service.slug || id,
      iconName: service.iconName || 'Car',
      description: service.description.trim().slice(0, 1000),
      advantages: service.advantages.slice(0, 10),
      whatsappTemplate: service.whatsappTemplate?.slice(0, 500) || null,
      order: Math.round(Number(service.order || 1)),
      active: Boolean(service.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceAdmin(serviceId: string) {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export function subscribeAdminCustomers(onData: (customers: CustomerRecord[]) => void): Unsubscribe {
  const q = query(collection(db, 'customers'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerRecord, 'id'>) })));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'customers');
    }
  );
}

export async function saveCustomerAdmin(
  customerId: string | null,
  data: Omit<CustomerRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  const id = customerId || `cust_${Date.now()}`;
  try {
    if (customerId) {
      await updateDoc(doc(db, 'customers', id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'customers', id), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `customers/${id}`);
  }
}

export async function saveTestimonialAdmin(
  testimonialId: string | null,
  data: Omit<Testimonial, 'id' | 'createdAt'>
) {
  const id = testimonialId || `test_${Date.now()}`;
  try {
    if (testimonialId) {
      await updateDoc(doc(db, 'testimonials', id), data);
    } else {
      await setDoc(doc(db, 'testimonials', id), {
        ...data,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function deleteTestimonialAdmin(testimonialId: string) {
  try {
    await deleteDoc(doc(db, 'testimonials', testimonialId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${testimonialId}`);
  }
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  try {
    const snap = await getDocs(collection(db, 'services'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}
