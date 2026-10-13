import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, SlidersHorizontal, History, Boxes, Pencil, Plus, Download, ClipboardPlus, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Modal, Drawer } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState, FilterChip, PackOnlyBadge, isPackOnly, ColdChainBadge, ScheduleBadge, isColdChain } from '../components/PharmacyUI';
import { getMedicineStatus, getTotalStock, getNearestExpiry, getBatchStatus, getLatestPurchasePrice, getOnOrder } from '../utils/pharmacyHelpers';
import { formatDate, daysUntil } from '../utils/date';
import { MEDICINE_CATEGORIES, SCHEDULES } from '../data/medicines';
import { cn } from '../../../utils/cn';
import { downloadCsv } from '../utils/csv';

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

// Stock is counted in the base unit ("Tablet"), packs are N of those units.
export const unitPlural = (unit) => {
  const base = String(unit || 'unit').replace(/\s*\(.*\)$/, '').trim().toLowerCase();
  if (base.endsWith('s')) return base;
  return /(x|ch|sh)$/.test(base) ? `${base}es` : `${base}s`;
};

const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Gel', 'Cream', 'Sachet', 'Drops'];
// Stock units that make sense for each form (first = default), so a Gel can't be counted in tablets.
const FORM_UNITS = {
  Tablet: ['Tablet', 'Strip (10)', 'Strip (15)', 'Strip (6)'],
  Capsule: ['Capsule', 'Strip (10)', 'Strip (15)', 'Strip (6)'],
  Syrup: ['Bottle (100ml)', 'Bottle (200ml)', 'Bottle (60ml)'],
  Injection: ['Vial', 'Ampoule', 'Prefilled Syringe'],
  Inhaler: ['Inhaler'],
  Gel: ['Tube (30g)', 'Tube (15g)', 'Tube (50g)'],
  Cream: ['Tube (30g)', 'Tube (15g)', 'Jar'],
  Sachet: ['Sachet', 'Box (10 sachets)'],
  Drops: ['Bottle (10ml)', 'Bottle (5ml)'],
};
// Typing "Diclofenac Gel" picks Form = Gel (and its stock unit, Tube).
const formFromName = (name) => FORMS.find((x) => new RegExp(`\\b${x}s?\\b`, 'i').test(name));
const norm = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');

const FormField = ({ id, label, hint, error, className, children }) => (
  <div className={className}>
    <label htmlFor={id} className="block text-xs font-semibold text-slate-600 mb-1.5">
      {label}{hint && <span className="font-normal text-slate-500"> {hint}</span>}
    </label>
    {children}
    {error && <p id={`${id}-error`} className="mt-1 text-xs font-medium text-rose-700">{error}</p>}
  </div>
);

const FormSection = ({ title, children }) => (
  <section className="pt-5 first:pt-0">
    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-3">{title}</h3>
    {children}
  </section>
);

// Individual units vs full pack only — shared by Add and Edit.
const DispensingTypeField = ({ name, rule, setRule, packSize, setPackSize, unit, error }) => (
  <div>
    <div role="radiogroup" aria-label="Dispensing type" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {[
        ['unit', 'Individual units', 'Any quantity can be dispensed'],
        ['pack', 'Full pack only', 'Sealed packs, never split'],
      ].map(([value, label, help]) => (
        <label key={value} className={cn('flex items-start gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors', rule === value ? 'border-teal-500 bg-teal-50/60 ring-1 ring-teal-500/30' : 'border-slate-300 hover:border-slate-400')}>
          <input type="radio" name={name} value={value} checked={rule === value} onChange={() => setRule(value)} className="mt-0.5 accent-teal-700 focus:ring-teal-500" />
          <span>
            <span className="block text-sm font-semibold text-slate-900">{label}</span>
            <span className="block text-xs text-slate-500">{help}</span>
          </span>
        </label>
      ))}
    </div>
    {rule === 'pack' && (
      <div className="mt-3">
        <label htmlFor={`${name}-pack`} className="block text-xs font-semibold text-slate-600 mb-1.5">Pack size</label>
        <div className="flex items-center gap-2">
          <input id={`${name}-pack`} type="number" min={2} step={1} value={packSize} onChange={(e) => setPackSize(e.target.value)} aria-invalid={!!error} className={cn(inputCls, 'w-28')} />
          <span className="text-sm text-slate-600">{unitPlural(unit)} / pack</span>
        </div>
        {error && <p className="mt-1 text-xs font-medium text-rose-700">{error}</p>}
      </div>
    )}
  </div>
);

// On-screen order of the Add form's validated fields (first invalid one gets focus).
const FIELD_ORDER = ['name', 'strength', 'category', 'packSize', 'openingStock', 'batchNumber', 'expiryDate', 'location', 'reorderLevel', 'supplier', 'purchasePrice', 'unitPrice'];

