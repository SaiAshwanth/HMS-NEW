import React, { useMemo, useState } from 'react';
import { PackageCheck, Truck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Drawer } from '../components/Overlay';
import { PageHeader, Card, Button, StatusBadge, Table, THead, Th, Tr, Td, EmptyState } from '../components/PharmacyUI';
import { formatDate, daysFromNow } from '../utils/date';
import { formatCurrency } from '../utils/pharmacyHelpers';

const ReceiveDrawer = ({ po, medicines, onClose }) => {
  const receiveGoods = usePharmacyStore((s) => s.receiveGoods);
  const toast = useToast();
  const [lines, setLines] = useState({});
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (!po) return;
    const initial = {};
    po.items.forEach((item) => {
      const remaining = item.quantity - (item.receivedQty || 0);
      if (remaining <= 0) return;
      const medicine = medicines.find((m) => m.name === item.medicineName);
      initial[item.medicineName] = { quantity: remaining, batchNumber: '', expiryDate: daysFromNow(365), purchasePrice: medicine?.batches[0]?.purchasePrice || 0 };
    });
    setLines(initial);
    setSubmitting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [po]);

  if (!po) return null;

  const pendingItems = po.items.filter((item) => item.quantity - (item.receivedQty || 0) > 0);
  const updateLine = (medicineName, patch) => setLines((prev) => ({ ...prev, [medicineName]: { ...prev[medicineName], ...patch } }));
  const valid = pendingItems.every((item) => {
    const l = lines[item.medicineName];
    return l && l.quantity > 0 && l.batchNumber.trim() && l.expiryDate;
  });

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const receiveLines = pendingItems.map((item) => {
      const medicine = medicines.find((m) => m.name === item.medicineName);
      const l = lines[item.medicineName];
      return { medicineId: medicine?.id, medicineName: item.medicineName, quantity: Number(l.quantity), batchNumber: l.batchNumber, expiryDate: l.expiryDate, purchasePrice: Number(l.purchasePrice) };
    });
    const result = receiveGoods({ poId: po.id, lines: receiveLines });
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) onClose();
    else setSubmitting(false);
  };

  return (
    <Drawer
      open={!!po}
      onClose={onClose}
      title={`Receive Goods — ${po.id}`}
      subtitle={`Supplier: ${po.supplierName}`}
      width="max-w-2xl"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button icon={PackageCheck} onClick={submit} loading={submitting} disabled={!valid || pendingItems.length === 0}>Confirm Receipt</Button>
      </>}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
          <Truck className="w-3.5 h-3.5 shrink-0" /> Verify quantity, batch number and expiry date for each medicine before confirming.
        </div>
        {pendingItems.map((item) => {
          const l = lines[item.medicineName] || {};
          const remaining = item.quantity - (item.receivedQty || 0);
          return (
            <div key={item.medicineName} className="border border-slate-200 rounded-xl p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-semibold text-sm text-slate-900">{item.medicineName}</span>
                <span className="text-xs text-slate-400">Ordered {item.quantity} · Remaining {remaining}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Qty Received</label>
                  <input type="number" min={0} max={remaining} value={l.quantity ?? remaining} onChange={(e) => updateLine(item.medicineName, { quantity: Math.min(remaining, Number(e.target.value)) })} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Batch Number</label>
                  <input value={l.batchNumber || ''} onChange={(e) => updateLine(item.medicineName, { batchNumber: e.target.value })} placeholder="e.g. BATCH-2501" className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Expiry Date</label>
                  <input type="date" value={l.expiryDate || ''} onChange={(e) => updateLine(item.medicineName, { expiryDate: e.target.value })} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Drawer>
  );
};

export const GoodsReceived = () => {
  const navigate = useNavigate();
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const medicines = usePharmacyStore((s) => s.medicines);
  const activity = usePharmacyStore((s) => s.activity);
  const [receivingId, setReceivingId] = useState(null);

  const eligible = useMemo(() => purchaseOrders.filter((po) => ['Ordered', 'Partially Received'].includes(po.status)), [purchaseOrders]);
  const receivingPo = purchaseOrders.find((po) => po.id === receivingId) || null;
  const recentReceipts = useMemo(() => activity.filter((a) => a.type === 'received').sort((x, y) => new Date(y.timestamp) - new Date(x.timestamp)).slice(0, 8), [activity]);

  return (
    <div>
      <PageHeader title="Goods Received" subtitle="Receive incoming stock against open purchase orders." actions={<Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/portal/pharmacist/purchase-orders')}>Back to Purchase Orders</Button>} />

      {eligible.length === 0 ? (
        <EmptyState icon={PackageCheck} title="Nothing awaiting receipt" subtitle="Purchase orders will appear here once they're marked Ordered." />
      ) : (
        <Table>
          <THead>
            <Th>PO Number</Th>
            <Th>Supplier</Th>
            <Th>Expected Delivery</Th>
            <Th>Items</Th>
            <Th>Total</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </THead>
          <tbody>
            {eligible.map((po) => (
              <Tr key={po.id}>
                <Td className="font-semibold text-slate-900">{po.id}</Td>
                <Td>{po.supplierName}</Td>
                <Td>{formatDate(po.expectedDelivery)}</Td>
                <Td>{po.items.length}</Td>
                <Td className="font-medium">{formatCurrency(po.totalAmount)}</Td>
                <Td><StatusBadge status={po.status} /></Td>
                <Td className="text-right"><Button size="sm" icon={PackageCheck} onClick={() => setReceivingId(po.id)}>Receive</Button></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Card className="p-4 sm:p-5 mt-6 shadow-none rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-4 h-4 text-teal-700" />
          <h3 className="text-[15px] font-semibold text-slate-800">Recent Receipts</h3>
        </div>
        {recentReceipts.length === 0 ? (
          <p className="text-[13px] text-slate-400">No stock has been received yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentReceipts.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="text-slate-700">{a.message}</span>
                <span className="text-slate-400 text-xs whitespace-nowrap">{formatDate(a.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ReceiveDrawer po={receivingPo} medicines={medicines} onClose={() => setReceivingId(null)} />
    </div>
  );
};
