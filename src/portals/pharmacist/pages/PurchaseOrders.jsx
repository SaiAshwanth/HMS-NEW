import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Plus, Eye, Trash2, ClipboardList, Truck, PackageCheck, ChevronDown } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { MoreMenu, unitPlural } from './Inventory';
import { Modal, Drawer, ConfirmDialog } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState, IconButton } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';
import { cn } from '../../../utils/cn';
import { formatCurrency, getLatestPurchasePrice, getTotalStock, getOnOrder } from '../utils/pharmacyHelpers';

const STATUSES = ['Draft', 'Pending Approval', 'Approved', 'Ordered', 'Partially Received', 'Received', 'Cancelled'];
// Status-only steps. Receiving is NOT a status change here: it goes through
// Goods Received, which adds the stock to inventory.
const NEXT_STATUS = { 'Pending Approval': 'Approved', Approved: 'Ordered' };
const NEXT_LABEL = { Approved: 'Approve Order', Ordered: 'Mark as Ordered' };
const RECEIVABLE = ['Ordered', 'Partially Received'];
const fieldCls = 'w-full px-2.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500';
// Buying price from Inventory (never the selling price); blank only if none was ever recorded.
const lastCost = (m) => (m ? getLatestPurchasePrice(m) : 0) || '';
const isQty = (v) => /^\d+$/.test(String(v).trim()) && Number(v) > 0;
const bad = 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500';
const isMoney = (v) => /^\d+(\.\d{1,2})?$/.test(String(v).trim()) && Number(v) > 0;


// Same numbers Inventory shows: usable (non-expired) stock and the reorder level.
// Suggested order refills to twice the reorder level, minus what is already on order.
const stockInfo = (m, orders) => {
  const stock = getTotalStock(m);
  const onOrder = getOnOrder(m, orders).qty;
  return { stock, onOrder, suggested: Math.max(1, m.reorderLevel * 2 - stock - onOrder) };
};


// Under each order line: the same stock figures Inventory shows, so the quantity can be checked.
const LineStock = ({ medicine, orders, quantity, supplierName, onUseSuggested }) => {
  if (!medicine) return null;
  const { stock, onOrder, suggested } = stockInfo(medicine, orders);
  const units = unitPlural(medicine.unit);
  const low = stock <= medicine.reorderLevel;
  return (
    <div className="col-span-full -mt-1 space-y-0.5">
    <p className="text-xs text-slate-500 tabular-nums">
      Quantity and price are per <span className="font-semibold text-slate-700">{String(medicine.unit).toLowerCase()}</span>{' · '}
      In stock <span className={low ? 'font-semibold text-rose-700' : 'font-semibold text-slate-700'}>{stock}</span> {units}
      {' · '}Reorder level <span className="font-semibold text-slate-700">{medicine.reorderLevel}</span>
      {onOrder > 0 && <>{' · '}Already on order <span className="font-semibold text-slate-700">{onOrder}</span></>}
      {' · '}Suggested <span className="font-semibold text-slate-700">{suggested}</span>
      {String(quantity) !== String(suggested) && (
        <button type="button" onClick={onUseSuggested} className="ml-2 font-semibold text-teal-700 hover:text-teal-800 hover:underline">Use {suggested}</button>
      )}
    </p>
    {medicine.supplier && supplierName && medicine.supplier !== supplierName && (
      <p className="text-xs font-medium text-amber-700">Usually supplied by {medicine.supplier} — check this supplier stocks it.</p>
    )}
    </div>
  );
};

