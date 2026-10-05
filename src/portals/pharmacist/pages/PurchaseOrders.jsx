import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Eye, Trash2, ClipboardList, Truck, PackageCheck } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { MoreMenu } from './Inventory';
import { Modal, Drawer } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState, IconButton } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';
import { formatCurrency } from '../utils/pharmacyHelpers';

const STATUSES = ['Draft', 'Pending Approval', 'Approved', 'Ordered', 'Partially Received', 'Received', 'Cancelled'];
// Status-only steps. Receiving is NOT a status change here: it goes through
// Goods Received, which adds the stock to inventory.
const NEXT_STATUS = { 'Pending Approval': 'Approved', Approved: 'Ordered' };
const NEXT_LABEL = { Approved: 'Approve Order', Ordered: 'Mark as Ordered' };
const RECEIVABLE = ['Ordered', 'Partially Received'];
const fieldCls = 'w-full px-2.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500';
// Latest purchase price on record for a medicine (not its selling price).
const lastCost = (m) => (m?.batches?.length ? [...m.batches].sort((a, b) => (a.mfgDate < b.mfgDate ? 1 : -1))[0].purchasePrice : m?.unitPrice) || 0;

const CreatePOModal = ({ open, onClose, prefillMedicineId }) => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const suppliers = usePharmacyStore((s) => s.suppliers);
  const createPurchaseOrder = usePharmacyStore((s) => s.createPurchaseOrder);
  const toast = useToast();

  const itemFor = (m) => ({ medicineName: m?.name || '', quantity: m ? Math.max(1, m.reorderLevel * 2 - m.batches.reduce((s, b) => s + b.quantity, 0)) : 1, unitCost: lastCost(m) });
  const blankItem = () => itemFor(medicines[0]);
  const [supplierName, setSupplierName] = useState(suppliers[0]?.name || '');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([blankItem()]);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (open) {
      const pre = medicines.find((m) => m.id === prefillMedicineId);
      const preSupplier = pre && suppliers.find((s) => s.name === pre.supplier);
      setSupplierName(preSupplier?.name || suppliers[0]?.name || '');
      setExpectedDelivery('');
      setPriority(pre ? 'Urgent' : 'Normal');
      setNotes('');
      setItems([pre ? itemFor(pre) : blankItem()]);
      setSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const today = new Date().toISOString().slice(0, 10);
  const lineTotal = (i) => (Number.isInteger(Number(i.quantity)) && Number(i.quantity) > 0 && Number(i.unitCost) > 0 ? Number(i.quantity) * Number(i.unitCost) : 0);
  const total = items.reduce((sum, i) => sum + lineTotal(i), 0);
  const itemError = items.some((i) => !i.medicineName || !Number.isInteger(Number(i.quantity)) || Number(i.quantity) <= 0 || !(Number(i.unitCost) > 0));
  const dateError = expectedDelivery && expectedDelivery < today;
  const valid = supplierName && expectedDelivery && !dateError && !itemError;

  const updateItem = (idx, patch) => setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const result = createPurchaseOrder({ supplierName, expectedDelivery, priority, notes, items: items.map((i) => ({ ...i, quantity: Number(i.quantity), unitCost: Number(i.unitCost) })) });
    toast(result.message);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create Purchase Order" size="lg" footer={<>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button onClick={submit} loading={submitting} disabled={!valid}>Create Purchase Order</Button>
    </>}>
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Supplier</label>
          <Select value={supplierName} onChange={setSupplierName} label="Supplier" options={suppliers.map((s) => ({ value: s.name, label: s.name }))} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Expected Delivery</label>
          <input type="date" min={today} value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} aria-label="Expected delivery" className={fieldCls} />
          {dateError && <p className="text-xs text-rose-700 mt-1">Date cannot be in the past.</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Priority</label>
          <Select value={priority} onChange={setPriority} label="Priority" options={['Normal', 'Urgent', 'Low'].map((p) => ({ value: p, label: p }))} />
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-500">Medicine Items</label>
        <Button variant="ghost" size="sm" icon={Plus} onClick={() => setItems((prev) => [...prev, blankItem()])}>Add Item</Button>
      </div>
      <div className="space-y-2 mb-5">
        <div className="hidden sm:grid grid-cols-[1fr_80px_100px_90px_32px] gap-2 text-[11px] font-semibold text-slate-500 px-0.5">
          <span>Medicine</span><span>Qty</span><span>Unit cost (₹)</span><span className="text-right">Line total</span><span />
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-[1fr_80px] sm:grid-cols-[1fr_80px_100px_90px_32px] gap-2 items-center">
            <Select value={item.medicineName} onChange={(v) => { const m = medicines.find((x) => x.name === v); updateItem(idx, { medicineName: v, unitCost: lastCost(m) }); }} label="Medicine" options={medicines.map((m) => ({ value: m.name, label: m.name }))} />
            <input type="number" min={1} step={1} value={item.quantity} onChange={(e) => updateItem(idx, { quantity: e.target.value })} aria-label="Quantity" className={fieldCls} />
            <input type="number" min={0} step="0.01" value={item.unitCost} onChange={(e) => updateItem(idx, { unitCost: e.target.value })} aria-label="Unit cost" className={fieldCls} />
            <span className="text-sm font-medium text-slate-900 text-right tabular-nums">{formatCurrency(lineTotal(item))}</span>
            <button type="button" aria-label="Remove item" disabled={items.length === 1} onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center disabled:opacity-30">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
      </div>

      {itemError && <p className="text-xs text-rose-700 mb-2">Each item needs a whole-number quantity above 0 and a unit cost above 0.</p>}
      <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex justify-between text-sm">
        <span className="text-slate-500 font-medium">Order Total</span>
        <span className="font-bold text-slate-800">{formatCurrency(total)}</span>
      </div>
    </Modal>
  );
};

