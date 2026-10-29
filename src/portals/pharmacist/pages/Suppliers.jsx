import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Mail, Truck, Pill } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { Drawer } from '../components/Overlay';
import { PageHeader, Card, StatusBadge, SearchInput, Select, EmptyState, Table, THead, Th, Tr, Td } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';
import { formatCurrency } from '../utils/pharmacyHelpers';

// Open orders and last order are derived from purchase orders, so the
// supplier list can never disagree with the Purchase Orders page.
const OPEN = ['Pending Approval', 'Approved', 'Ordered', 'Partially Received'];

export const Suppliers = () => {
  const navigate = useNavigate();
  const suppliers = usePharmacyStore((s) => s.suppliers);
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [activeId, setActiveId] = useState(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers
      .map((s) => {
        const orders = purchaseOrders.filter((po) => po.supplierName === s.name).sort((a, b) => (a.orderDate < b.orderDate ? 1 : -1));
        return { ...s, orders, open: orders.filter((po) => OPEN.includes(po.status)).length, lastOrder: orders[0]?.orderDate };
      })
      .filter((s) => {
        if (q && !`${s.name} ${s.contactPerson} ${s.medicinesSupplied.join(' ')}`.toLowerCase().includes(q)) return false;
        if (status !== 'All' && s.status !== status) return false;
        return true;
      });
  }, [suppliers, purchaseOrders, search, status]);

  const active = rows.find((s) => s.id === activeId) || null;

  return (
    <div>
      <PageHeader title="Suppliers" subtitle={`${rows.length} of ${suppliers.length} suppliers`} />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search supplier, contact or medicine..." className="w-full sm:w-80" />
        <Select value={status} onChange={setStatus} className="w-40" label="Status" options={['All', 'Active', 'Inactive'].map((s) => ({ value: s, label: s === 'All' ? 'All Statuses' : s }))} />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Truck} title="No suppliers match your search" subtitle="Try a different name, contact or medicine." />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((s) => (
            <button key={s.id} type="button" onClick={() => setActiveId(s.id)} className="text-left rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/40">
              <Card className="p-5 h-full pp-hover-card hover:border-teal-300">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <StatusBadge status={s.status} />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{s.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{s.contactPerson}</p>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {s.phone}</div>
                  <div className="flex items-center gap-1.5 min-w-0"><Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> <span className="truncate">{s.email}</span></div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-700 font-medium">{s.open} open order{s.open !== 1 ? 's' : ''}</span>
                  <span className="text-slate-500">{s.lastOrder ? `Last order: ${formatDate(s.lastOrder)}` : 'No orders yet'}</span>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      <Drawer open={!!active} onClose={() => setActiveId(null)} title={active?.name} subtitle={active?.contactPerson}>
        {active && (
          <div className="space-y-6">
            <div className="flex items-center gap-2"><StatusBadge status={active.status} /></div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs font-medium text-slate-500 mb-0.5">Phone</div>
                <a href={`tel:${active.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 font-medium text-slate-900 hover:text-teal-700"><Phone className="w-3.5 h-3.5 text-slate-500" />{active.phone}</a>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500 mb-0.5">Email</div>
                <a href={`mailto:${active.email}`} className="inline-flex items-center gap-1.5 font-medium text-slate-900 hover:text-teal-700 break-all"><Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />{active.email}</a>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">Medicines supplied</div>
              <div className="flex flex-wrap gap-1.5">
                {active.medicinesSupplied.map((m) => (
                  <span key={m} className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-2.5 py-1 text-xs text-slate-700">
                    <Pill className="w-3 h-3 text-teal-700" /> {m}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">Purchase orders ({active.orders.length})</div>
              {active.orders.length === 0 ? (
                <p className="text-sm text-slate-500">No purchase orders with this supplier yet.</p>
              ) : (
                <Table>
                  <THead><Th>PO</Th><Th>Date</Th><Th>Total</Th><Th>Status</Th></THead>
                  <tbody>
                    {active.orders.map((po) => (
                      <Tr key={po.id}>
                        <Td>
                          <button type="button" onClick={() => navigate('/portal/pharmacist/purchase-orders', { state: { focusId: po.id } })} className="font-semibold text-teal-700 hover:underline">{po.id}</button>
                        </Td>
                        <Td className="whitespace-nowrap">{formatDate(po.orderDate)}</Td>
                        <Td className="tabular-nums">{formatCurrency(po.totalAmount)}</Td>
                        <Td><StatusBadge status={po.status} /></Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
