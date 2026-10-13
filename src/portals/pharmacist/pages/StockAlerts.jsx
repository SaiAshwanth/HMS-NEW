import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, Info, CheckCircle2, Eye, ClipboardPlus, ShieldCheck } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { PageHeader, Card, Button, EmptyState } from '../components/PharmacyUI';
import { getMedicineStatus, getTotalStock, getNearestExpiry, getBatchStatus } from '../utils/pharmacyHelpers';
import { daysUntil } from '../utils/date';
import { cn } from '../../../utils/cn';

const CATEGORIES = [
  { key: 'critical', title: 'Critical', icon: AlertOctagon, tone: 'bg-rose-50 text-rose-700 border-rose-200', iconTone: 'bg-rose-100 text-rose-600' },
  { key: 'warning', title: 'Warning', icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700 border-amber-200', iconTone: 'bg-amber-100 text-amber-600' },
  { key: 'info', title: 'Information', icon: Info, tone: 'bg-sky-50 text-sky-700 border-sky-200', iconTone: 'bg-sky-100 text-sky-600' },
];

export const StockAlerts = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const medicines = usePharmacyStore((s) => s.medicines);
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const reviewedAlertKeys = usePharmacyStore((s) => s.reviewedAlertKeys);
  const markAlertReviewed = usePharmacyStore((s) => s.markAlertReviewed);
  const unmarkAlertReviewed = usePharmacyStore((s) => s.unmarkAlertReviewed);

  const alerts = useMemo(() => {
    const list = [];
    // One alert per medicine (its most urgent status), with the numbers needed to act on it.
    medicines.forEach((m) => {
      const status = getMedicineStatus(m);
      const stock = getTotalStock(m);
      const below = stock > 0 && stock <= m.reorderLevel ? ` · also below reorder level (${stock}/${m.reorderLevel})` : '';
      if (status === 'Out of Stock') list.push({ key: `oos-${m.id}`, category: 'critical', title: `${m.name} is out of stock`, subtitle: `0 ${m.unit} available · Reorder level ${m.reorderLevel}`, medicineId: m.id, reorder: true });
      if (status === 'Expired') {
        const expired = m.batches.filter((b) => b.quantity > 0 && getBatchStatus(b) === 'Expired');
        list.push({ key: `expd-${m.id}`, category: 'critical', title: `${m.name} has expired stock`, subtitle: `${expired.reduce((s, b) => s + b.quantity, 0)} ${m.unit} in batch ${expired.map((b) => b.batchNumber).join(', ')} — remove from stock`, medicineId: m.id });
      }
      if (status === 'Low Stock') list.push({ key: `low-${m.id}`, category: 'warning', title: `${m.name} is below reorder level`, subtitle: `${stock} ${m.unit} remaining · Reorder level ${m.reorderLevel}`, medicineId: m.id, reorder: true });
      if (status === 'Expiring Soon') {
        const days = daysUntil(getNearestExpiry(m));
        const batch = m.batches.find((b) => b.quantity > 0 && b.expiryDate === getNearestExpiry(m));
        list.push({ key: `exp-${m.id}`, category: 'warning', title: `${m.name} expires in ${days} day${days === 1 ? '' : 's'}`, subtitle: `Batch ${batch?.batchNumber || '—'} · ${batch?.quantity ?? 0} ${m.unit}${below}`, medicineId: m.id, reorder: !!below });
      }
    });
    purchaseOrders.filter((po) => ['Pending Approval', 'Ordered'].includes(po.status)).forEach((po) =>
      list.push({ key: `po-${po.id}`, category: 'info', title: `${po.id} is ${po.status.toLowerCase()}`, subtitle: `${po.supplierName} · ${po.items.length} item${po.items.length === 1 ? '' : 's'}`, poId: po.id })
    );
    return list;
  }, [medicines, purchaseOrders]);

  const grouped = CATEGORIES.map((c) => ({
    ...c,
    items: alerts.filter((a) => a.category === c.key).sort((a, b) => (reviewedAlertKeys.includes(a.key) ? 1 : 0) - (reviewedAlertKeys.includes(b.key) ? 1 : 0)),
  }));

  const handleReview = (key) => { markAlertReviewed(key); toast('Alert marked as reviewed.', 'info', { label: 'Undo', onClick: () => unmarkAlertReviewed(key) }); };

  return (
    <div>
      <PageHeader title="Stock Alerts" subtitle={`${alerts.length} active alerts across the pharmacy`} />

      {alerts.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No active alerts" subtitle="All stock levels, expiries and orders look healthy." />
      ) : (
        <div className="space-y-6">
          {grouped.filter((g) => g.items.length > 0).map((g) => (
            <div key={g.key}>
              <div className="flex items-center gap-2 mb-3">
                <span className={cn('w-6 h-6 rounded-md flex items-center justify-center', g.iconTone)}><g.icon className="w-3.5 h-3.5" /></span>
                <h3 className="text-sm font-bold text-slate-800">{g.title}</h3>
                <span className="text-xs text-slate-500">({g.items.length})</span>
              </div>
              <div className="space-y-2">
                {g.items.map((a) => {
                  const reviewed = reviewedAlertKeys.includes(a.key);
                  return (
                    <Card key={a.key} className={cn('p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border shadow-none', reviewed ? 'bg-slate-50 border-slate-200' : g.tone)}>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">{a.title}</div>
                        <div className="text-xs text-slate-600 mt-0.5">{a.subtitle}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {a.medicineId && (
                          <Button size="sm" variant="secondary" icon={Eye} onClick={() => navigate('/portal/pharmacist/inventory', { state: { focusId: a.medicineId } })}>View</Button>
                        )}
                        {a.poId && (
                          <Button size="sm" variant="secondary" icon={Eye} onClick={() => navigate('/portal/pharmacist/purchase-orders', { state: { focusId: a.poId } })}>View</Button>
                        )}
                        {a.reorder && (
                          <Button size="sm" variant="outline" icon={ClipboardPlus} onClick={() => navigate('/portal/pharmacist/purchase-orders', { state: { createFor: a.medicineId } })}>Create PO</Button>
                        )}
                        {!reviewed ? (
                          <Button size="sm" variant="ghost" icon={CheckCircle2} onClick={() => handleReview(a.key)}>Mark Reviewed</Button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 px-2"><CheckCircle2 className="w-3.5 h-3.5" /> Reviewed</span>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
