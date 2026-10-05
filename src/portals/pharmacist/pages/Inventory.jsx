import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { MoreHorizontal, SlidersHorizontal, History, Boxes, Pencil } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Modal, Drawer } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState, FilterChip } from '../components/PharmacyUI';
import { getMedicineStatus, getTotalStock, getNearestExpiry, getBatchStatus } from '../utils/pharmacyHelpers';
import { formatDate, daysUntil } from '../utils/date';
import { cn } from '../../../utils/cn';

// "Critical" is an Inventory-only refinement of Low Stock (shared helpers are
// used by other pages, so they stay untouched).
const STATUSES = ['In Stock', 'Low Stock', 'Critical', 'Out of Stock', 'Expiring Soon', 'Expired'];
// 'Dispensed' is intentionally not a manual type — dispensing goes through the
// Dispensing workflow so it is tied to a prescription.
// New stock arrives via Purchase Orders → Receive goods; these cover losses, returns and count fixes.
const ADJUST_TYPES = ['Damaged', 'Expired', 'Lost', 'Returned', 'Correction'];
const REMOVE_TYPES = new Set(['Dispensed', 'Damaged', 'Expired', 'Lost']);

const inputCls = 'w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500';

const AdjustStockModal = ({ open, onClose, medicine }) => {
  const adjustStock = usePharmacyStore((s) => s.adjustStock);
  const toast = useToast();
  const [batchNumber, setBatchNumber] = useState(medicine?.batches[0]?.batchNumber || '');
  const [type, setType] = useState('Damaged');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [confirming, setConfirming] = useState(false);

  React.useEffect(() => {
    if (open) {
      setBatchNumber(medicine?.batches[0]?.batchNumber || '');
      setType('Damaged');
      setQuantity('1');
      setReason('');
      setNotes('');
      setConfirming(false);
    }
  }, [open, medicine]);

  if (!medicine) return null;
  const batch = medicine.batches.find((b) => b.batchNumber === batchNumber);
  const current = batch?.quantity ?? 0;
  const isCorrection = type === 'Correction';
  const parsed = Number(quantity);
  const isWhole = quantity.trim() !== '' && Number.isInteger(parsed);
  const delta = !isWhole ? 0 : isCorrection ? parsed : REMOVE_TYPES.has(type) ? -Math.abs(parsed) : Math.abs(parsed);
  const isRemoval = delta < 0;
  const next = current + delta;

  let error = '';
  if (!batch) error = 'Select a batch.';
  else if (!isWhole) error = 'Enter a whole number.';
  else if (isCorrection ? parsed === 0 : parsed <= 0) error = isCorrection ? 'A correction cannot be zero.' : 'Quantity must be greater than zero.';
  else if (next < 0) error = `This batch has only ${current} ${medicine.unit} — you cannot remove ${Math.abs(delta)}.`;
  const reasonMissing = isRemoval && !reason.trim();

  const submit = () => {
    const result = adjustStock({ medicineId: medicine.id, batchNumber, type, quantity: parsed, reason, notes });
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) onClose();
    else setConfirming(false);
  };

  const Summary = (
    <div className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-50 divide-x divide-slate-200 text-center" aria-live="polite">
      <div className="px-3 py-2.5">
        <div className="text-[11px] font-medium text-slate-500">Current stock</div>
        <div className="text-lg font-semibold text-slate-900 tabular-nums">{current}</div>
      </div>
      <div className="px-3 py-2.5">
        <div className="text-[11px] font-medium text-slate-500">Adjustment</div>
        <div className={cn('text-lg font-semibold tabular-nums', delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-rose-700' : 'text-slate-500')}>{delta > 0 ? `+${delta}` : delta}</div>
      </div>
      <div className="px-3 py-2.5">
        <div className="text-[11px] font-medium text-slate-500">New stock</div>
        <div className={cn('text-lg font-semibold tabular-nums', next < 0 ? 'text-rose-700' : 'text-slate-900')}>{error && next < 0 ? '—' : next}</div>
      </div>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Adjust Stock — ${medicine.name}`}
      footer={
        confirming ? (
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>Back</Button>
            <Button onClick={submit}>Confirm Adjustment</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={() => setConfirming(true)} disabled={!!error || reasonMissing}>Review</Button>
          </>
        )
      }
    >
      {!confirming ? (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Batch</label>
            <Select value={batchNumber} onChange={setBatchNumber} label="Batch" options={medicine.batches.map((b) => ({ value: b.batchNumber, label: `${b.batchNumber} · ${b.quantity} on hand · exp ${formatDate(b.expiryDate)}` }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Adjustment type</label>
              <Select value={type} onChange={setType} label="Adjustment type" options={ADJUST_TYPES.map((t) => ({ value: t, label: t }))} />
            </div>
            <div>
              <label htmlFor="adj-qty" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Quantity {isCorrection && <span className="font-normal text-slate-500">(negative to subtract)</span>}
              </label>
              <input
                id="adj-qty"
                type="number"
                inputMode="numeric"
                step={1}
                min={isCorrection ? undefined : 1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                aria-invalid={!!error}
                className={cn(inputCls, 'tabular-nums font-medium', error && 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500')}
              />
            </div>
          </div>
          {Summary}
          {error && <p className="text-xs font-medium text-rose-700" role="alert">{error}</p>}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Reason {isRemoval && <span className="text-rose-600">*</span>}
            </label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={isRemoval ? 'Required when removing stock' : 'Optional'} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={cn(inputCls, 'resize-none')} />
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <p className="text-slate-600">Please confirm this stock adjustment:</p>
          {Summary}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-2">
            <div className="flex justify-between"><span className="text-slate-500">Medicine</span><span className="font-semibold text-slate-900">{medicine.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Batch</span><span className="font-semibold text-slate-900">{batchNumber}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-semibold text-slate-900">{type}</span></div>
            {reason && <div className="flex justify-between gap-4"><span className="text-slate-500">Reason</span><span className="font-semibold text-slate-900 text-right">{reason}</span></div>}
          </div>
        </div>
      )}
    </Modal>
  );
};

const EditMedicineModal = ({ open, onClose, medicine }) => {
  const updateMedicineDetails = usePharmacyStore((s) => s.updateMedicineDetails);
  const toast = useToast();
  const [reorderLevel, setReorderLevel] = useState(medicine?.reorderLevel || 0);
  const [location, setLocation] = useState(medicine?.location || '');
  const [storage, setStorage] = useState(medicine?.storage || '');

  React.useEffect(() => {
    if (open) {
      setReorderLevel(medicine?.reorderLevel || 0);
      setLocation(medicine?.location || '');
      setStorage(medicine?.storage || '');
    }
  }, [open, medicine]);

  if (!medicine) return null;
  const level = Number(reorderLevel);
  const levelError = String(reorderLevel).trim() === '' || !Number.isInteger(level) || level < 0 ? 'Enter a whole number of 0 or more.' : !location.trim() ? 'Storage location is required.' : '';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit — ${medicine.name}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button disabled={!!levelError} onClick={() => { updateMedicineDetails(medicine.id, { reorderLevel: level, location: location.trim(), storage: storage.trim() }); toast('Medicine details updated.'); onClose(); }}>Save Changes</Button>
      </>}
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="edit-reorder" className="block text-xs font-semibold text-slate-600 mb-1.5">Reorder level <span className="font-normal text-slate-500">({medicine.unit})</span></label>
          <input id="edit-reorder" type="number" min={0} step={1} value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Storage location</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Storage requirements</label>
          <input value={storage} onChange={(e) => setStorage(e.target.value)} className={inputCls} />
        </div>
        {levelError && <p className="text-xs font-medium text-rose-700" role="alert">{levelError}</p>}
      </div>
    </Modal>
  );
};

// ---------------------------------------------------------------------------
// Presentation helpers — derived from the same data/helpers as before, only
// turned into plain-language labels. Text always accompanies colour.
// ---------------------------------------------------------------------------

const TONE = {
  emerald: { text: 'text-emerald-700', dot: 'bg-emerald-500', bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15' },
  amber: { text: 'text-amber-700', dot: 'bg-amber-500', bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 ring-amber-600/20' },
  rose: { text: 'text-rose-700', dot: 'bg-rose-500', bar: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-600/15' },
  slate: { text: 'text-slate-500', dot: 'bg-slate-400', bar: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600 ring-slate-500/15' },
};

const STATUS_TONE = { 'In Stock': 'emerald', 'Low Stock': 'amber', Critical: 'rose', 'Out of Stock': 'rose', 'Expiring Soon': 'amber', Expired: 'rose' };

// Critical = at or below half the reorder level (but not zero).
const isCritical = (m) => {
  const stock = getTotalStock(m);
  return stock > 0 && stock <= m.reorderLevel / 2;
};

// Row status: the existing status, with Low Stock split into Low / Critical.
const displayStatus = (m) => {
  const s = getMedicineStatus(m);
  return s === 'Low Stock' && isCritical(m) ? 'Critical' : s;
};

const stockLevel = (m) => {
  const stock = getTotalStock(m);
  if (stock === 0) return { label: 'Out of stock', tone: 'rose' };
  if (stock <= m.reorderLevel / 2) return { label: 'Critical', tone: 'rose' };
  if (stock <= m.reorderLevel) return { label: 'Low stock', tone: 'amber' };
  return { label: 'Healthy stock', tone: 'emerald' };
};

const expiryInfo = (iso) => {
  if (!iso) return null;
  const d = daysUntil(iso);
  if (d < 0) return { text: 'Expired', tone: 'rose' };
  if (d === 0) return { text: 'Expires today', tone: 'rose' };
  if (d <= 30) return { text: `Expires in ${d} day${d === 1 ? '' : 's'}`, tone: 'amber' };
  if (d <= 60) return { text: `Expires in ${d} days`, tone: 'slate' };
  const months = Math.round(d / 30.4);
  return { text: `Expires in ${months} months`, tone: 'slate' };
};

const InvBadge = ({ status }) => {
  const tone = TONE[STATUS_TONE[status] || 'slate'];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap', tone.badge)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', tone.dot)} />
      {status}
    </span>
  );
};

const StockCell = ({ m }) => {
  const stock = getTotalStock(m);
  const level = stockLevel(m);
  const tone = TONE[level.tone];
  const fill = Math.min(stock / Math.max(m.reorderLevel * 2, 1), 1);
  return (
    <div className="min-w-[96px]">
      <div className="whitespace-nowrap">
        <span className="font-semibold text-slate-900 tabular-nums">{stock}</span>{' '}
        <span className="text-slate-500 text-xs">{m.unit}</span>
      </div>
      <div className="mt-1 h-1 w-20 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <div className={cn('h-full rounded-full', tone.bar)} style={{ width: `${Math.max(fill * 100, stock > 0 ? 4 : 0)}%` }} />
      </div>
      <div className={cn('mt-1 text-xs font-medium', tone.text)}>{level.label}</div>
    </div>
  );
};

const ExpiryCell = ({ m }) => {
  const nearest = getNearestExpiry(m);
  if (!nearest) return <span className="text-slate-400">—</span>;
  const info = expiryInfo(nearest);
  return (
    <div>
      <div className="whitespace-nowrap text-slate-800">{formatDate(nearest)}</div>
      <div className={cn('text-xs mt-0.5 whitespace-nowrap', info.tone === 'slate' ? 'text-slate-400' : cn('font-medium', TONE[info.tone].text))}>{info.text}</div>
    </div>
  );
};

// Small "More" menu rendered in a portal so the table's scroll box never clips it.
export const MoreMenu = ({ items }) => {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  // Position next to the button, flipping upward near the bottom of the screen.
  const place = () => {
    const r = btnRef.current.getBoundingClientRect();
    const height = items.length * 40 + 8;
    const top = r.bottom + 4 + height > window.innerHeight ? r.top - 4 - height : r.bottom + 4;
    setPos({ top, right: window.innerWidth - r.right });
  };

  const open = !!pos;
  useEffect(() => {
    if (!open) return undefined;
    const close = () => setPos(null);
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) close();
    };
    const onKey = (e) => e.key === 'Escape' && close();
    // Follow the button while the page or table scrolls, instead of closing.
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = () => (pos ? setPos(null) : place());

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-label="More actions"
        title="More actions"
        aria-haspopup="menu"
        aria-expanded={!!pos}
        className={cn('inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40', pos && 'bg-slate-100 text-slate-800')}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {pos &&
        createPortal(
          <div ref={menuRef} role="menu" style={{ position: 'fixed', top: pos.top, right: pos.right }} className="z-[60] w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                onClick={() => { setPos(null); it.onClick(); }}
                className={cn('w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left', it.danger ? 'text-rose-700 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50')}
              >
                <it.icon className={cn('w-4 h-4', it.danger ? 'text-rose-500' : 'text-slate-400')} />
                {it.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

const RowActions = ({ onView, onEdit, onAdjust, onHistory }) => (
  <div className="flex items-center justify-end gap-0.5">
    <button type="button" onClick={onView} className="px-1.5 py-1.5 rounded-md text-xs font-semibold text-teal-700 hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500/40">
      View
    </button>
    <button type="button" onClick={onEdit} className="px-1.5 py-1.5 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40">
      Edit
    </button>
    <MoreMenu
      items={[
        { label: 'Adjust stock', icon: SlidersHorizontal, onClick: onAdjust },
        { label: 'Stock history', icon: History, onClick: onHistory },
      ]}
    />
  </div>
);

const SummaryStrip = ({ medicines }) => {
  const counts = useMemo(() => {
    let low = 0;
    let critical = 0;
    let expiring = 0;
    medicines.forEach((m) => {
      const level = stockLevel(m).label;
      if (level === 'Low stock') low += 1;
      if (level === 'Critical' || level === 'Out of stock') critical += 1;
      const nearest = getNearestExpiry(m);
      const d = nearest ? daysUntil(nearest) : Infinity;
      if (d >= 0 && d <= 30) expiring += 1;
    });
    return { low, critical, expiring };
  }, [medicines]);

  const items = [
    { label: 'Total Medicines', value: medicines.length, hint: 'In the catalogue', tone: 'text-slate-900' },
    { label: 'Low Stock', value: counts.low, hint: 'At or below reorder level', tone: counts.low ? 'text-amber-700' : 'text-slate-900' },
    { label: 'Expiring Soon', value: counts.expiring, hint: 'Within 30 days', tone: counts.expiring ? 'text-amber-700' : 'text-slate-900' },
    { label: 'Critical Stock', value: counts.critical, hint: 'Out of stock or ≤ half reorder', tone: counts.critical ? 'text-rose-700' : 'text-slate-900' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl border border-slate-200 bg-slate-200 overflow-hidden mb-5">
      {items.map((it) => (
        <div key={it.label} className="bg-white px-4 py-3">
          <div className="text-xs font-medium text-slate-500">{it.label}</div>
          <div className={cn('text-xl font-bold tabular-nums mt-0.5', it.tone)}>{it.value}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{it.hint}</div>
        </div>
      ))}
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <div className="text-[11px] font-medium text-slate-500 mb-1">{label}</div>
    <div className="text-sm text-slate-900">{children}</div>
  </div>
);

const MedicineDrawer = ({ medicine, tab, setTab, onClose, onEdit, onAdjust }) => {
  if (!medicine) return null;
  const nearestExpiry = getNearestExpiry(medicine);

  return (
    <Drawer
      open={!!medicine}
      onClose={onClose}
      title={medicine.name}
      subtitle={`${medicine.genericName} · ${medicine.strength} ${medicine.form}`}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" icon={Pencil} onClick={onEdit}>Edit details</Button>
          <Button icon={SlidersHorizontal} onClick={onAdjust}>Adjust stock</Button>
        </>
      }
    >
      <div className="rounded-xl border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Overview</div>
          <InvBadge status={displayStatus(medicine)} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
          <Field label="Medicine">
            <div className="font-semibold">{medicine.name}</div>
            <div className="text-xs text-slate-500">{medicine.genericName}</div>
          </Field>
          <Field label="Category">{medicine.category}</Field>
          <Field label="Form">{medicine.form}</Field>
          <Field label="Available Stock"><StockCell m={medicine} /></Field>
          <Field label="Reorder Level">{medicine.reorderLevel} <span className="text-xs text-slate-500">{medicine.unit}</span></Field>
          <Field label="Nearest Expiry"><ExpiryCell m={medicine} /></Field>
          <Field label="Supplier">{medicine.supplier}</Field>
          <Field label="Location">{medicine.location}</Field>
          <Field label="Status"><InvBadge status={displayStatus(medicine)} /></Field>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-1 mb-6">
        <Field label="Manufacturer">{medicine.manufacturer}</Field>
        <Field label="Storage">{medicine.storage}</Field>
        <Field label="Total Batches">{medicine.batches.length}</Field>
        <Field label="Last Update">{medicine.movements[0] ? formatDate(medicine.movements[0].date) : '—'}</Field>
      </div>

      <div className="flex gap-1 border-b border-slate-200 mb-4">
        {['batches', 'history'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn('px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px', tab === t ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-400 hover:text-slate-600')}>
            {t === 'batches' ? 'Batches' : 'Stock Movement History'}
          </button>
        ))}
      </div>

      {tab === 'batches' ? (
        <Table>
          <THead>
            <Th>Batch</Th>
            <Th>Mfg Date</Th>
            <Th>Expiry</Th>
            <Th>Qty</Th>
            <Th>Purchase Price</Th>
            <Th>Status</Th>
          </THead>
          <tbody>
            {medicine.batches.map((b) => (
              <Tr key={b.batchNumber}>
                <Td className="font-medium text-slate-800">{b.batchNumber}</Td>
                <Td className="whitespace-nowrap">{formatDate(b.mfgDate)}</Td>
                <Td className="whitespace-nowrap">{formatDate(b.expiryDate)}</Td>
                <Td>{b.quantity}</Td>
                <Td>₹{b.purchasePrice}</Td>
                <Td><StatusBadge status={getBatchStatus(b)} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <div className="space-y-3">
          {medicine.movements.map((m, i) => (
            <div key={i} className="flex items-center justify-between border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-semibold text-slate-700">{m.type}</div>
                <div className="text-[11px] text-slate-400">{m.note}</div>
              </div>
              <div className="text-right">
                <div className={cn('text-sm font-bold', m.qty > 0 ? 'text-emerald-600' : 'text-rose-600')}>{m.qty > 0 ? '+' : ''}{m.qty}</div>
                <div className="text-[10px] text-slate-400">{formatDate(m.date)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
};

export const Inventory = () => {
  const location = useLocation();
  const medicines = usePharmacyStore((s) => s.medicines);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState(location.state?.status || 'All');
  const [supplier, setSupplier] = useState('All');
  const [loc, setLoc] = useState('All');
  const [drawerId, setDrawerId] = useState(location.state?.focusId || null);
  const [drawerTab, setDrawerTab] = useState('batches');
  const [adjustId, setAdjustId] = useState(null);
  const [editId, setEditId] = useState(null);

  const categories = useMemo(() => ['All', ...new Set(medicines.map((m) => m.category))], [medicines]);
  const suppliers = useMemo(() => ['All', ...new Set(medicines.map((m) => m.supplier))], [medicines]);
  const locations = useMemo(() => ['All', ...new Set(medicines.map((m) => m.location))], [medicines]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return medicines.filter((m) => {
      if (q && !`${m.name} ${m.genericName}`.toLowerCase().includes(q)) return false;
      if (category !== 'All' && m.category !== category) return false;
      // "Critical" is a subset of Low Stock, so the Low Stock filter still includes it.
      if (status === 'Critical' ? !(getMedicineStatus(m) === 'Low Stock' && isCritical(m)) : status !== 'All' && getMedicineStatus(m) !== status) return false;
      if (supplier !== 'All' && m.supplier !== supplier) return false;
      if (loc !== 'All' && m.location !== loc) return false;
      return true;
    });
  }, [medicines, search, category, status, supplier, loc]);

  const drawerMedicine = medicines.find((m) => m.id === drawerId) || null;
  const adjustMedicine = medicines.find((m) => m.id === adjustId) || null;
  const editMedicine = medicines.find((m) => m.id === editId) || null;

  const activeFilters = [
    category !== 'All' && { key: 'cat', label: `Category: ${category}`, clear: () => setCategory('All') },
    status !== 'All' && { key: 'status', label: `Status: ${status}`, clear: () => setStatus('All') },
    supplier !== 'All' && { key: 'sup', label: `Supplier: ${supplier}`, clear: () => setSupplier('All') },
    loc !== 'All' && { key: 'loc', label: `Location: ${loc}`, clear: () => setLoc('All') },
  ].filter(Boolean);

  const actionsFor = (m) => ({
    onView: () => { setDrawerId(m.id); setDrawerTab('batches'); },
    onEdit: () => setEditId(m.id),
    onAdjust: () => setAdjustId(m.id),
    onHistory: () => { setDrawerId(m.id); setDrawerTab('history'); },
  });

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Manage medicines, stock levels and expiry information" />

      <SummaryStrip medicines={medicines} />

      {/* Search on its own line, filters underneath — lighter than the table. */}
      <div className="space-y-2.5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search medicine..." className="w-full sm:w-96" />
          <div className="text-xs text-slate-500" aria-live="polite">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {medicines.length} medicines
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <Select value={category} onChange={setCategory} className="sm:w-44" label="Category" options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Categories' : c }))} />
          <Select value={status} onChange={setStatus} className="sm:w-40" label="Status" options={[{ value: 'All', label: 'All Statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          <Select value={supplier} onChange={setSupplier} className="sm:w-48" label="Supplier" options={suppliers.map((s) => ({ value: s, label: s === 'All' ? 'All Suppliers' : s }))} />
          <Select value={loc} onChange={setLoc} className="sm:w-40" label="Location" options={locations.map((l) => ({ value: l, label: l === 'All' ? 'All Locations' : l }))} />
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {activeFilters.map((f) => <FilterChip key={f.key} label={f.label} onClear={f.clear} />)}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState icon={Boxes} title="No medicines match your filters" subtitle="Try adjusting search or filter criteria." />
      ) : (
        <>
          {/* Desktop: table */}
          <Table className="hidden xl:block bg-white">
            <THead>
              <Th className="px-3">Medicine</Th>
              <Th className="px-3">Stock</Th>
              <Th className="px-3 whitespace-normal leading-tight w-[76px]">Reorder Level</Th>
              <Th className="px-3">Expiry</Th>
              <Th className="px-3">Supplier</Th>
              <Th className="px-3">Location</Th>
              <Th className="px-3">Status</Th>
              <Th className="px-3 text-right">Actions</Th>
            </THead>
            <tbody>
              {filtered.map((m) => {
                const a = actionsFor(m);
                return (
                  <Tr key={m.id}>
                    <Td className="align-top px-3 min-w-[140px]">
                      <button onClick={a.onView} className="text-left group">
                        <div className="font-semibold text-slate-900 group-hover:text-teal-700">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.genericName}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.category} · {m.form}</div>
                      </button>
                    </Td>
                    <Td className="align-top px-3"><StockCell m={m} /></Td>
                    <Td className="align-top px-3 tabular-nums">{m.reorderLevel}</Td>
                    <Td className="align-top px-3"><ExpiryCell m={m} /></Td>
                    <Td className="align-top px-3 max-w-[112px]"><div className="truncate" title={m.supplier}>{m.supplier}</div></Td>
                    <Td className="align-top px-3 max-w-[110px]">{m.location}</Td>
                    <Td className="align-top px-3"><InvBadge status={displayStatus(m)} /></Td>
                    <Td className="align-top px-3"><RowActions {...a} /></Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>

          {/* Tablet / mobile: one card per medicine */}
          <div className="xl:hidden grid gap-3 md:grid-cols-2">
            {filtered.map((m) => {
              const a = actionsFor(m);
              return (
                <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button onClick={a.onView} className="text-left min-w-0">
                      <div className="font-semibold text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.genericName} · {m.category} · {m.form}</div>
                    </button>
                    <InvBadge status={displayStatus(m)} />
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm">
                    <Field label="Stock"><StockCell m={m} /></Field>
                    <Field label="Expiry"><ExpiryCell m={m} /></Field>
                    <Field label="Reorder Level">{m.reorderLevel} <span className="text-xs text-slate-400">{m.unit}</span></Field>
                    <Field label="Location">{m.location}</Field>
                    <div className="col-span-2"><Field label="Supplier">{m.supplier}</Field></div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <RowActions {...a} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <MedicineDrawer
        medicine={drawerMedicine}
        tab={drawerTab}
        setTab={setDrawerTab}
        onClose={() => setDrawerId(null)}
        onEdit={() => { const id = drawerId; setDrawerId(null); setEditId(id); }}
        onAdjust={() => { const id = drawerId; setDrawerId(null); setAdjustId(id); }}
      />
      <AdjustStockModal open={!!adjustMedicine} onClose={() => setAdjustId(null)} medicine={adjustMedicine} />
      <EditMedicineModal open={!!editMedicine} onClose={() => setEditId(null)} medicine={editMedicine} />
    </div>
  );
};
