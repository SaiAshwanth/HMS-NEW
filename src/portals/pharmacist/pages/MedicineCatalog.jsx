import React, { useMemo, useState } from 'react';
import { BookOpen, ShieldCheck } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { Drawer } from '../components/Overlay';
import { PageHeader, StatusBadge, SearchInput, Select, Table, THead, Th, Tr, Td, EmptyState } from '../components/PharmacyUI';

// Prescription-only categories in this pharmacy's formulary — everything
// else in the catalog is treated as available without a prescription. This
// is presentation-only: it doesn't change any stock/dispensing logic.
const RX_REQUIRED_CATEGORIES = new Set(['Antibiotic', 'Antidiabetic', 'Cardiac', 'Antiemetic']);

function toCatalogEntry(m) {
  return {
    ...m,
    brand: m.manufacturer,
    prescriptionRequired: RX_REQUIRED_CATEGORIES.has(m.category),
    catalogStatus: 'Active',
    description: `${m.genericName} (${m.strength}) — ${m.category.toLowerCase()} available as ${m.form.toLowerCase()}.`,
  };
}

export const MedicineCatalog = () => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const catalog = useMemo(() => medicines.map(toCatalogEntry), [medicines]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [rxFilter, setRxFilter] = useState('All');
  const [activeId, setActiveId] = useState(null);

  const categories = useMemo(() => ['All', ...new Set(catalog.map((m) => m.category))], [catalog]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return catalog.filter((m) => {
      if (q && !`${m.name} ${m.genericName} ${m.brand}`.toLowerCase().includes(q)) return false;
      if (category !== 'All' && m.category !== category) return false;
      if (rxFilter !== 'All' && (rxFilter === 'Rx' ? !m.prescriptionRequired : m.prescriptionRequired)) return false;
      return true;
    });
  }, [catalog, search, category, rxFilter]);

  const active = catalog.find((m) => m.id === activeId) || null;

  return (
    <div>
      <PageHeader title="Medicine Catalog" subtitle={`${filtered.length} of ${catalog.length} medicines in the formulary`} />

      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search medicine, generic name, brand..." className="w-full sm:w-72" />
        <Select value={category} onChange={setCategory} className="w-48" label="Category" options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Categories' : c }))} />
        <Select value={rxFilter} onChange={setRxFilter} className="w-40" label="Prescription" options={[{ value: 'All', label: 'All Medicines' }, { value: 'Rx', label: 'Rx Required' }, { value: 'OTC', label: 'OTC' }]} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={BookOpen} title="No medicines found" subtitle="Try adjusting search or filter criteria." />
      ) : (
        <Table>
          <THead>
            <Th>Medicine</Th>
            <Th>Generic Name</Th>
            <Th>Brand / Manufacturer</Th>
            <Th>Category</Th>
            <Th>Form</Th>
            <Th>Strength</Th>
            <Th>Prescription</Th>
            <Th>Status</Th>
          </THead>
          <tbody>
            {filtered.map((m) => (
              <Tr key={m.id} className="cursor-pointer" onClick={() => setActiveId(m.id)}>
                <Td className="font-semibold text-slate-900 hover:text-teal-700">{m.name}</Td>
                <Td>{m.genericName}</Td>
                <Td>{m.brand}</Td>
                <Td>{m.category}</Td>
                <Td>{m.form}</Td>
                <Td>{m.strength}</Td>
                <Td>
                  {m.prescriptionRequired ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-full px-2 py-0.5">Rx Required</span>
                  ) : (
                    <span className="text-xs text-slate-400">OTC</span>
                  )}
                </Td>
                <Td><StatusBadge status={m.catalogStatus} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Drawer open={!!active} onClose={() => setActiveId(null)} title={active?.name} subtitle={active ? `${active.genericName} · ${active.strength} ${active.form}` : ''}>
        {active && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <StatusBadge status={active.catalogStatus} />
              {active.prescriptionRequired && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-full px-2.5 py-1">
                  <ShieldCheck className="w-3 h-3" /> Prescription Required
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{active.description}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Category</div><div className="text-slate-800 font-medium">{active.category}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Dosage Form</div><div className="text-slate-800 font-medium">{active.form}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Strength</div><div className="text-slate-800 font-medium">{active.strength}</div></div>
              <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Manufacturer</div><div className="text-slate-800 font-medium">{active.manufacturer}</div></div>
              <div className="col-span-2"><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Storage Requirements</div><div className="text-slate-800 font-medium">{active.storage}</div></div>
              <div className="col-span-2"><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Unit</div><div className="text-slate-800 font-medium">{active.unit}</div></div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