// Uses the inventory row menu (portal + flip-up) so it is never clipped on the last rows.
const RowMenu = ({ po, onAdvance, onReceive, onCancel }) => {
  const next = NEXT_STATUS[po.status];
  const items = [
    next && { label: NEXT_LABEL[next], icon: Truck, onClick: () => onAdvance(next) },
    RECEIVABLE.includes(po.status) && { label: 'Receive goods', icon: PackageCheck, onClick: onReceive },
    !['Received', 'Cancelled'].includes(po.status) && { label: 'Cancel order', icon: Trash2, onClick: onCancel, danger: true },
  ].filter(Boolean);
  return items.length ? <MoreMenu items={items} /> : null;
};

export const PurchaseOrders = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const setPurchaseOrderStatus = usePharmacyStore((s) => s.setPurchaseOrderStatus);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  // Opened from Stock Alerts: create a PO for a medicine, or view a specific order.
  const [createOpen, setCreateOpen] = useState(!!location.state?.createFor);
  const [prefillId, setPrefillId] = useState(location.state?.createFor || null);
  const [activeId, setActiveId] = useState(location.state?.focusId || null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return purchaseOrders.filter((po) => {
      if (q && !`${po.id} ${po.supplierName}`.toLowerCase().includes(q)) return false;
      if (status !== 'All' && po.status !== status) return false;
      return true;
    });
  }, [purchaseOrders, search, status]);

  const active = purchaseOrders.find((p) => p.id === activeId) || null;

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        subtitle={`${filtered.length} of ${purchaseOrders.length} orders`}
        actions={<>
          <Button variant="secondary" icon={PackageCheck} onClick={() => navigate('/portal/pharmacist/goods-received')}>Goods Received</Button>
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>Create Purchase Order</Button>
        </>}
      />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search PO number, supplier..." className="w-full sm:w-72" />
        <Select value={status} onChange={setStatus} className="w-48" label="Status" options={[{ value: 'All', label: 'All Statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No purchase orders found" subtitle="Create a new order to restock inventory." action={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Create Purchase Order</Button>} />
      ) : (
        <Table minWidth="min-w-0">
          <THead>
            <Th>PO Number</Th>
            <Th className="hidden md:table-cell">Supplier</Th>
            <Th className="hidden lg:table-cell">Order Date</Th>
            <Th className="hidden md:table-cell">Expected</Th>
            <Th className="hidden lg:table-cell">Items</Th>
            <Th className="hidden md:table-cell">Total</Th>
            <Th className="hidden md:table-cell">Status</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <tbody>
            {filtered.map((po) => (
              <Tr key={po.id}>
                <Td className="font-semibold text-slate-900 whitespace-nowrap">
                  {po.id}
                  {/* Small screens: supplier, total and status stack under the PO number. */}
                  <div className="md:hidden mt-0.5 space-y-1.5 font-normal whitespace-normal">
                    <div className="text-xs text-slate-500">{po.supplierName} · <span className="font-medium text-slate-700 tabular-nums">{formatCurrency(po.totalAmount)}</span></div>
                    <StatusBadge status={po.status} />
                  </div>
                </Td>
                <Td className="hidden md:table-cell">{po.supplierName}</Td>
                <Td className="hidden lg:table-cell whitespace-nowrap">{formatDate(po.orderDate)}</Td>
                <Td className="hidden md:table-cell whitespace-nowrap">{formatDate(po.expectedDelivery)}</Td>
                <Td className="hidden lg:table-cell">{po.items.length}</Td>
                <Td className="hidden md:table-cell font-medium whitespace-nowrap tabular-nums">{formatCurrency(po.totalAmount)}</Td>
                <Td className="hidden md:table-cell"><StatusBadge status={po.status} /></Td>
                <Td>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton icon={Eye} label="View order" onClick={() => setActiveId(po.id)} />
                    <RowMenu po={po} onAdvance={(next) => { setPurchaseOrderStatus(po.id, next); toast(`${po.id} marked as ${next}.`); }} onReceive={() => navigate('/portal/pharmacist/goods-received')} onCancel={() => { setPurchaseOrderStatus(po.id, 'Cancelled'); toast(`${po.id} cancelled.`, 'error'); }} />
                  </div>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <CreatePOModal open={createOpen} prefillMedicineId={prefillId} onClose={() => { setCreateOpen(false); setPrefillId(null); }} />

      <Drawer open={!!active} onClose={() => setActiveId(null)} title={active?.id} subtitle={active ? `${active.supplierName} · ${active.status}` : ''}>
        {active && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Order Date</div><div className="text-slate-800 font-medium">{formatDate(active.orderDate)}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Expected Delivery</div><div className="text-slate-800 font-medium">{formatDate(active.expectedDelivery)}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Priority</div><StatusBadge status={active.priority} /></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Status</div><StatusBadge status={active.status} /></div>
            </div>
            <Table>
              <THead><Th>Medicine</Th><Th>Ordered</Th><Th>Received</Th><Th>Unit Cost</Th><Th className="text-right">Subtotal</Th></THead>
              <tbody>
                {active.items.map((i, idx) => (
                  <Tr key={idx}>
                    <Td className="font-medium text-slate-800">{i.medicineName}</Td>
                    <Td>{i.quantity}</Td>
                    <Td>{i.receivedQty || 0}</Td>
                    <Td>{formatCurrency(i.unitCost)}</Td>
                    <Td className="text-right font-semibold">{formatCurrency(i.quantity * i.unitCost)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <div className="flex justify-end text-sm font-bold text-slate-800">Total: {formatCurrency(active.totalAmount)}</div>
            {active.notes && <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Notes</div><p className="text-sm text-slate-600">{active.notes}</p></div>}
          </div>
        )}
      </Drawer>
    </div>
  );
};
