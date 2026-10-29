import React, { useMemo, useState } from 'react';
import { FileText, Eye, Download, FolderOpen } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { PageHeader, Card, Button, SearchInput, Select, EmptyState } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';

const CATEGORIES = ['Purchase Invoice', 'Medicine Certificate', 'Supplier Document', 'Pharmacy SOP', 'Compliance Document'];
const TYPES = ['PDF', 'DOCX', 'XLSX'];

const TYPE_COLOR = { PDF: 'bg-rose-50 text-rose-600', DOCX: 'bg-sky-50 text-sky-600', XLSX: 'bg-emerald-50 text-emerald-600' };

export const Documents = () => {
  const documents = usePharmacyStore((s) => s.documents);
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return documents.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q)) return false;
      if (category !== 'All' && d.category !== category) return false;
      if (type !== 'All' && d.type !== type) return false;
      return true;
    });
  }, [documents, search, category, type]);

  return (
    <div>
      <PageHeader title="Documents" subtitle={`${filtered.length} of ${documents.length} documents`} />

      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search documents..." className="w-full sm:w-72" />
        <Select value={category} onChange={setCategory} className="w-52" label="Category" options={[{ value: 'All', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
        <Select value={type} onChange={setType} className="w-32" label="File type" options={[{ value: 'All', label: 'All Types' }, ...TYPES.map((t) => ({ value: t, label: t }))]} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No documents found" subtitle="Try adjusting search or filters." />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <Card key={d.id} className="p-4 flex flex-col gap-3 pp-hover-card hover:border-slate-300">
              <div className="flex items-start gap-3">
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TYPE_COLOR[d.type]}`}>
                  <FileText className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2">{d.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{d.category}</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{formatDate(d.date)}</span>
                <span>{d.size}</span>
              </div>
              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                <Button size="sm" variant="secondary" icon={Eye} className="flex-1" onClick={() => toast(`Opening ${d.name}...`, 'info')}>View</Button>
                <Button size="sm" variant="outline" icon={Download} className="flex-1" onClick={() => toast(`Downloading ${d.name}...`, 'info')}>Download</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
