import React, { useMemo, useState } from 'react';
import { Download, Plus, Search, X } from 'lucide-react';
import { saveCustomerAdmin } from '../../services/firestoreService';
import type { CustomerRecord } from '../../types';

interface AdminCustomersTabProps {
  customers: CustomerRecord[];
}

export const AdminCustomersTab: React.FC<AdminCustomersTabProps> = ({ customers }) => {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Manaus');
  const [origin, setOrigin] = useState('Atendimento presencial');
  const [interestsText, setInterestsText] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email ?? '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCustomerAdmin(editId, {
      name,
      email,
      phone,
      city,
      state: 'AM',
      origin,
      interests: interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      internalNotes,
    });
    setShowForm(false);
    setEditId(null);
  };

  const handleExportCsv = () => {
    const headers = ['Nome', 'Telefone', 'Email', 'Cidade', 'Origem', 'Interesses'];
    const rows = filtered.map((c) => [
      `"${(c.name || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.city || '').replace(/"/g, '""')}"`,
      `"${(c.origin || '').replace(/"/g, '""')}"`,
      `"${(c.interests || []).join('; ').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clientes-royal-car-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Gestão de clientes (CRM)</h2>
          <p className="text-xs text-[#A5A5A5] mt-1">
            Pesquise clientes, registre interesses comerciais e exporte relatórios autorizados.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#252525] text-xs font-semibold text-white hover:border-royal-accent cursor-pointer"
          >
            <Download className="w-4 h-4 text-royal-accent" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setName('');
              setEmail('');
              setPhone('');
              setCity('Manaus');
              setOrigin('Atendimento presencial');
              setInterestsText('');
              setInternalNotes('');
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo cliente
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#A5A5A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, telefone ou e-mail..."
          className="w-full rounded-lg bg-royal-surface border border-[#252525] pl-10 pr-4 py-2.5 text-xs text-white"
        />
      </div>

      {showForm && (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">
              {editId ? 'Editar cliente' : 'Cadastrar cliente'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[#A5A5A5] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Nome completo *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Telefone/WhatsApp *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Cidade"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Origem do lead"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Interesses (separados por vírgula)"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Observações internas"
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            className="w-full rounded-lg bg-royal-bg border border-[#252525] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-royal-accent text-royal-bg text-xs font-bold cursor-pointer"
          >
            Salvar cliente
          </button>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-royal-surface border border-[#252525] p-10 text-center text-sm text-[#A5A5A5]">
          Nenhum cliente cadastrado no CRM ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="bg-royal-surface border border-[#252525] rounded-xl p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">{c.name}</h3>
                  <p className="text-xs text-[#A5A5A5]">
                    {c.phone} {c.email ? `· ${c.email}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditId(c.id);
                    setName(c.name);
                    setEmail(c.email || '');
                    setPhone(c.phone);
                    setCity(c.city || 'Manaus');
                    setOrigin(c.origin || '');
                    setInterestsText((c.interests || []).join(', '));
                    setInternalNotes(c.internalNotes || '');
                    setShowForm(true);
                  }}
                  className="text-xs text-royal-accent-light hover:underline cursor-pointer"
                >
                  Editar
                </button>
              </div>
              <p className="text-[11px] text-[#A5A5A5]">
                Origem: {c.origin || 'Site'} {c.lastLeadProtocol ? `· ${c.lastLeadProtocol}` : ''}
              </p>
              {c.interests && c.interests.length > 0 && (
                <p className="text-xs text-white/90">Interesses: {c.interests.join(', ')}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
