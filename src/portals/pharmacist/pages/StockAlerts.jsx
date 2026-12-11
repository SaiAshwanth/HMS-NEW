import { useReduxPageState } from '../../../redux/moduleState.js';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, Info, CheckCircle2, Eye, ClipboardPlus, ShieldCheck, BellRing } from 'lucide-react';
import { useToast } from '../components/Toast';
import { PageHeader, Card, Button, EmptyState } from '../components/PharmacyUI';
import { pharmacyService, apiErrorMessage } from '../services/pharmacyService';
import { cn } from '../../../utils/cn';

const alertsApi = pharmacyService.stockAlerts;

// Groups come from the API's Severity: Critical (out of stock, expired), Warning (expiring soon, low stock), Information (open POs).
const CATEGORIES = [
  { key: 'Critical', title: 'Critical', icon: AlertOctagon, tone: 'bg-rose-50 text-rose-700 border-rose-200', iconTone: 'bg-rose-100 text-rose-600' },
  { key: 'Warning', title: 'Warning', icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700 border-amber-200', iconTone: 'bg-amber-100 text-amber-600' },
  { key: 'Information', title: 'Information', icon: Info, tone: 'bg-sky-50 text-sky-700 border-sky-200', iconTone: 'bg-sky-100 text-sky-600' },
];

const num = (v) => Number(v ?? 0).toLocaleString('en-IN');
const plural = (n, word) => `${word}${Number(n) === 1 ? '' : 's'}`;

// API row -> what the card shows. One alert per medicine (its most urgent) and one per Pending Approval / Ordered PO.
const toAlert = (r) => {
  const isPo = r.AlertType === 'PURCHASE_ORDER';
  const unit = r.Unit || 'unit';
  const base = {
    key: isPo ? `po-${r.PurchaseOrderId}` : `med-${r.MedicineId}`,
    type: r.AlertType,
    severity: r.Severity,
    medicineId: isPo ? null : r.MedicineId,
    poId: isPo ? r.PurchaseOrderId : null,
    reorder: !!r.CanCreatePO && !isPo,
    reviewed: !!r.Reviewed,
  };
  const name = r.MedicineName;
  switch (r.AlertType) {
    case 'OUT_OF_STOCK':
      return { ...base, title: `${name} is out of stock`, subtitle: `0 ${unit} available · Reorder level ${num(r.ReorderLevel)}${Number(r.ExpiredQuantity) > 0 ? ` · ${num(r.ExpiredQuantity)} ${unit} expired (${r.ExpiredBatchNumbers}) — remove from stock` : ''}` };
    case 'EXPIRED':
      return { ...base, title: `${name} has expired stock`, subtitle: `${num(r.ExpiredQuantity)} ${unit} expired · Batch ${r.ExpiredBatchNumbers || '—'} — remove from stock` };
    case 'LOW_STOCK':
      return { ...base, title: `${name} is below reorder level`, subtitle: `${num(r.AvailableQuantity)} ${unit} remaining · Reorder level ${num(r.ReorderLevel)}` };
    case 'EXPIRING_SOON': {
      const days = Number(r.DaysToExpiry);
      const below = r.AvailableQuantity > 0 && r.AvailableQuantity <= r.ReorderLevel ? ` · also below reorder level (${num(r.AvailableQuantity)}/${num(r.ReorderLevel)})` : '';
      return { ...base, title: days === 0 ? `${name} expires today` : `${name} expires in ${days} ${plural(days, 'day')}`, subtitle: `Batch ${r.BatchNumber || '—'} · ${num(r.BatchQuantity)} ${unit}${below}` };
    }
    case 'PURCHASE_ORDER':
      return { ...base, title: `${r.PurchaseOrderNumber} is ${r.PurchaseOrderStatus === 'Ordered' ? 'in progress' : String(r.PurchaseOrderStatus || '').toLowerCase()}`, subtitle: `${r.SupplierName || '—'} · ${r.ItemCount ?? 0} ${plural(r.ItemCount, 'item')}` };
    default:
      return { ...base, title: name || r.PurchaseOrderNumber || 'Alert', subtitle: r.AlertMessage || '' };
  }
};

// The review call identifies a medicine alert by medicineId and a PO alert by purchaseOrderId (never both).
const reviewBody = (a, reviewed) => (a.poId ? { alertType: a.type, purchaseOrderId: Number(a.poId), reviewed } : { alertType: a.type, medicineId: Number(a.medicineId), reviewed });

export const StockAlerts = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [state, setState] = useReduxPageState('pharmacist', 'StockAlerts.state', { rows: [], total: 0, loading: true, error: '' });
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return alertsApi.list()
      .then(({ rows, meta }) => setState({ rows: rows.map(toAlert), total: meta.total ?? rows.length, loading: false, error: '' }))
      .catch((e) => setState({ rows: [], total: 0, loading: false, error: apiErrorMessage(e, 'Could not load stock alerts.') }));
  }, []);

  useEffect(() => { load(); }, [load]);

  const setReview = async (a, reviewed) => {
    if (busy) return;
    setBusy(a.key);
    try {
      const res = await alertsApi.setReview(reviewBody(a, reviewed));
      if (reviewed) toast(res?.message || 'Alert marked as reviewed.', 'info', { label: 'Undo', onClick: () => setReview(a, false) });
      else toast(res?.message || 'Alert review undone.', 'info');
      await load();
    } catch (e) {
      toast(apiErrorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  };

  const alerts = state.rows;
  // Reviewed alerts stay in their group, greyed, at the bottom.
  const grouped = CATEGORIES.map((c) => ({
    ...c,
    items: alerts.filter((a) => a.severity === c.key).sort((a, b) => Number(a.reviewed) - Number(b.reviewed)),
  }));

  return (
    <div>
      <PageHeader title="Stock Alerts" subtitle={state.loading && !alerts.length ? 'Checking stock levels, expiries and orders…' : `${state.total} active ${plural(state.total, 'alert')} across the pharmacy`} />

      {state.loading && !alerts.length ? (
        <p className="py-16 text-center text-sm text-slate-500">Loading alerts…</p>
      ) : state.error ? (
        <EmptyState icon={BellRing} title="Could not load stock alerts" subtitle={state.error} action={<Button size="sm" variant="secondary" onClick={load}>Try again</Button>} />
      ) : alerts.length === 0 ? (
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
                {g.items.map((a) => (
                  <Card key={a.key} className={cn('p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border shadow-none', a.reviewed ? 'bg-slate-50 border-slate-200' : g.tone)}>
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
                      {!a.reviewed ? (
                        <Button size="sm" variant="ghost" icon={CheckCircle2} loading={busy === a.key} disabled={busy != null} onClick={() => setReview(a, true)}>Mark Reviewed</Button>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 px-2"><CheckCircle2 className="w-3.5 h-3.5" /> Reviewed</span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
