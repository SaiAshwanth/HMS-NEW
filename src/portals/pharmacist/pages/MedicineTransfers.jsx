import React, { useMemo, useRef, useState } from 'react';
import { Plus, Repeat, MoreVertical, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { useClickOutside } from '../hooks/useClickOutside';
import { Modal } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, Select, Table, THead, Th, Tr, Td, EmptyState, IconButton, SearchInput } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';

const NEXT_STATUS = { Requested: 'Approved', Approved: 'Dispatched', Dispatched: 'Received' };
const NEXT_LABEL = { Approved: 'Approve Transfer', Dispatched: 'Dispatch', Received: 'Confirm Received' };
const NEXT_ICON = { Approved: CheckCircle2, Dispatched: Truck, Received: CheckCircle2 };

// Destinations mirror the hospital departments already used on prescriptions
// (see data/prescriptions.js) so this stays grounded in the rest of the mock
// dataset instead of inventing an unrelated department list.
const DEPARTMENTS = ['General Medicine', 'Orthopedics', 'Emergency', 'Cardiology', 'ENT', 'Gastroenterology', 'Pulmonology'];

const NewTransferModal = ({ open, onClose }) => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const createTransfer = usePharmacyStore((s) => s.createTransfer);
  const toast = useToast();

  const [medicineId, setMedicineId] = useState(medicines[0]?.id || '');
  const [quantity, setQuantity] = useState(10);
  const [toDepartment, setToDepartment] = useState(DEPARTMENTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (open) {
      setMedicineId(medicines[0]?.id || '');
      setQuantity(10);
      setToDepartment(DEPARTMENTS[0]);
      setNotes('');
      setSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const medicine = medicines.find((m) => m.id === medicineId);
  const valid = medicineId && quantity > 0 && toDepartment;

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const result = createTransfer({ medicineId, medicineName: medicine?.name, quantity: Number(quantity), toDepartment, notes });
    toast(result.message);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New Transfer Request" footer={<>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button onClick={submit} loading={submitting} disabled={!valid}>Request Transfer</Button>
    </>}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Medicine</label>
          <Select value={medicineId} onChange={setMedicineId} label="Medicine" options={medicines.map((m) => ({ value: m.id, label: m.name }))} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Quantity</label>
            <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Transfer To</label>
            <Select value={toDepartment} onChange={setToDepartment} label="Destination" options={DEPARTMENTS.map((d) => ({ value: d, label: d }))} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
        </div>
      </div>
    </Modal>
  );
};

const TransferMenu = ({ transfer, onAdvance, onReject }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false), open);
  const next = NEXT_STATUS[transfer.status];
  // Once Dispatched, stock has already left the source pharmacy — rejecting
  // at that point would silently strand the deducted quantity with no
  // record of where it went, so rejection is only allowed pre-dispatch.
  const canReject = ['Requested', 'Approved'].includes(transfer.status);
  const NextIcon = NEXT_ICON[next] || CheckCircle2;

  return (
    <div ref={ref} className="relative">
      <IconButton icon={MoreVertical} label="More actions" onClick={() => setOpen((v) => !v)} />
      {open && (
        <div className="pp-menu-in absolute right-0 z-20 mt-1 w-52 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5">
          {next && (
            <button onClick={() => { onAdvance(next); setOpen(false); }} className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-50">
              <NextIcon className="w-3.5 h-3.5" /> {NEXT_LABEL[next]}
            </button>
          )}
          <button disabled={!canReject} onClick={() => { onReject(); setOpen(false); }} className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed">
            <XCircle className="w-3.5 h-3.5" /> Reject
          </button>
        </div>
      )}
    </div>
  );
};

export const MedicineTransfers = () => {
  const transfers = usePharmacyStore((s) => s.transfers);
  const setTransferStatus = usePharmacyStore((s) => s.setTransferStatus);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transfers.filter((t) => {
      if (q && !`${t.id} ${t.medicineName} ${t.toDepartment}`.toLowerCase().includes(q)) return false;
      if (status !== 'All' && t.status !== status) return false;
      return true;
    });
  }, [transfers, search, status]);

  const handleAdvance = (t, next) => {
    const result = setTransferStatus(t.id, next);
    toast(result.message, result.ok ? 'success' : 'error');
  };
  const handleReject = (t) => {
    setTransferStatus(t.id, 'Rejected');
    toast(`Transfer ${t.id} rejected.`, 'error');
  };

  return (
    <div>
      <PageHeader title="Medicine Transfers" subtitle={`${filtered.length} of ${transfers.length} transfers`} actions={<Button icon={Plus} onClick={() => setCreateOpen(true)}>New Transfer</Button>} />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search transfer, medicine, department..." className="w-full sm:w-80" />
        <Select value={status} onChange={setStatus} className="w-44" label="Status" options={['All', 'Requested', 'Approved', 'Dispatched', 'Received', 'Rejected'].map((s) => ({ value: s, label: s === 'All' ? 'All Statuses' : s }))} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Repeat} title="No transfers found" subtitle="Request a transfer to move stock between the pharmacy and a department." action={<Button icon={Plus} onClick={() => setCreateOpen(true)}>New Transfer</Button>} />
      ) : (
        <Table>
          <THead>
            <Th>Transfer ID</Th>
            <Th>Medicine</Th>
            <Th>Quantity</Th>
            <Th>To Department</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <tbody>
            {filtered.map((t) => (
              <Tr key={t.id}>
                <Td className="font-semibold text-slate-900">{t.id}</Td>
                <Td>{t.medicineName}</Td>
                <Td>{t.quantity}</Td>
                <Td>{t.toDepartment}</Td>
                <Td>{formatDate(t.date)}</Td>
                <Td><StatusBadge status={t.status} /></Td>
                <Td className="text-right"><TransferMenu transfer={t} onAdvance={(next) => handleAdvance(t, next)} onReject={() => handleReject(t)} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <NewTransferModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
};
