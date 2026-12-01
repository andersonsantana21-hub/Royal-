import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  formatMileage,
  formatProposalWhatsAppMessage,
  generateProposalProtocol,
  getEffectivePrice,
  normalizeWhatsAppDigits,
} from './formatters';
import { calculateIllustrativeFinancing } from './financing';
import { DEFAULT_FILTERS, filterPublicVehicles } from './filters';
import { isValidEmail, isValidPhoneBR, sanitizeExternalUrl, validateLeadForm } from './validators';
import { getColumnForLeadStatus, groupLeadsByKanbanColumn, KANBAN_COLUMNS } from './kanban';
import type { Lead, Vehicle } from '../types';

test('formatters format BRL currency, mileage, protocol, and WhatsApp links', () => {
  assert.match(formatCurrencyBRL(189900), /R\$\s*189\.900/);
  assert.equal(formatMileage(24500), '24.500 km');

  const protocol = generateProposalProtocol(new Date('2026-12-01T12:00:00Z'), 'A9K2');
  assert.equal(protocol, 'RC-261201-A9K2');

  assert.equal(normalizeWhatsAppDigits('(92) 99123-4567'), '5592991234567');
  assert.equal(normalizeWhatsAppDigits('invalid'), '');

  const waUrl = buildWhatsAppUrl('92991234567', 'Olá Royal Car');
  assert.ok(waUrl?.startsWith('https://wa.me/5592991234567?text='));
  assert.equal(buildWhatsAppUrl('', 'Olá'), null);
});

test('proposal WhatsApp message preserves required commercial sections', () => {
  const msg = formatProposalWhatsAppMessage({
    name: 'Carlos Silva',
    phone: '(92) 99999-0000',
    email: 'carlos@example.com',
    vehicleLabel: 'Toyota Corolla Altis',
    vehicleYear: '2024/2025',
    vehiclePrice: 'R$ 168.000',
    paymentMethod: 'Financiamento com entrada',
    downPayment: 45000,
    desiredInstallment: 2400,
    protocol: 'RC-261201-B7M4',
  });
  assert.match(msg, /Olá, Royal Car!/);
  assert.match(msg, /PROTOCOLO:\nRC-261201-B7M4/);
  assert.match(msg, /Financiamento com entrada/);
});

test('illustrative financing simulator validates boundaries and calculates range', () => {
  const invalidZero = calculateIllustrativeFinancing({
    vehicleValue: 0,
    downPayment: 0,
    installments: 48,
  });
  assert.equal(invalidZero.valid, false);

  const invalidFullDown = calculateIllustrativeFinancing({
    vehicleValue: 100000,
    downPayment: 100000,
    installments: 48,
  });
  assert.equal(invalidFullDown.valid, false);

  const ok = calculateIllustrativeFinancing({
    vehicleValue: 120000,
    downPayment: 30000,
    installments: 48,
    desiredInstallment: 2800,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.financedAmount, 90000);
  assert.equal(ok.downPaymentPercent, 25);
  assert.ok(ok.estimatedInstallmentMin > 0);
  assert.ok(ok.estimatedInstallmentMax >= ok.estimatedInstallmentMin);
});

test('filterPublicVehicles strictly excludes sold, reserved, and draft vehicles', () => {
  const sample: Vehicle[] = [
    {
      id: 'v1',
      brand: 'Toyota',
      model: 'Hilux',
      version: 'SRX',
      bodyType: 'Picape',
      yearFab: 2023,
      yearModel: 2024,
      mileage: 22000,
      transmission: 'Automático',
      fuel: 'Diesel',
      color: 'Cinza',
      price: 285000,
      promoPrice: 274000,
      isPromo: true,
      status: 'disponivel',
      photos: ['/a.jpg'],
    },
    {
      id: 'v2',
      brand: 'Honda',
      model: 'Civic',
      yearFab: 2022,
      yearModel: 2023,
      mileage: 30000,
      transmission: 'CVT',
      fuel: 'Flex',
      color: 'Branco',
      price: 155000,
      status: 'vendido',
      photos: ['/b.jpg'],
    },
    {
      id: 'v3',
      brand: 'Jeep',
      model: 'Compass',
      yearFab: 2024,
      yearModel: 2024,
      mileage: 10000,
      transmission: 'Automático',
      fuel: 'Flex',
      color: 'Preto',
      price: 185000,
      status: 'reservado',
      photos: ['/c.jpg'],
    },
  ];

  const allPublic = filterPublicVehicles(sample, DEFAULT_FILTERS);
  assert.equal(allPublic.length, 1);
  assert.equal(allPublic[0].id, 'v1');
  assert.equal(getEffectivePrice(allPublic[0]), 274000);

  const promoFiltered = filterPublicVehicles(sample, { ...DEFAULT_FILTERS, promoOnly: true });
  assert.equal(promoFiltered.length, 1);

  const wrongBrand = filterPublicVehicles(sample, { ...DEFAULT_FILTERS, brand: 'Honda' });
  assert.equal(wrongBrand.length, 0);
});

test('validators block invalid LGPD consent, bad phone/email, and unsafe URLs', () => {
  assert.equal(isValidEmail('cliente@royalcar.com.br'), true);
  assert.equal(isValidEmail('invalido'), false);
  assert.equal(isValidPhoneBR('(92) 98888-7777'), true);
  assert.equal(isValidPhoneBR('123'), false);

  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), null);
  assert.equal(sanitizeExternalUrl('/src/assets/images/car.jpg'), '/src/assets/images/car.jpg');
  assert.equal(sanitizeExternalUrl('https://firebasestorage.googleapis.com/a.jpg'), 'https://firebasestorage.googleapis.com/a.jpg');

  const res = validateLeadForm({
    name: 'A',
    email: 'bad',
    phone: '11',
    lgpdConsent: false,
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.email);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.lgpdConsent);
});


