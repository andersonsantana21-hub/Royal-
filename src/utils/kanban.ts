import type { Lead, LeadStatus } from '../types';

export interface KanbanColumn {
  id: LeadStatus;
  title: string;
  accepts: LeadStatus[];
  accentClass: string;
}

export const KANBAN_COLUMNS: KanbanColumn[] = [
  {
    id: 'novo_lead',
    title: 'Novo Lead',
    accepts: ['novo_lead', 'aguardando_contato'],
    accentClass: 'border-[#C9A24A]',
  },
  {
    id: 'em_atendimento',
    title: 'Em Atendimento',
    accepts: ['em_atendimento'],
    accentClass: 'border-[#E5C77D]',
  },
  {
    id: 'proposta_enviada',
    title: 'Proposta Enviada',
    accepts: ['proposta_enviada', 'em_negociacao'],
    accentClass: 'border-sky-500/60',
  },
  {
    id: 'venda_concluida',
    title: 'Venda Concluída',
    accepts: ['venda_concluida'],
    accentClass: 'border-emerald-500/60',
  },
  {
    id: 'nao_concretizado',
    title: 'Perdido',
    accepts: ['nao_concretizado'],
    accentClass: 'border-red-500/60',
  },
];

export function getColumnForLeadStatus(status: LeadStatus): LeadStatus {
  const col = KANBAN_COLUMNS.find((c) => c.accepts.includes(status));
  return col ? col.id : 'novo_lead';
}

export function groupLeadsByKanbanColumn(leads: Lead[]): Record<LeadStatus, Lead[]> {
  const grouped: Record<LeadStatus, Lead[]> = {
    novo_lead: [],
    aguardando_contato: [],
    em_atendimento: [],
    proposta_enviada: [],
    em_negociacao: [],
    venda_concluida: [],
    nao_concretizado: [],
  };

  for (const lead of leads) {
    const colId = getColumnForLeadStatus(lead.status);
    grouped[colId].push(lead);
  }

  return grouped;
}