const EMPTY_MEDICINE = { name: '', strength: '', form: 'Tablet', category: '', schedule: 'None', storage: 'Room Temperature', rule: 'unit', packSize: '10', unit: 'Tablet', openingStock: '', batchNumber: '', expiryDate: '', supplier: '', location: '', reorderLevel: '', purchasePrice: '', unitPrice: '' };

const AddMedicineModal = ({ open, onClose, onAdded, onViewExisting, initialName = '' }) => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const suppliers = usePharmacyStore((s) => s.suppliers);
  const addMedicine = usePharmacyStore((s) => s.addMedicine);
  const toast = useToast();
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY_MEDICINE);
  const [submitted, setSubmitted] = useState(false);
  // Set once a save succeeds: extra clicks that land while the modal animates
  // closed would otherwise be rejected as duplicates and show a false error.
  const savedRef = useRef(false);

  React.useEffect(() => {
    if (open) {
      setF({ ...EMPTY_MEDICINE, name: initialName });
      setSubmitted(false);
      savedRef.current = false;
    }
  }, [open, initialName]);

  const set = (key) => (e) => setF((prev) => ({ ...prev, [key]: e.target ? e.target.value : e }));
  const setForm = (e) => {
    const form = e.target.value;
    setF((prev) => ({ ...prev, form, unit: FORM_UNITS[form][0] }));
  };
  const setName = (e) => {
    const name = e.target.value;
    const form = formFromName(name);
    setF((prev) => (form && form !== prev.form ? { ...prev, name, form, unit: FORM_UNITS[form][0] } : { ...prev, name }));
  };

  const categories = useMemo(() => {
    const existing = medicines.map((m) => m.category).filter(Boolean);
    return [...new Set([...MEDICINE_CATEGORIES, ...existing])].sort();
  }, [medicines]);
  const locations = useMemo(() => [...new Set(medicines.map((m) => m.location))].sort(), [medicines]);
  const supplierNames = useMemo(() => [...new Set([...suppliers.map((s) => s.name), ...medicines.map((m) => m.supplier)])].sort(), [suppliers, medicines]);

  // "Paracetamol" + "500mg" → "Paracetamol 500mg" (the catalogue's naming).
  // Spaces are ignored in the check so "10 mg" isn't appended to "Montelukast 10mg" again.
  const strength = f.strength.trim();
  const compact = (v) => norm(v).replace(/\s/g, '');
  const fullName = strength && !compact(f.name).includes(compact(strength)) ? `${f.name.trim()} ${strength}` : f.name.trim();
  // Same rule as the store: "Paracetamol 500 mg" is the existing "Paracetamol 500mg".
  const existing = fullName ? medicines.find((m) => compact(m.name) === compact(fullName)) : null;
  const isPack = f.rule === 'pack';
  const packSize = Number(f.packSize);
  const stock = Number(f.openingStock);
  const reorder = Number(f.reorderLevel);
  // Plain digits only: number inputs otherwise let "1e2", "5." and "-0" through.
  const isWhole = (raw) => /^\d+$/.test(String(raw).trim());
  const isPrice = (raw) => /^\d+(\.\d{1,2})?$/.test(String(raw).trim());
  // 0 opening stock = catalogue entry with no usable stock (the store supports this);
  // batch, expiry and purchase price only describe stock, so they're not needed then.
  const hasStock = isWhole(f.openingStock) && stock > 0;
  const noStock = isWhole(f.openingStock) && stock === 0;
  const expiryValid = /^\d{4}-\d{2}-\d{2}$/.test(f.expiryDate) && !Number.isNaN(new Date(f.expiryDate).getTime());

  const errors = {};
  if (!f.name.trim()) errors.name = 'Enter the medicine name.';
  else if (existing) errors.name = `${existing.name} is already in inventory.`;
  if (!strength) errors.strength = 'Enter the strength, e.g. 500mg.';
  if (!f.category.trim()) errors.category = 'Select a category.';
  if (isPack && (!isWhole(f.packSize) || packSize < 2)) errors.packSize = 'Pack size must be a whole number of 2 or more.';
  if (!isWhole(f.openingStock)) errors.openingStock = 'Enter a whole number (0 if you have no stock yet).';
  else if (isPack && !errors.packSize && stock % packSize !== 0) errors.openingStock = `Pack-only stock must be whole packs — a multiple of ${packSize}.`;
  if (!noStock) {
    if (!f.batchNumber.trim()) errors.batchNumber = 'Enter the batch number.';
    else if (medicines.some((m) => m.batches.some((b) => norm(b.batchNumber) === norm(f.batchNumber)))) errors.batchNumber = 'This batch number already exists.';
    if (!f.expiryDate) errors.expiryDate = 'Select the expiry date.';
    else if (!expiryValid) errors.expiryDate = 'Enter a valid date.';
    else if (daysUntil(f.expiryDate) <= 0) errors.expiryDate = 'Expiry must be a future date — expired stock cannot be added.';
  }
  if (!isPrice(f.purchasePrice)) errors.purchasePrice = 'Enter the buying price, e.g. 12.50.';
  if (!f.supplier) errors.supplier = 'Select a supplier.';
  if (!f.location.trim()) errors.location = 'Enter the storage location.';
  if (!isWhole(f.reorderLevel)) errors.reorderLevel = 'Enter a whole number of 0 or more.';
  if (!isPrice(f.unitPrice)) errors.unitPrice = 'Enter the selling price, e.g. 15.00.';
  const hasErrors = Object.keys(errors).length > 0;
  const err = (key) => (submitted ? errors[key] : undefined);
  const inv = (key) => ({ 'aria-invalid': !!err(key), 'aria-describedby': err(key) ? `add-${key}-error` : undefined });

  const submit = () => {
    if (savedRef.current) return;
    setSubmitted(true);
    if (hasErrors) {
      // Take keyboard users straight to the first problem, in on-screen order.
      const first = FIELD_ORDER.find((k) => errors[k]);
      document.getElementById(first === 'packSize' ? 'add-rule-pack' : `add-${first}`)?.focus();
      return;
    }
    const result = addMedicine({
      name: fullName,
      genericName: f.name.trim(),
      strength,
      form: f.form,
      category: f.category.trim(),
      schedule: f.schedule,
      storage: f.storage,
      unit: f.unit,
      dispensingRule: f.rule,
      packSize: isPack ? packSize : undefined,
      packUnit: isPack ? unitPlural(f.unit) : undefined,
      openingStock: stock,
      batchNumber: hasStock ? f.batchNumber.trim() : '',
      expiryDate: hasStock ? f.expiryDate : '',
      supplier: f.supplier,
      location: f.location.trim(),
      reorderLevel: reorder,
      purchasePrice: Number(f.purchasePrice),
      unitPrice: Number(f.unitPrice),
    });
    // Added from Inventory with no stock → offer to order it straight away.
    const orderIt = result.ok && !hasStock ? { label: 'Create PO', onClick: () => navigate('/portal/pharmacist/purchase-orders', { state: { createFor: result.id } }) } : undefined;
    toast(result.message, result.ok ? 'success' : 'error', orderIt);
    if (result.ok) {
      savedRef.current = true;
      onAdded(result.id);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Add New Medicine"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button icon={Plus} onClick={submit}>Add Medicine</Button>
      </>}
    >
      <div className="divide-y divide-slate-100 [&>section]:pb-5 [&>section:last-child]:pb-0">
        <FormSection title="Medicine details">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField id="add-name" label="Medicine name" error={err('name')}>
              <input id="add-name" value={f.name} onChange={setName} placeholder="e.g. Montelukast" className={inputCls} {...inv('name')} />
              {existing && submitted && (
                <button type="button" onClick={() => onViewExisting(existing.id)} className="mt-1 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline">
                  View the existing medicine →
                </button>
              )}
            </FormField>
            <FormField id="add-strength" label="Strength" error={err('strength')}>
              <input id="add-strength" value={f.strength} onChange={set('strength')} placeholder="e.g. 10mg" className={inputCls} {...inv('strength')} />
            </FormField>
            <FormField id="add-form" label="Form">
              <select id="add-form" value={f.form} onChange={setForm} className={inputCls}>
                {FORMS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </FormField>
            <FormField id="add-category" label="Category" error={err('category')}>
              <select id="add-category" value={f.category} onChange={set('category')} className={inputCls} {...inv('category')}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
          </div>
          {fullName && strength && <p className="mt-2 text-xs text-slate-500">Listed as <span className="font-semibold text-slate-700">{fullName}</span></p>}
        </FormSection>

        <FormSection title="Dispensing rules">
          <DispensingTypeField name="add-rule" rule={f.rule} setRule={set('rule')} packSize={f.packSize} setPackSize={set('packSize')} unit={f.unit} error={err('packSize')} />
        </FormSection>

        <FormSection title="Initial stock">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField id="add-openingStock" label="Opening stock" hint={`(${unitPlural(f.unit)})`} error={err('openingStock')}>
              <input id="add-openingStock" type="number" inputMode="numeric" min={0} step={isPack && packSize >= 2 ? packSize : 1} value={f.openingStock} onChange={set('openingStock')} placeholder="0 if none yet" className={inputCls} {...inv('openingStock')} />
              {isPack && hasStock && !errors.openingStock && !errors.packSize && (
                <p className="mt-1 text-xs text-slate-500 tabular-nums">{stock / packSize} {stock / packSize === 1 ? 'pack' : 'packs'} × {packSize} = {stock} {unitPlural(f.unit)}</p>
              )}
              {noStock && (
                <p className="mt-1 text-xs text-slate-500">Saved as a catalogue entry with no usable stock — receive stock later via Purchase Orders → Goods Received.</p>
              )}
            </FormField>
            <FormField id="add-unit" label="Stock unit" hint="(stock is counted in this unit)">
              {/* Only one sensible unit (e.g. Inhaler): show it as fixed text, not a one-item dropdown. */}
              {FORM_UNITS[f.form].length === 1 ? (
                <input id="add-unit" value={f.unit} readOnly className={cn(inputCls, 'bg-slate-50 text-slate-600')} />
              ) : (
                <select id="add-unit" value={f.unit} onChange={set('unit')} className={inputCls}>
                  {FORM_UNITS[f.form].map((x) => <option key={x}>{x}</option>)}
                </select>
              )}
            </FormField>
            <FormField id="add-batchNumber" label="Batch number" hint={noStock ? '(not needed for 0 stock)' : undefined} error={err('batchNumber')}>
              <input id="add-batchNumber" value={f.batchNumber} onChange={set('batchNumber')} disabled={noStock} placeholder="e.g. MTK-2601" className={cn(inputCls, 'disabled:bg-slate-50 disabled:text-slate-400')} {...inv('batchNumber')} />
            </FormField>
            <FormField id="add-expiryDate" label="Expiry date" hint={noStock ? '(not needed for 0 stock)' : undefined} error={err('expiryDate')}>
              <input id="add-expiryDate" type="date" max="9999-12-31" value={f.expiryDate} onChange={set('expiryDate')} disabled={noStock} className={cn(inputCls, 'disabled:bg-slate-50 disabled:text-slate-400')} {...inv('expiryDate')} />
            </FormField>
            <FormField id="add-location" label="Storage location" error={err('location')}>
              <input id="add-location" list="add-location-list" value={f.location} onChange={set('location')} placeholder="e.g. Rack D3" className={inputCls} {...inv('location')} />
              <datalist id="add-location-list">{locations.map((x) => <option key={x} value={x} />)}</datalist>
            </FormField>
            <FormField id="add-reorderLevel" label="Reorder level" hint={`(${unitPlural(f.unit)})`} error={err('reorderLevel')}>
              <input id="add-reorderLevel" type="number" inputMode="numeric" min={0} step={1} value={f.reorderLevel} onChange={set('reorderLevel')} className={inputCls} {...inv('reorderLevel')} />
            </FormField>
            <FormField id="add-supplier" label="Supplier" error={err('supplier')}>
              <select id="add-supplier" value={f.supplier} onChange={set('supplier')} className={inputCls} {...inv('supplier')}>
                <option value="">Select supplier</option>
                {supplierNames.map((x) => <option key={x}>{x}</option>)}
              </select>
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField id="add-purchasePrice" label="Buying ₹" hint={`/ ${f.unit.toLowerCase()}`} error={err('purchasePrice')}>
                <input id="add-purchasePrice" type="number" inputMode="decimal" min={0} step="0.01" value={f.purchasePrice} onChange={set('purchasePrice')} className={inputCls} {...inv('purchasePrice')} />
              </FormField>
              <FormField id="add-unitPrice" label="Selling ₹" hint={`/ ${f.unit.toLowerCase()}`} error={err('unitPrice')}>
                <input id="add-unitPrice" type="number" inputMode="decimal" min={0} step="0.01" value={f.unitPrice} onChange={set('unitPrice')} className={inputCls} {...inv('unitPrice')} />
              </FormField>
            </div>
          </div>
        </FormSection>
      </div>
    </Modal>
  );
};

