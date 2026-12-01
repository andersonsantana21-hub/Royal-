export type VehicleStatus = 'disponivel' | 'reservado' | 'vendido' | 'rascunho';

export type BodyType = 'SUV' | 'Sedan' | 'Picape' | 'Hatch' | 'Esportivo' | 'Utilitario';

export type TransmissionType = 'Automático' | 'CVT' | 'Manual' | 'Automatizado';

export type FuelType = 'Flex' | 'Gasolina' | 'Diesel' | 'Híbrido' | 'Elétrico';

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  version?: string;
  bodyType?: BodyType;
  yearFab: number;
  yearModel: number;
  mileage: number;
  engine?: string;
  power?: string;
  transmission: TransmissionType;
  fuel: FuelType;
  color: string;
  doors?: number;
  optionals?: string[];
  description?: string;
  additionalInfo?: string;
  negotiationTerms?: string;
  price: number;
  promoPrice?: number | null;
  isPromo?: boolean;
  featured?: boolean;
  internalCode?: string;
  status: VehicleStatus;
  photos: string[];
  videos?: string[];
  mainPhotoIndex?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehiclePrivate {
  plate: string;
  internalNotes?: string;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  role: 'customer';
  lgpdConsent: boolean;
  lgpdPurpose?: string;
  lgpdConsentAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LeadType =
  | 'proposta_veiculo'
  | 'financiamento'
  | 'venda_repasse'
  | 'contato'
  | 'servico';

export type LeadStatus =
  | 'novo_lead'
  | 'aguardando_contato'
  | 'em_atendimento'
  | 'proposta_enviada'
  | 'em_negociacao'
  | 'venda_concluida'
  | 'nao_concretizado';

export interface Lead {
  id: string;
  protocol: string;
  userId?: string | null;
  type: LeadType;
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
  status: LeadStatus;
  assignedTo?: string | null;
  internalNotes?: string | null;
  lgpdConsent: boolean;
  lgpdPurpose?: string;
  lgpdConsentAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email?: string;
  phone: string;
  city?: string;
  state?: string;
  origin?: string;
  interests?: string[];
  internalNotes?: string;
  lastLeadProtocol?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug?: string;
  iconName?: string;
  description: string;
  advantages: string[];
  whatsappTemplate?: string;
  order: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface StoreSettings {
  storeName: string;
  instagram: string;
  city: string;
  state: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  businessHours?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroVideoUrl?: string;
  aboutImageUrl?: string;
  heroBadge?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroPrimaryCta?: string;
  heroSecondaryCta?: string;
  featuredBadge?: string;
  featuredTitle?: string;
  aboutHeroTitle?: string;
  aboutHistory?: string;
  aboutMission?: string;
  aboutVision?: string;
  aboutValues?: string;
  aboutCommitment?: string;
  commercialInfo?: string;
  privacyPolicy?: string;
  finalCtaTitle?: string;
  finalCtaSubtitle?: string;
  footerTagline?: string;
  panelAccentColor?: string;
  panelAccentLightColor?: string;
  panelBgColor?: string;
  panelSurfaceColor?: string;
  updatedAt?: unknown;
}

export interface CustomTab {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  content: string;
  photos?: string[];
  videos?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  showInMenu: boolean;
  order: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  customerName: string;
  city?: string;
  vehiclePurchased?: string;
  quote: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface Favorite {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleTitle?: string;
  createdAt?: unknown;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface VehicleFilterState {
  search: string;
  brand: string;
  model: string;
  yearMin: string;
  yearMax: string;
  priceMin: string;
  priceMax: string;
  bodyType: string;
  fuel: string;
  transmission: string;
  maxMileage: string;
  promoOnly: boolean;
  sortBy: 'recent' | 'price_asc' | 'price_desc' | 'mileage_asc' | 'year_desc';
}
