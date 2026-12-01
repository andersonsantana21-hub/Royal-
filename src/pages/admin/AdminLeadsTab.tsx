import React, { useMemo, useState } from 'react';
import { Columns3, GripVertical, List, MessageCircle, Save, UserPlus } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { saveCustomerAdmin, updateLeadAdmin } from '../../services/firestoreService';
import type { Lead, LeadStatus } from '../../types';
import {
  buildWhatsAppUrl,
  formatCurrencyBRL,
  LEAD_STATUS_LABELS,
} from '../../utils/formatters';
import { groupLeadsByKanbanColumn, KANBAN_COLUMNS } from '../../utils/kanban';

interface AdminLeadsTabProps {
  leads: Lead[];
}

export const AdminLeadsTab: React.FC<AdminLeadsTabProps> = ({ leads }) => {
  const { effectiveWhatsapp } = useStore();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [draggingLeadId, setDraggingLeadId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<LeadStatus | null>(null);
  const [optimisticStatus, setOptimisticStatus] = useState<Record<string, LeadStatus>>({});

  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [assignedTo, setAssignedTo] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus>('novo_lead');
  const [feedback, setFeedback] = useState<string | null>(null);

  const effectiveLeads = useMemo(
    () =>
      leads.map((l) =>
        optimisticStatus[l.id] ? { ...l, status: optimisticStatus[l.id] } : l
      ),
    [leads, optimisticStatus]
  );

  const kanbanGroups = useMemo(
    () => groupLeadsByKanbanColumn(effectiveLeads),
    [effectiveLeads]
  );

  const filtered = useMemo(() => {
    if (!statusFilter) return effectiveLeads;
    return effectiveLeads.filter((l) => l.status === statusFilter);
  }, [effectiveLeads, statusFilter]);

  const startManage = (lead: Lead) => {
    setEditingLeadId(lead.id);
    setSelectedStatus(lead.status);
    setAssignedTo(lead.assignedTo || '');
    setInternalNotes(lead.internalNotes || '');
    setFeedback(null);
  };

  const handleUpdate = async (leadId: string) => {
    await updateLeadAdmin(leadId, {
      status: selectedStatus,
      assignedTo,
      internalNotes,
    });
    setEditingLeadId(null);
    setFeedback('Atendimento do lead atualizado.');
  };

  const moveLeadToColumn = async (leadId: string, targetStatus: LeadStatus) => {
    const targetLead = effectiveLeads.find((l) => l.id === leadId);
    if (!targetLead || targetLead.status === targetStatus) return;

    const previousStatus = targetLead.status;
    setOptimisticStatus((prev) => ({ ...prev, [leadId]: targetStatus }));
    setFeedback(null);

    try {
      await updateLeadAdmin(leadId, {
        status: targetStatus,
        assignedTo: targetLead.assignedTo,
        internalNotes: targetLead.internalNotes,
      });
    } catch {
      setOptimisticStatus((prev) => ({ ...prev, [leadId]: previousStatus }));
      setFeedback('Não foi possível salvar a alteração de etapa no Firestore.');
    }
  };

  const handleSaveAsCustomer = async (lead: Lead) => {
    await saveCustomerAdmin(null, {
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      city: lead.city || '',
      state: lead.state || '',
      origin: lead.origin,
      interests: lead.vehicleTitle ? [lead.vehicleTitle] : [],
      internalNotes: lead.notes || '',
      lastLeadProtocol: lead.protocol,
    });
    setFeedback(`Cliente ${lead.name} salvo no CRM.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Funil de vendas e propostas</h2>
          <p className="text-xs text-[#A5A5A5] mt-1">
            Arraste os cartões entre as etapas do funil ou alterne para a lista detalhada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-royal-surface border border-[#252525] p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-royal-accent text-royal-bg'
                  : 'text-[#A5A5A5] hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              Funil Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-royal-accent text-royal-bg'
                  : 'text-[#A5A5A5] hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Lista detalhada
            </button>
          </div>

          {viewMode === 'list' && (
            <select
              aria-label="Filtrar leads por status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg bg-royal-surface border border-[#252525] px-3 py-2 text-xs text-white"
            >
              <option value="">Todos os status ({effectiveLeads.length})</option>
              {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((st) => (
                <option key={st} value={st}>
                  {LEAD_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-royal-surface border border-royal-accent/50 text-xs text-royal-accent-light">
          {feedback}
        </div>
      )}

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colLeads = kanbanGroups[col.id] || [];
            const isOver = dragOverColumn === col.id;

            return (
              <section
                key={col.id}
                aria-label={`Coluna ${col.title}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(col.id);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverColumn(null);
                  const leadId = e.dataTransfer.getData('text/plain') || draggingLeadId;
                  setDraggingLeadId(null);
                  if (leadId) {
                    void moveLeadToColumn(leadId, col.id);
                  }
                }}
                className={`rounded-2xl bg-royal-surface border transition-colors min-h-[340px] flex flex-col ${
                  isOver ? 'border-royal-accent bg-royal-accent/10' : 'border-[#252525]'
                }`}
              >
                <header
                  className={`px-4 py-3 border-b border-[#252525] border-t-2 ${col.accentClass} rounded-t-2xl flex items-center justify-between`}
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    {col.title}
                  </h3>
                  <span className="text-xs font-mono-tabular text-royal-accent-light">
                    {colLeads.length}
                  </span>
                </header>

                <div className="p-3 space-y-3 flex-1">
                  {colLeads.length === 0 ? (
                    <div className="h-28 rounded-xl border border-dashed border-[#252525] flex items-center justify-center text-[11px] text-[#A5A5A5] text-center px-3">
                      Arraste um cartão para {col.title}
                    </div>
                  ) : (
                    colLeads.map((lead) => {
                      const waUrl = buildWhatsAppUrl(
                        lead.phone || effectiveWhatsapp,
                        `Olá, ${lead.name}! Aqui é da Royal Car Manaus sobre o atendimento ${lead.protocol}.`
                      );
                      return (
                        <article
                          key={lead.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', lead.id);
                            setDraggingLeadId(lead.id);
                          }}
                          onDragEnd={() => {
                            setDraggingLeadId(null);
                            setDragOverColumn(null);
                          }}
                          className={`rounded-xl bg-royal-bg border border-[#252525] p-3.5 space-y-2.5 cursor-grab active:cursor-grabbing hover:border-royal-accent/60 transition-colors ${
                            draggingLeadId === lead.id ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-mono-tabular font-semibold text-royal-accent">
                              {lead.protocol}
                            </span>
                            <GripVertical className="w-3.5 h-3.5 text-[#A5A5A5] shrink-0" />
                          </div>

                          <div>
                            <p className="text-sm font-bold text-white leading-snug">{lead.name}</p>
                            <p className="text-[11px] text-[#A5A5A5] mt-0.5">{lead.phone}</p>
                          </div>

                          {lead.vehicleTitle && (
                            <p className="text-xs text-royal-accent-light font-medium line-clamp-2">
                              {lead.vehicleTitle}
                            </p>
                          )}

                          {typeof lead.vehiclePrice === 'number' && lead.vehiclePrice > 0 && (
                            <p className="text-xs font-mono-tabular text-white">
                              {formatCurrencyBRL(lead.vehiclePrice)}
                            </p>
                          )}

                          <div className="pt-2 border-t border-[#252525] flex items-center justify-between gap-2">
                            <select
                              aria-label={`Mover etapa de ${lead.name}`}
                              value={col.id}
                              onChange={(e) =>
                                void moveLeadToColumn(lead.id, e.target.value as LeadStatus)
                              }
                              className="flex-1 rounded bg-royal-surface border border-[#252525] px-2 py-1 text-[11px] text-[#A5A5A5] focus:text-white"
                            >
                              {KANBAN_COLUMNS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.title}
                                </option>
                              ))}
                            </select>

                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`WhatsApp de ${lead.name}`}
                                className="p-1.5 rounded border border-[#252525] text-royal-accent-light hover:border-royal-accent"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-royal-surface border border-[#252525] p-10 text-center text-sm text-[#A5A5A5]">
          Nenhuma proposta ou contato registrado neste filtro.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => {
            const clientWa = buildWhatsAppUrl(
              lead.phone || effectiveWhatsapp,
              `Olá, ${lead.name}! Aqui é da Royal Car Manaus sobre o protocolo ${lead.protocol}${
                lead.vehicleTitle ? ` (${lead.vehicleTitle})` : ''
              }.`
            );

            return (
              <div
                key={lead.id}
                className="bg-royal-surface border border-[#252525] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-royal-accent">
                        {lead.protocol}
                      </span>
                      <span className="text-[#A5A5A5]">·</span>
                      <span className="text-white font-medium">
                        {LEAD_STATUS_LABELS[lead.status]}
                      </span>
                      <span className="text-[#A5A5A5]">·</span>
                      <span className="text-[#A5A5A5]">{lead.origin}</span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {lead.name} · {lead.phone}
                    </h3>
                    <p className="text-xs text-[#A5A5A5]">
                      {lead.email}
                      {lead.vehicleTitle ? ` · Interesse: ${lead.vehicleTitle}` : ''}
                      {lead.vehiclePrice ? ` (${formatCurrencyBRL(lead.vehiclePrice)})` : ''}
                    </p>
                    {lead.paymentMethod && (
                      <p className="text-xs text-[#A5A5A5]">
                        Pagamento: {lead.paymentMethod}
                        {lead.downPayment ? ` · Entrada: ${formatCurrencyBRL(lead.downPayment)}` : ''}
                      </p>
                    )}
                    {lead.notes && (
                      <p className="text-xs text-white/80 bg-royal-bg rounded-lg p-2.5 mt-2">
                        {lead.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {clientWa && (
                      <a
                        href={clientWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold hover:bg-royal-accent-light"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Chamar cliente
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSaveAsCustomer(lead)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-royal-accent cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Salvar no CRM
                    </button>
                    <button
                      type="button"
                      onClick={() => startManage(lead)}
                      className="px-3 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-royal-accent-light hover:border-royal-accent cursor-pointer"
                    >
                      Gerenciar
                    </button>
                  </div>
                </div>

                {editingLeadId === lead.id && (
                  <div className="pt-4 border-t border-[#252525] grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value as LeadStatus)}
                      className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                    >
                      {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {LEAD_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Responsável pelo atendimento"
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                    />
                    <input
                      placeholder="Observações internas"
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
                    />
                    <div className="sm:col-span-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingLeadId(null)}
                        className="px-3 py-2 rounded-lg border border-[#252525] text-xs text-[#A5A5A5] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleUpdate(lead.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Atualizar lead
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