const EditMedicineModal = ({ open, onClose, medicine }) => {
  const updateMedicineDetails = usePharmacyStore((s) => s.updateMedicineDetails);
  const suppliers = usePharmacyStore((s) => s.suppliers);
  const toast = useToast();
  const [f, setF] = useState({});
  const set = (key) => (e) => setF((prev) => ({ ...prev, [key]: e.target ? e.target.value : e }));

  // Reset only when a different medicine is opened — not on every store update,
  // which would wipe what the pharmacist is typing.
  React.useEffect(() => {
    if (open && medicine) {
      setF({
        reorderLevel: String(medicine.reorderLevel ?? 0),
        location: medicine.location || '',
        rule: isPackOnly(medicine) ? 'pack' : 'unit',
        packSize: String(medicine.packSize || 10),
        unitPrice: String(medicine.unitPrice ?? ''),
        purchasePrice: String(getLatestPurchasePrice(medicine) || ''),
        supplier: medicine.supplier || '',
      });
    }
  }, [open, medicine?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!medicine || f.rule === undefined) return null;
  const supplierNames = [...new Set([...suppliers.map((x) => x.name), medicine.supplier].filter(Boolean))].sort();
  const size = Number(f.packSize);
  const error = !/^\d+$/.test(f.reorderLevel.trim()) ? 'Reorder level must be a whole number of 0 or more.'
    : !f.location.trim() ? 'Storage location is required.'
    : f.rule === 'pack' && (!/^\d+$/.test(f.packSize.trim()) || size < 2) ? 'Pack size must be a whole number of 2 or more.'
    : !/^\d+(\.\d{1,2})?$/.test(f.unitPrice.trim()) ? 'Enter a valid selling price, e.g. 15.00.'
    : !/^\d+(\.\d{1,2})?$/.test(f.purchasePrice.trim()) ? 'Enter a valid buying price, e.g. 12.50.'
    : '';
  const dispensingPatch = f.rule === 'pack'
    ? { dispensingRule: 'pack', packSize: size, packUnit: unitPlural(medicine.unit) }
    : { dispensingRule: undefined, packSize: undefined, packUnit: undefined };
  const save = () => {
    updateMedicineDetails(medicine.id, {
      reorderLevel: Number(f.reorderLevel), location: f.location.trim(),
      unitPrice: Number(f.unitPrice), purchasePrice: Number(f.purchasePrice), supplier: f.supplier, ...dispensingPatch,
    });
    toast('Medicine details updated.');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit — ${medicine.name}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button disabled={!!error} onClick={save}>Save Changes</Button>
      </>}
    >
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField id="edit-purchasePrice" label="Buying ₹" hint={`/ ${String(medicine.unit).toLowerCase()}`}>
              <input id="edit-purchasePrice" type="number" inputMode="decimal" min={0} step="0.01" value={f.purchasePrice} onChange={set('purchasePrice')} className={inputCls} />
            </FormField>
            <FormField id="edit-unitPrice" label="Selling ₹" hint={`/ ${String(medicine.unit).toLowerCase()}`}>
              <input id="edit-unitPrice" type="number" inputMode="decimal" min={0} step="0.01" value={f.unitPrice} onChange={set('unitPrice')} className={inputCls} />
            </FormField>
          </div>
          <FormField id="edit-supplier" label="Supplier">
            <select id="edit-supplier" value={f.supplier} onChange={set('supplier')} className={inputCls}>
              <option value="">Not set</option>
              {supplierNames.map((x) => <option key={x}>{x}</option>)}
            </select>
          </FormField>
          <FormField id="edit-reorder" label="Reorder level" hint={`(${unitPlural(medicine.unit)})`}>
            <input id="edit-reorder" type="number" inputMode="numeric" min={0} step={1} value={f.reorderLevel} onChange={set('reorderLevel')} className={inputCls} />
          </FormField>
          <FormField id="edit-location" label="Storage location">
            <input id="edit-location" value={f.location} onChange={set('location')} className={inputCls} />
          </FormField>
        </div>
        <div>
          <div className="block text-xs font-semibold text-slate-600 mb-1.5">Dispensing type</div>
          <DispensingTypeField name="edit-rule" rule={f.rule} setRule={set('rule')} packSize={f.packSize} setPackSize={set('packSize')} unit={medicine.unit} />
        </div>
        {error && <p className="text-xs font-medium text-rose-700" role="alert">{error}</p>}
      </div>
    </Modal>
  );
};

