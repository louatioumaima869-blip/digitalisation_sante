import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { structureAPI } from './services/api';
import { Building2, Search, ChevronDown, ChevronUp } from 'lucide-react';

const TYPE_COLOR = { HR:'bg-blue-100 text-blue-700', HC:'bg-violet-100 text-violet-700', EPS:'bg-emerald-100 text-emerald-700', AUTRE:'bg-slate-100 text-slate-600' };

export  default function StructuresPage() {
  const [search, setSearch] = useState('');
  const [filtType, setFiltType] = useState('');
  const [expanded, setExpanded] = useState(null);
  const { data: structures = [], isLoading } = useQuery({ queryKey: ['structures', filtType], queryFn: () => structureAPI.list({ type: filtType||undefined }) });
  const { data: detail } = useQuery({ queryKey: ['structure', expanded], queryFn: () => structureAPI.get(expanded), enabled: !!expanded });
  const filtered = structures.filter(s => !search || s.nom?.toLowerCase().includes(search.toLowerCase()) || s.gouvernorat?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">Structures Sanitaires</h1>
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher…" className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"/></div>
        {['HR','HC','EPS','AUTRE'].map(t => <button key={t} onClick={() => setFiltType(filtType===t?'':t)} className={`px-3 py-2 text-sm rounded-lg border transition-all ${filtType===t?TYPE_COLOR[t]+' border-current':'bg-white border-slate-300 text-slate-600 hover:border-slate-400'}`}>{t}</button>)}
      </div>
      {isLoading ? <p className="text-slate-400">Chargement…</p> : (
        <div className="space-y-2">
          {filtered.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building2 size={18} className="text-slate-400"/>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-800 text-sm">{s.nom}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLOR[s.type]}`}>{s.type}</span>
                    </div>
                    <div className="flex gap-3 text-xs text-slate-400 mt-0.5">
                      {s.gouvernorat && <span>📍 {s.gouvernorat}</span>}
                      <span>{s._count?.projets||0} projets</span>
                      {s._count?.conduites > 0 && <span className="text-blue-500">{s._count.conduites} conduites DMI</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => setExpanded(expanded===s.id?null:s.id)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                  {expanded===s.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </button>
              </div>
              {expanded===s.id && detail && (
                <div className="border-t border-slate-100 p-4">
                  {detail.conduites?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Conduites DMI</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {detail.conduites.map(c => (
                          <div key={c.id} className="bg-slate-50 rounded-lg px-3 py-2 flex justify-between text-sm">
                            <span className="text-slate-600 text-xs">{c.service?.nom}</span>
                            <span className="font-bold text-blue-600">{c.nombre}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {detail.projets?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Projets</p>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {detail.projets.map(p => (
                          <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                            <span className="text-slate-700">{p.application?.replace(/_/g,' ')}</span>
                            <span className="text-slate-400">{p.programme?.annee}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
