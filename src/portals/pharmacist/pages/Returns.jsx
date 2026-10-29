import React, { useMemo, useState } from 'react';
import { Plus, Undo2, CheckCircle2, XCircle, PackageCheck, Trash2 } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Drawer, Modal } from '../components/Overlay';
import { PageHeader, Button, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';

const TYPES = ['Patient Return', 'Damaged Medicine', 'Wrong Medicine', 'Expired Medicine', 'Recall'];
const REVIEW_ACTIONS = [
  { status: 'Reviewed', label: 'Mark Reviewed', icon: CheckCircle2, variant: 'secondary' },
  { status: 'Accepted', label: 'Accept', icon: CheckCircle2, variant: 'primary' },
  { status: 'Restocked', label: 'Accept & Restock', icon: PackageCheck, variant: 'primary' },
  { status: 'Rejected', label: 'Reject', icon: XCircle, variant: 'danger' },
  { status: 'Disposed', label: 'Dispose', icon: Trash2, variant: 'danger' },
];

const NewReturnModal = ({ open, onClose }) => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const createReturn = usePharmacyStore((s) => s.createReturn);
  const toast = useToast();

  const [type, setType] = useState(TYPES[0]);
  const [medicineId, setMedicineId] = useState(medicines[0]?.id || '');
  const [batchNumber, setBatchNumber] = useState(medicines[0]?.batches[0]?.batchNumber || '');
  const [source, setSource] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const medicine = medicines.find((m) => m.id === medicineId);

  React.useEffect(() => {
    if (open) {
      setType(TYPES[0]);
      setMedicineId(medicines[0]?.id || '');
      setBatchNumber(medicines[0]?.batches[0]?.batchNumber || '');
      setSource('');
      setQuantity(1);
      setReason('');
      setSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changeMedicine = (id) => {
    setMedicineId(id);
    setBatchNumber(medicines.find((m) => m.id === id)?.batches[0]?.batchNumber || '');
  };

  const valid = medicineId && batchNumber && source.trim() && quantity > 0 && reason.trim();

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const result = createReturn({ type, medicineName: medicine?.name, batchNumber, source: source.trim(), quantity: Number(quantity), reason: reason.trim() });
    toast(result.message);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Log a Return" footer={<>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button onClick={submit} loading={submitting} disabled={!valid}>Log Return</Button>
    </>}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Return Type</label>
          <Select value={type} onChange={setType} label="Return type" options={TYPES.map((t) => ({ value: t, label: t }))} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Medicine</label>
            <Select value={medicineId} onChange={changeMedicine} label="Medicine" options={medicines.map((m) => ({ value: m.id, label: m.name }))} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Batch</label>
            <Select value={batchNumber} onChange={setBatchNumber} label="Batch" options={(medicine?.batches || []).map((b) => ({ value: b.batchNumber, label: `${b.batchNumber} · ${b.quantity} on hand` }))} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Patient / Source</label>
            <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Patient name or supplier" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Quantity</label>
            <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Reason</label>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/40" />
        </div>
      </div>
    </Modal>
  );
};

export const Returns = () => {
  const returns = usePharmacyStore((s) => s.returns);
  const setReturnStatus = usePharmacyStore((s) => s.setReturnStatus);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [activeId, setActiveId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return returns.filter((r) => {
      if (q && !`${r.id} ${r.medicineName} ${r.source}`.toLowerCase().includes(q)) return false;
      if (type !== 'All' && r.type !== type) return false;
      if (status !== 'All' && r.status !== status) return false;
      return true;
    });
  }, [returns, search, type, status]);

  const active = returns.find((r) => r.id === activeId) || null;

  const handleStatus = (newStatus) => {
    setReturnStatus(active.id, newStatus);
    toast(`Return ${active.id} marked as ${newStatus}.`, newStatus === 'Rejected' ? 'error' : 'success');
    setActiveId(null);
  };

  return (
    <div>
      <PageHeader title="Returns" subtitle={`${filtered.length} of ${returns.length} returns`} actions={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Log Return</Button>} />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search return ID, medicine..." className="w-full sm:w-72" />
        <Select value={type} onChange={setType} className="w-48" label="Type" options={[{ value: 'All', label: 'All Types' }, ...TYPES.map((t) => ({ value: t, label: t }))]} />
        <Select value={status} onChange={setStatus} className="w-40" label="Status" options={['All', 'Pending', 'Reviewed', 'Accepted', 'Rejected', 'Restocked', 'Disposed'].map((s) => ({ value: s, label: s === 'All' ? 'All Statuses' : s }))} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Undo2} title="No returns found" subtitle="Try adjusting search or filter criteria, or log a new return." action={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Log Return</Button>} />
      ) : (
        <Table>
          <THead>
            <Th>Return ID</Th>
            <Th>Medicine</Th>
            <Th>Batch</Th>
            <Th>Patient / Source</Th>
            <Th>Quantity</Th>
            <Th>Reason</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <tbody>
            {filtered.map((r) => (
              <Tr key={r.id}>
                <Td className="font-semibold text-slate-900">{r.id}</Td>
                <Td>{r.medicineName}</Td>
                <Td>{r.batchNumber}</Td>
                <Td>{r.source}</Td>
                <Td>{r.quantity}</Td>
                <Td className="max-w-[200px] truncate">{r.reason}</Td>
                <Td>{formatDate(r.date)}</Td>
                <Td><StatusBadge status={r.status} /></Td>
                <Td className="text-right">
                  <Button size="sm" variant="secondary" onClick={() => setActiveId(r.id)}>Review</Button>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Drawer open={!!active} onClose={() => setActiveId(null)} title={active?.id} subtitle={active?.type}>
        {active && (
          <div className="space-y-5">
            <StatusBadge status={active.status} />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Medicine</div><div className="text-slate-800 font-medium">{active.medicineName}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Batch</div><div className="text-slate-800 font-medium">{active.batchNumber}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Source</div><div className="text-slate-800 font-medium">{active.source}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Quantity</div><div className="text-slate-800 font-medium">{active.quantity}</div></div>
              <div className="col-span-2"><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Reason</div><div className="text-slate-700">{active.reason}</div></div>
            </div>

            {active.status === 'Pending' || active.status === 'Reviewed' ? (
              <div>
                <div className="text-[11px] uppercase text-slate-400 font-semibold mb-2">Take Action</div>
                <div className="grid grid-cols-2 gap-2">
                  {REVIEW_ACTIONS.filter((a) => a.status !== active.status).map((a) => (
                    <Button key={a.status} variant={a.variant} icon={a.icon} onClick={() => handleStatus(a.status)}>{a.label}</Button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">This return has already been finalized as {active.status}.</p>
            )}
          </div>
        )}
      </Drawer>

      <NewReturnModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
};