// ---------------------------------------------------------------------------
// Presentation helpers — derived from the same data/helpers as before, only
// turned into plain-language labels. Text always accompanies colour.
// ---------------------------------------------------------------------------

export const TONE = {
  emerald: { text: 'text-emerald-700', dot: 'bg-emerald-500', bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15' },
  amber: { text: 'text-amber-700', dot: 'bg-amber-500', bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 ring-amber-600/20' },
  rose: { text: 'text-rose-700', dot: 'bg-rose-500', bar: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-600/15' },
  slate: { text: 'text-slate-500', dot: 'bg-slate-400', bar: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600 ring-slate-500/15' },
};

const STATUS_TONE = { 'In Stock': 'emerald', 'Low Stock': 'amber', Critical: 'rose', 'Out of Stock': 'rose', 'Expiring Soon': 'amber', Expired: 'rose' };

// Critical = at or below half the reorder level (but not zero).
// Coloured left edge on each row/card so problems stand out while scanning the list.
const TONE_OF = { ...STATUS_TONE, 'In Stock': null };
const ACCENT = { rose: 'shadow-[inset_3px_0_0_#e11d48]', amber: 'shadow-[inset_3px_0_0_#f59e0b]' };

const isCritical = (m) => {
  const stock = getTotalStock(m);
  return stock > 0 && stock <= m.reorderLevel / 2;
};

// Row status: the existing status, with Low Stock split into Low / Critical.
const displayStatus = (m) => {
  const s = getMedicineStatus(m);
  return s === 'Low Stock' && isCritical(m) ? 'Critical' : s;
};

// Stock level for any quantity — Dispensing uses it to preview the level after a dispense.
export const stockLevelFor = (stock, reorderLevel) => {
  if (stock <= 0) return { label: 'Out of stock', tone: 'rose' };
  if (stock <= reorderLevel / 2) return { label: 'Critical', tone: 'rose' };
  if (stock <= reorderLevel) return { label: 'Low stock', tone: 'amber' };
  return { label: 'Healthy stock', tone: 'emerald' };
};

const stockLevel = (m) => stockLevelFor(getTotalStock(m), m.reorderLevel);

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

const MedicineDrawer = ({ medicine, tab, setTab, onClose, onEdit, onAdjust, onOrder }) => {
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  if (!medicine) return null;
  const ordered = getOnOrder(medicine, purchaseOrders);

  return (
    <Drawer
      open={!!medicine}
      onClose={onClose}
      title={medicine.name}
      subtitle={`${medicine.genericName} · ${medicine.strength} ${medicine.form}`}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" icon={ClipboardPlus} onClick={onOrder}>Create PO</Button>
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
            <div className="flex flex-wrap gap-1 mt-1.5">
              <PackOnlyBadge medicine={medicine} />
              <ScheduleBadge medicine={medicine} />
              <ColdChainBadge medicine={medicine} />
            </div>
          </Field>
          <Field label="Category">{medicine.category}</Field>
          <Field label="Form">{medicine.form}</Field>
          {isPackOnly(medicine) && (
            <>
              <Field label="Dispensing unit">Full pack</Field>
              <Field label="Pack size">{medicine.packSize} {medicine.packUnit}</Field>
            </>
          )}
          <Field label="Available Stock"><StockCell m={medicine} /></Field>
          <Field label="Reorder Level">{medicine.reorderLevel} <span className="text-xs text-slate-500">{medicine.unit}</span></Field>
          <Field label="On Order">
            {ordered.qty > 0
              ? <>{ordered.qty} <span className="text-xs text-slate-500">{medicine.unit}</span><div className="text-xs text-slate-500">{ordered.ids.join(', ')}</div></>
              : <span className="text-slate-400">None</span>}
          </Field>
          <Field label="Nearest Expiry"><ExpiryCell m={medicine} /></Field>
          <Field label="Supplier">{medicine.supplier || '—'}</Field>
          <Field label="Location">{medicine.location}</Field>
          <Field label="Buying price">{getLatestPurchasePrice(medicine) ? <>₹{getLatestPurchasePrice(medicine)} <span className="text-xs text-slate-500">/ {medicine.unit}</span></> : <span className="text-slate-400">Not set</span>}</Field>
          <Field label="Selling price">₹{medicine.unitPrice} <span className="text-xs text-slate-500">/ {medicine.unit}</span></Field>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-1 mb-6">
        <Field label="Schedule">{SCHEDULES.find((x) => x.value === (medicine.schedule || 'None'))?.label.split(' —')[0]}</Field>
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
        <Table minWidth="min-w-0">
          <THead>
            <Th>Batch</Th>
            <Th>Expiry</Th>
            <Th>Qty</Th>
            <Th>Purchase Price</Th>
            <Th>Status</Th>
          </THead>
          <tbody>
            {medicine.batches.map((b) => (
              <Tr key={b.batchNumber}>
                <Td className="font-medium text-slate-800">{b.batchNumber}</Td>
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
  const navigate = useNavigate();
  const location = useLocation();
  const medicines = usePharmacyStore((s) => s.medicines);

  const [search, setSearch] = useState(location.state?.search || '');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState(location.state?.status || 'All');
  const [supplier, setSupplier] = useState('All');
  const [loc, setLoc] = useState('All');
  const [storageFilter, setStorageFilter] = useState('All');
  const [scheduleFilter, setScheduleFilter] = useState('All');
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [drawerId, setDrawerId] = useState(location.state?.focusId || null);
  const [drawerTab, setDrawerTab] = useState('batches');
  const [adjustId, setAdjustId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const categories = useMemo(() => ['All', ...new Set(medicines.map((m) => m.category))], [medicines]);
  const suppliers = useMemo(() => ['All', ...new Set(medicines.map((m) => m.supplier))], [medicines]);
  const locations = useMemo(() => ['All', ...new Set(medicines.map((m) => m.location))], [medicines]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return medicines.filter((m) => {
      // Batch numbers are searchable too, so a barcode scanner can type one straight in.
      if (q && !`${m.name} ${m.genericName} ${m.batches.map((b) => b.batchNumber).join(' ')}`.toLowerCase().includes(q)) return false;
      if (category !== 'All' && m.category !== category) return false;
      // "Critical" is a subset of Low Stock, so the Low Stock filter still includes it.
      if (status === 'Critical' ? !(getMedicineStatus(m) === 'Low Stock' && isCritical(m)) : status !== 'All' && getMedicineStatus(m) !== status) return false;
      if (supplier !== 'All' && m.supplier !== supplier) return false;
      if (loc !== 'All' && m.location !== loc) return false;
      if (storageFilter === 'Cold chain' && !isColdChain(m)) return false;
      if (scheduleFilter !== 'All' && (m.schedule || 'None') !== scheduleFilter) return false;
      return true;
    });
  }, [medicines, search, category, status, supplier, loc, storageFilter, scheduleFilter]);

  // Sorting: status by urgency, expiry by nearest date (no expiry = last).
  const URGENCY = { Expired: 0, 'Out of Stock': 1, Critical: 2, 'Low Stock': 3, 'Expiring Soon': 4, 'In Stock': 5 };
  const sorted = useMemo(() => {
    const val = {
      name: (m) => m.name.toLowerCase(),
      stock: (m) => getTotalStock(m),
      expiry: (m) => getNearestExpiry(m) || '9999-12-31',
      status: (m) => URGENCY[displayStatus(m)] ?? 9,
    }[sort.key];
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => (val(a) < val(b) ? -dir : val(a) > val(b) ? dir : 0));
  }, [filtered, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const PAGE_SIZE = 25;
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  useEffect(() => setPage(1), [search, category, status, supplier, loc, storageFilter, scheduleFilter]);

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  // Plain render function (not a component), so header buttons keep focus across re-renders.
  const sortTh = (k, children, className) => {
    const active = sort.key === k;
    const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
    return (
      <Th key={k} className={className}>
        <button type="button" onClick={() => toggleSort(k)} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('inline-flex items-center gap-1 hover:text-slate-800', active && 'text-slate-800')}>
          {children}<Icon className={cn('w-3 h-3', !active && 'opacity-40')} aria-hidden="true" />
        </button>
      </Th>
    );
  };

  const exportCsv = () => downloadCsv(`inventory-${new Date().toISOString().slice(0, 10)}.csv`, sorted.map((m) => ({
    ID: m.id, Medicine: m.name, Generic: m.genericName, Category: m.category, Form: m.form, Schedule: m.schedule || 'None',
    Stock: getTotalStock(m), Unit: m.unit, 'Reorder level': m.reorderLevel, 'Nearest expiry': getNearestExpiry(m) || '',
    Status: displayStatus(m), Supplier: m.supplier, Location: m.location, Storage: m.storage, 'Selling price': m.unitPrice,
  })));

  const drawerMedicine = medicines.find((m) => m.id === drawerId) || null;
  const adjustMedicine = medicines.find((m) => m.id === adjustId) || null;
  const editMedicine = medicines.find((m) => m.id === editId) || null;

  const activeFilters = [
    category !== 'All' && { key: 'cat', label: `Category: ${category}`, clear: () => setCategory('All') },
    status !== 'All' && { key: 'status', label: `Status: ${status}`, clear: () => setStatus('All') },
    supplier !== 'All' && { key: 'sup', label: `Supplier: ${supplier}`, clear: () => setSupplier('All') },
    loc !== 'All' && { key: 'loc', label: `Location: ${loc}`, clear: () => setLoc('All') },
    storageFilter !== 'All' && { key: 'storage', label: 'Cold chain only', clear: () => setStorageFilter('All') },
    scheduleFilter !== 'All' && { key: 'schedule', label: `Schedule ${scheduleFilter === 'None' ? 'not set' : scheduleFilter}`, clear: () => setScheduleFilter('All') },
  ].filter(Boolean);

  const actionsFor = (m) => ({
    onView: () => { setDrawerId(m.id); setDrawerTab('batches'); },
    onEdit: () => setEditId(m.id),
    onAdjust: () => setAdjustId(m.id),
    onHistory: () => { setDrawerId(m.id); setDrawerTab('history'); },
  });

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Manage medicines, stock levels and expiry information"
        actions={<>
          <Button variant="secondary" icon={Download} onClick={exportCsv} disabled={sorted.length === 0}>Export CSV</Button>
          <Button icon={Plus} onClick={() => setAddOpen(true)}>Add Medicine</Button>
        </>}
      />

      <SummaryStrip medicines={medicines} />

      {/* Search on its own line, filters underneath — lighter than the table. */}
      <div className="space-y-2.5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search medicine or scan batch no..." className="w-full sm:w-96" />
          <div className="text-xs text-slate-500" aria-live="polite">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {medicines.length} medicines
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <Select value={category} onChange={setCategory} className="sm:w-44" label="Category" options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Categories' : c }))} />
          <Select value={status} onChange={setStatus} className="sm:w-40" label="Status" options={[{ value: 'All', label: 'All Statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          <Select value={supplier} onChange={setSupplier} className="sm:w-48" label="Supplier" options={suppliers.map((s) => ({ value: s, label: s === 'All' ? 'All Suppliers' : s }))} />
          <Select value={loc} onChange={setLoc} className="sm:w-40" label="Location" options={locations.map((l) => ({ value: l, label: l === 'All' ? 'All Locations' : l }))} />
          <Select value={storageFilter} onChange={setStorageFilter} className="sm:w-40" label="Storage" options={[{ value: 'All', label: 'All Storage' }, { value: 'Cold chain', label: 'Cold chain only' }]} />
          <Select value={scheduleFilter} onChange={setScheduleFilter} className="sm:w-40" label="Schedule" options={[{ value: 'All', label: 'All Schedules' }, { value: 'H', label: 'Schedule H' }, { value: 'H1', label: 'Schedule H1' }, { value: 'X', label: 'Schedule X' }, { value: 'None', label: 'Schedule not set' }]} />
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
              {sortTh('name', 'Medicine', 'px-3')}
              {sortTh('stock', 'Stock', 'px-3')}
              <Th className="px-3 whitespace-normal leading-tight w-[76px]">Reorder Level</Th>
              {sortTh('expiry', 'Expiry', 'px-3')}
              <Th className="px-3">Supplier</Th>
              <Th className="px-3">Location</Th>
              {sortTh('status', 'Status', 'px-3')}
              <Th className="px-3 text-right">Actions</Th>
            </THead>
            <tbody>
              {pageItems.map((m) => {
                const a = actionsFor(m);
                return (
                  <Tr key={m.id}>
                    <Td className={cn('align-top px-3 min-w-[140px]', ACCENT[TONE_OF[displayStatus(m)]])}>
                      <button onClick={a.onView} className="text-left group">
                        <div className="font-semibold text-slate-900 group-hover:text-teal-700">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.genericName}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.category} · {m.form}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <PackOnlyBadge medicine={m} />
                          <ScheduleBadge medicine={m} />
                          <ColdChainBadge medicine={m} />
                        </div>
                      </button>
                    </Td>
                    <Td className="align-top px-3"><StockCell m={m} /></Td>
                    <Td className="align-top px-3 tabular-nums">{m.reorderLevel}</Td>
                    <Td className="align-top px-3"><ExpiryCell m={m} /></Td>
                    <Td className="align-top px-3 max-w-[112px]"><div className="truncate" title={m.supplier}>{m.supplier || '—'}</div></Td>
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
            {pageItems.map((m) => {
              const a = actionsFor(m);
              return (
                <div key={m.id} className={cn('rounded-xl border border-slate-200 bg-white p-4', ACCENT[TONE_OF[displayStatus(m)]])}>
                  <div className="flex items-start justify-between gap-3">
                    <button onClick={a.onView} className="text-left min-w-0">
                      <div className="font-semibold text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.genericName} · {m.category} · {m.form}</div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        <PackOnlyBadge medicine={m} />
                        <ScheduleBadge medicine={m} />
                        <ColdChainBadge medicine={m} />
                      </div>
                    </button>
                    <InvBadge status={displayStatus(m)} />
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm">
                    <Field label="Stock"><StockCell m={m} /></Field>
                    <Field label="Expiry"><ExpiryCell m={m} /></Field>
                    <Field label="Reorder Level">{m.reorderLevel} <span className="text-xs text-slate-400">{m.unit}</span></Field>
                    <Field label="Location">{m.location}</Field>
                    <div className="col-span-2"><Field label="Supplier">{m.supplier || '—'}</Field></div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <RowActions {...a} />
                  </div>
                </div>
              );
            })}
          </div>

          {pageCount > 1 && (
            <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
              <span>Page {currentPage} of {pageCount}</span>
              <div className="flex gap-1">
                <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Prev</Button>
                <Button variant="secondary" size="sm" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next <ChevronRight className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          )}
        </>
      )}

      <MedicineDrawer
        medicine={drawerMedicine}
        tab={drawerTab}
        setTab={setDrawerTab}
        onClose={() => setDrawerId(null)}
        onEdit={() => { const id = drawerId; setDrawerId(null); setEditId(id); }}
        onAdjust={() => { const id = drawerId; setDrawerId(null); setAdjustId(id); }}
        onOrder={() => navigate('/portal/pharmacist/purchase-orders', { state: { createFor: drawerId } })}
      />
      <AdjustStockModal open={!!adjustMedicine} onClose={() => setAdjustId(null)} medicine={adjustMedicine} />
      <EditMedicineModal open={!!editMedicine} onClose={() => setEditId(null)} medicine={editMedicine} />
      <AddMedicineModal
        open={addOpen}
        initialName={location.state?.search || ''}
        onClose={() => setAddOpen(false)}
        onAdded={(id) => { setAddOpen(false); setSearch(''); setDrawerId(id); setDrawerTab('batches'); }}
        onViewExisting={(id) => { setAddOpen(false); setDrawerId(id); setDrawerTab('batches'); }}
      />
    </div>
  );
};