// ── Create PO Modal ────────────────────────────────────────────────────────
const CreatePOModal = ({ open, onClose, prefillMedicineId }) => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const suppliers = usePharmacyStore((s) => s.suppliers);
  const createPurchaseOrder = usePharmacyStore((s) => s.createPurchaseOrder);
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const toast = useToast();

  const [supplierName, setSupplierName] = useState(suppliers[0]?.name || '');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);


  const makePOItem = (m) => ({
    id: `poi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    medicineId: m?.id || '',
    medicineName: m?.name || '',
    quantity: m ? stockInfo(m, purchaseOrders).suggested : 1,
    unitCost: lastCost(m),
  });

  React.useEffect(() => {
    if (open) {
      const pre = medicines.find((m) => m.id === prefillMedicineId);
      const preSupplier = pre && suppliers.find((s) => s.name === pre.supplier);
      setSupplierName(preSupplier?.name || suppliers[0]?.name || '');
      setExpectedDelivery('');
      setPriority(pre ? 'Urgent' : 'Normal');
      setNotes('');
      setItems([pre ? makePOItem(pre) : makePOItem(medicines[0])]);
      setSubmitting(false);
      setAttempted(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const today = new Date().toISOString().slice(0, 10);

  // Field-specific update scoped to item ID
  const updatePurchaseOrderItem = (itemId, field, value) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, [field]: value } : it))
    );
  };

  const removePurchaseOrderItem = (itemId) => {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  // New row: the first medicine not already on this order (one line per medicine).
  const addPurchaseOrderItem = () => {
    setItems((prev) => {
      const next = medicines.find((m) => !prev.some((it) => it.medicineName === m.name));
      return next ? [...prev, makePOItem(next)] : prev;
    });
  };

  const handleMedicineChange = (itemId, value) => {
    const m = medicines.find((x) => x.name === value);
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...makePOItem(m), id: it.id, medicineName: value } : it))
    );
  };

  const getLineTotal = (item) => {
    const q = Number(item.quantity);
    const c = Number(item.unitCost);
    return Number.isFinite(q) && q > 0 && Number.isFinite(c) && c >= 0 ? q * c : 0;
  };

  const orderTotal = items.reduce((sum, it) => sum + getLineTotal(it), 0);

  const itemError = items.some((it) => !it.medicineName || !isQty(it.quantity) || !isMoney(it.unitCost));

  const dateError = expectedDelivery && expectedDelivery < today;
  const valid = supplierName && expectedDelivery && !dateError && items.length > 0 && !itemError;

  // Problems are shown only after the first Create click, next to the field to fix.
  const submit = () => {
    if (submitting) return;
    if (!valid) { setAttempted(true); return; }
    setSubmitting(true);
    const result = createPurchaseOrder({
      supplierName,
      expectedDelivery,
      priority,
      notes,
      items: items.map((i) => ({
        medicineId: i.medicineId,
        medicineName: i.medicineName,
        quantity: Number(i.quantity),
        unitCost: Number(i.unitCost),
      })),
    });
    toast(result.message);
    onClose();
  };

  // Per-row medicine options: everything in the Inventory catalogue.
  // A medicine already on another row is left out, so it can't be ordered twice.
  const medicineOptions = (currentName) => {
    const taken = new Set(items.map((it) => it.medicineName).filter((n) => n !== currentName));
    const opts = medicines.filter((m) => !taken.has(m.name)).map((m) => ({ value: m.name, label: m.name }));
    if (currentName && !opts.find((o) => o.value === currentName)) {
      opts.unshift({ value: currentName, label: currentName });
    }
    return opts;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Purchase Order"
      size="lg"
      footer={
        <>
          <div className="mr-auto text-sm font-semibold text-slate-700">
            Order Total: <span className="font-bold text-teal-800">{formatCurrency(orderTotal)}</span>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={submitting}>
            Create Purchase Order
          </Button>
        </>
      }
    >
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Supplier</label>
          <Select value={supplierName} onChange={setSupplierName} label="Supplier" options={suppliers.map((s) => ({ value: s.name, label: s.name }))} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Expected Delivery</label>
          <input type="date" min={today} value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} aria-label="Expected delivery" aria-invalid={!!(dateError || (attempted && !expectedDelivery))} className={cn(fieldCls, (dateError || (attempted && !expectedDelivery)) && bad)} />
          {dateError ? <p className="text-xs text-rose-700 mt-1">Date cannot be in the past.</p>
            : attempted && !expectedDelivery && <p className="text-xs text-rose-700 mt-1">Pick the expected delivery date.</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Priority</label>
          <Select value={priority} onChange={setPriority} label="Priority" options={['Normal', 'Urgent', 'Low'].map((p) => ({ value: p, label: p }))} />
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-500">Medicine Items</label>
        <Button variant="ghost" size="sm" icon={Plus} onClick={addPurchaseOrderItem}>
          Add Item
        </Button>
      </div>

      <div className="space-y-3 mb-5">
        <div className="hidden sm:grid grid-cols-[1fr_80px_100px_90px_32px] gap-2 text-[11px] font-semibold text-slate-500 px-0.5">
          <span>Medicine</span>
          <span>Quantity</span>
          <span>Price each (₹)</span>
          <span className="text-right">Line total</span>
          <span />
        </div>

        {items.map((item) => {
          const med = medicines.find((m) => m.name === item.medicineName);
          const per = med ? String(med.unit).toLowerCase() : 'unit';
          const qtyBad = attempted && !isQty(item.quantity);
          const priceBad = attempted && !isMoney(item.unitCost);
          return (
          <div key={item.id} className="grid grid-cols-[1fr_80px] sm:grid-cols-[1fr_80px_100px_90px_32px] gap-2 items-center">
            {/* Medicine dropdown */}
            <div className="relative">
              <select
                aria-label="Medicine"
                value={item.medicineName}
                onChange={(e) => handleMedicineChange(item.id, e.target.value)}
                className="appearance-none w-full pl-3 pr-8 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400 cursor-pointer"
              >
                {medicineOptions(item.medicineName).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Quantity */}
            <input
              type="number"
              min={1}
              step={1}
              value={item.quantity}
              onChange={(e) => updatePurchaseOrderItem(item.id, 'quantity', e.target.value)}
              aria-label="Quantity"
              aria-invalid={qtyBad}
              className={cn(fieldCls, qtyBad && bad)}
            />

            {/* Price each — buying price per stock unit, filled in from Inventory */}
            <input
              type="number"
              min={0}
              step="0.01"
              value={item.unitCost}
              onChange={(e) => updatePurchaseOrderItem(item.id, 'unitCost', e.target.value)}
              placeholder="e.g. 12.50"
              aria-label={`Price each, per ${per}`}
              aria-invalid={priceBad}
              className={cn(fieldCls, priceBad && bad)}
            />

            {/* Line total */}
            <span className="text-sm font-medium text-slate-900 text-right tabular-nums">
              {formatCurrency(getLineTotal(item))}
            </span>

            {/* Remove */}
            <button
              type="button"
              aria-label="Remove item"
              disabled={items.length === 1}
              onClick={() => removePurchaseOrderItem(item.id)}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <LineStock
              medicine={med}
              orders={purchaseOrders}
              quantity={item.quantity}
              supplierName={supplierName}
              onUseSuggested={() => updatePurchaseOrderItem(item.id, 'quantity', String(stockInfo(med, purchaseOrders).suggested))}
            />
            {(qtyBad || priceBad) && (
              <p className="col-span-full -mt-1 text-xs font-medium text-rose-700">
                {[qtyBad && 'Enter a quantity of 1 or more (whole number).', priceBad && `Enter the price you pay per ${per}, e.g. 12.50.`].filter(Boolean).join(' ')}
              </p>
            )}
          </div>
          );
        })}
        {/* New medicines are added only in Inventory, so the catalogue has one entry point. */}
        <p className="text-xs text-slate-500">
          Medicine not listed?{' '}
          <Link to="/portal/pharmacist/inventory" onClick={onClose} className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">Add it in Inventory first</Link>
          , then use its Create PO button.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
      </div>

      {attempted && !valid && <p className="text-xs font-medium text-rose-700 mt-3" role="alert">Fix the fields marked in red to create the order.</p>}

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
  const medicines = usePharmacyStore((s) => s.medicines);
  const unitOf = (name) => unitPlural(medicines.find((m) => m.name === name)?.unit || 'unit');
  const setPurchaseOrderStatus = usePharmacyStore((s) => s.setPurchaseOrderStatus);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [cancelId, setCancelId] = useState(null); // PO waiting for cancel confirmation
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
                    <RowMenu
                      po={po}
                      onAdvance={(next) => { setPurchaseOrderStatus(po.id, next); toast(`${po.id} marked as ${next}.`); }}
                      onReceive={() => navigate('/portal/pharmacist/goods-received')}
                      onCancel={() => setCancelId(po.id)}
                    />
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
              <THead><Th>Medicine</Th><Th>Ordered</Th><Th>Received</Th><Th>Price each</Th><Th className="text-right">Subtotal</Th></THead>
              <tbody>
                {active.items.map((i, idx) => (
                  <Tr key={idx}>
                    <Td className="font-medium text-slate-800">{i.medicineName}</Td>
                    <Td className="whitespace-nowrap">{i.quantity} <span className="text-xs text-slate-500">{unitOf(i.medicineName)}</span></Td>
                    <Td className="whitespace-nowrap">{i.receivedQty || 0} <span className="text-xs text-slate-500">of {i.quantity}</span></Td>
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

      {/* Cancelling can't be undone, so it is confirmed first. */}
      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={() => { setPurchaseOrderStatus(cancelId, 'Cancelled'); toast(`${cancelId} cancelled.`, 'error'); setCancelId(null); }}
        title={`Cancel ${cancelId || 'order'}?`}
        description="The supplier order will be marked Cancelled and can't be received any more. This can't be undone."
        confirmLabel="Yes, cancel order"
        tone="danger"
      />
    </div>
  );
};