test('kanban grouping maps all lead statuses into the 5 funnel columns', () => {
  assert.equal(KANBAN_COLUMNS.length, 5);
  assert.equal(getColumnForLeadStatus('aguardando_contato'), 'novo_lead');
  assert.equal(getColumnForLeadStatus('em_negociacao'), 'proposta_enviada');
  assert.equal(getColumnForLeadStatus('nao_concretizado'), 'nao_concretizado');

  const leads: Lead[] = [
    {
      id: '1',
      protocol: 'RC-261201-AA11',
      type: 'proposta_veiculo',
      name: 'João',
      email: 'j@a.com',
      phone: '92999990000',
      origin: 'Site',
      status: 'novo_lead',
      lgpdConsent: true,
    },
    {
      id: '2',
      protocol: 'RC-261201-BB22',
      type: 'financiamento',
      name: 'Maria',
      email: 'm@a.com',
      phone: '92988880000',
      origin: 'Site',
      status: 'venda_concluida',
      lgpdConsent: true,
    },
  ];
  const grouped = groupLeadsByKanbanColumn(leads);
  assert.equal(grouped.novo_lead.length, 1);
  assert.equal(grouped.venda_concluida.length, 1);
  assert.equal(grouped.nao_concretizado.length, 0);
});

import { resolveVideoSource, sanitizeHexColor, slugifyTabTitle } from './media';

test('media helpers safely resolve YouTube, Vimeo, direct videos and reject unsafe URLs', () => {
  const yt = resolveVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.deepEqual(yt, {
    kind: 'embed',
    provider: 'youtube',
    src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
  });

  const ytShort = resolveVideoSource('https://youtu.be/abc123XYZ');
  assert.deepEqual(ytShort, {
    kind: 'embed',
    provider: 'youtube',
    src: 'https://www.youtube-nocookie.com/embed/abc123XYZ?rel=0',
  });

  const vimeo = resolveVideoSource('https://vimeo.com/123456789');
  assert.deepEqual(vimeo, {
    kind: 'embed',
    provider: 'vimeo',
    src: 'https://player.vimeo.com/video/123456789',
  });

  const mp4 = resolveVideoSource('https://firebasestorage.googleapis.com/v0/b/demo/o/car.mp4?alt=media');
  assert.equal(mp4.kind, 'video');

  assert.deepEqual(resolveVideoSource('javascript:alert(1)'), { kind: 'invalid' });
  assert.equal(slugifyTabTitle('Seminovos Premium & Blindados!'), 'seminovos-premium-blindados');
  assert.equal(sanitizeHexColor('#3b82f6', '#C9A24A'), '#3B82F6');
  assert.equal(sanitizeHexColor('invalid', '#C9A24A'), '#C9A24A');
});
