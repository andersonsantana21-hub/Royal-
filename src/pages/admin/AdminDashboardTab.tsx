import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CustomerRecord, Lead, Vehicle } from '../../types';
import { LEAD_STATUS_LABELS } from '../../utils/formatters';

interface AdminDashboardTabProps {
  vehicles: Vehicle[];
  leads: Lead[];
  customers: CustomerRecord[];
}

export const AdminDashboardTab: React.FC<AdminDashboardTabProps> = ({
  vehicles,
  leads,
  customers,
}) => {
  const stats = useMemo(() => {
    const totalVehicles = vehicles.length;
    const available = vehicles.filter((v) => v.status === 'disponivel').length;
    const reserved = vehicles.filter((v) => v.status === 'reservado').length;
    const sold = vehicles.filter((v) => v.status === 'vendido').length;
    const totalLeads = leads.length;
    const pendingLeads = leads.filter(
      (l) => l.status === 'novo_lead' || l.status === 'aguardando_contato'
    ).length;
    const handledLeads = leads.filter(
      (l) =>
        l.status === 'em_atendimento' ||
        l.status === 'proposta_enviada' ||
        l.status === 'em_negociacao' ||
        l.status === 'venda_concluida'
    ).length;

    return {
      totalVehicles,
      available,
      reserved,
      sold,
      totalCustomers: customers.length,
      totalLeads,
      pendingLeads,
      handledLeads,
    };
  }, [vehicles, leads, customers]);

  const vehicleChartData = useMemo(
    () => [
      { name: 'Disponíveis', total: stats.available },
      { name: 'Reservados', total: stats.reserved },
      { name: 'Vendidos', total: stats.sold },
      { name: 'Rascunho', total: vehicles.filter((v) => v.status === 'rascunho').length },
    ],
    [stats, vehicles]
  );

  const leadChartData = useMemo(() => {
    const keys = Object.keys(LEAD_STATUS_LABELS) as Array<keyof typeof LEAD_STATUS_LABELS>;
    return keys.map((k) => ({
      name: LEAD_STATUS_LABELS[k],
      total: leads.filter((l) => l.status === k).length,
    }));
  }, [leads]);

  const kpis = [
    { label: 'Total de veículos', value: stats.totalVehicles },
    { label: 'Disponíveis', value: stats.available },
    { label: 'Reservados', value: stats.reserved },
    { label: 'Vendidos', value: stats.sold },
    { label: 'Clientes CRM', value: stats.totalCustomers },
    { label: 'Propostas / Leads', value: stats.totalLeads },
    { label: 'Leads pendentes', value: stats.pendingLeads },
    { label: 'Atendimentos realizados', value: stats.handledLeads },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">Visão geral comercial</h2>
        <p className="text-xs text-[#A5A5A5] mt-1">
          Indicadores em tempo real do estoque, clientes e funil de atendimento da Royal Car Manaus.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="bg-royal-surface border border-[#252525] rounded-xl p-4 sm:p-5"
          >
            <p className="text-xs text-[#A5A5A5]">{item.label}</p>
            <p className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular mt-2">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Distribuição do estoque por status</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252525" />
                <XAxis dataKey="name" stroke="#A5A5A5" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#A5A5A5" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--royal-bg, #080808)',
                    borderColor: '#252525',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="total" fill="var(--royal-accent, #C9A24A)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-royal-surface border border-[#252525] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Pipeline de propostas e leads</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252525" />
                <XAxis dataKey="name" stroke="#A5A5A5" fontSize={10} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} stroke="#A5A5A5" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--royal-bg, #080808)',
                    borderColor: '#252525',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="total" fill="var(--royal-accent-light, #E5C77D)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
