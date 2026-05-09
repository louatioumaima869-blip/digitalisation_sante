import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projetAPI, programmeAPI } from './services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FolderKanban, Search, AlertTriangle, LayoutGrid, List, ChevronDown, ChevronUp, GitBranch } from 'lucide-react';

const STATUT_COLOR = { EXPLOITEE:'bg-green-100 text-green-700', DEPLOYEMENT_EN_COURS:'bg-blue-100 text-blue-700', PLANIFIEE:'bg-slate-100 text-slate-600', NON_INSTALLE:'bg-red-100 text-red-700', RISQUE:'bg-rose-100 text-rose-700', PROGRAMMEE:'bg-violet-100 text-violet-700', DEPLOYEE:'bg-sky-100 text-sky-700', EN_ATTENTE:'bg-amber-100 text-amber-700', EN_COURS:'bg-orange-100 text-orange-700', ABANDONNEE:'bg-gray-100 text-gray-500', TERMINEE:'bg-emerald-100 text-emerald-700', REPORTE:'bg-indigo-100 text-indigo-700' };
const TYPES = ['CABLAGE','ACQUISITION','DEPLOIEMENT'];

function KanbanBoard({ projets, canEdit, onUpdate }) {
  const cols = ['PLANIFIEE','EN_ATTENTE','EN_COURS','DEPLOYEMENT_EN_COURS','DEPLOYEE','EXPLOITEE','NON_INSTALLE','RISQUE'];
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {cols.map(statut => {
        const items = projets.filter(p => p.statut === statut);
        return (
          <div key={statut} className="flex-shrink-0 w-52">
            <div className={`rounded-t-lg px-3 py-2 flex items-center justify-between ${STATUT_COLOR[statut]||'bg-slate-100 text-slate-600'}`}>
              <span className="text-xs font-semibold">{statut.replace(/_/g,' ')}</span>
              <span className="text-xs font-bold bg-white/50 px-1.5 rounded">{items.length}</span>
            </div>
            <div className="border border-t-0 rounded-b-lg min-h-40 p-2 space-y-2 bg-slate-50">
              {items.map(p => (
                <div key={p.id} className="bg-white rounded-lg border border-slate-100 shadow-sm p-2.5 text-xs">
                  <p className="font-semibold text-slate-700 text-xs line-clamp-2">{p.application?.replace(/_/g,' ')}</p>
                  <p className="text-slate-400 text-[10px] truncate mt-0.5">{p.structure?.nom}</p>
                  {p.risque && <span className="text-rose-500 text-[10px]">⚠ Risque</span>}
                  {canEdit && (
                    <select value={p.statut} onChange={e => onUpdate(p.id, e.target.value)} className="mt-1.5 w-full text-[10px] border border-slate-200 rounded px-1 py-0.5 focus:outline-none">
                      {Object.keys(STATUT_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProjetsPage() {
  const { user } = useAuth();
  const canEdit = ['ADMIN','CHEF_PROJET'].includes(user?.role);
  const qc = useQueryClient();
  const [view, setView] = useState('list');
  const [search, setSearch] = useState('');
  const [filtStatut, setFiltStatut] = useState('');
  const [filtType, setFiltType] = useState('');
  const [filtProg, setFiltProg] = useState('');
  const [expanded, setExpanded] = useState(null);

  const { data: projets = [], isLoading } = useQuery({ queryKey: ['projets', filtStatut, filtType, filtProg], queryFn: () => projetAPI.list({ statut: filtStatut||undefined, typeProjet: filtType||undefined, programmeId: filtProg||undefined }) });
  const { data: programmes = [] } = useQuery({ queryKey: ['programmes'], queryFn: programmeAPI.list });

  const updateMut = useMutation({ mutationFn: ({id,statut}) => projetAPI.update(id,{statut}), onSuccess: () => { qc.invalidateQueries(['projets']); toast.success('Statut mis à jour'); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });

  const filtered = projets.filter(p => !search || [p.nom,p.structure?.nom,p.application].join(' ').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div><h1 className="text-2xl font-bold text-slate-800">Projets</h1><p className="text-sm text-slate-500">{projets.length} projets · {projets.filter(p=>p.statut==='EXPLOITEE').length} exploités · {projets.filter(p=>p.risque).length} à risque</p></div>
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          {[['list','Liste',List],['kanban','Kanban',LayoutGrid]].map(([v,l,Icon]) => (
            <button key={v} onClick={() => setView(v)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${view===v?'bg-white shadow-sm text-slate-800':'text-slate-500 hover:text-slate-700'}`}>
              <Icon size={15}/>{l}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"/></div>
        <select value={filtStatut} onChange={e => setFiltStatut(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
          <option value="">Tous statuts</option>
          {Object.keys(STATUT_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </select>
        <select value={filtType} onChange={e => setFiltType(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
          <option value="">Tous types</option>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filtProg} onChange={e => setFiltProg(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
          <option value="">Tous programmes</option>
          {programmes.map(p => <option key={p.id} value={p.id}>{p.annee} — {p.libelle}</option>)}
        </select>
      </div>
      {isLoading ? <p className="text-slate-400">Chargement…</p> : view==='kanban' ? (
        <KanbanBoard projets={filtered} canEdit={canEdit} onUpdate={(id,statut) => updateMut.mutate({id,statut})}/>
      ) : (
        <div className="space-y-2">
          {filtered.map(p => (
            <div key={p.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden ${p.risque?'border-l-2 border-l-rose-400 border-r border-t border-b border-slate-100':'border-slate-100'}`}>
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-slate-800 text-sm">{p.application?.replace(/_/g,' ')}</span>
                    {p.typeProjet && <span className={`text-xs px-2 py-0.5 rounded font-medium ${p.typeProjet==='CABLAGE'?'bg-slate-100 text-slate-600':p.typeProjet==='ACQUISITION'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'}`}>{p.typeProjet}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUT_COLOR[p.statut]||'bg-slate-100 text-slate-600'}`}>{p.statut?.replace(/_/g,' ')}</span>
                    {p.risque && <AlertTriangle size={14} className="text-rose-500"/>}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-400">
                    <span>🏥 {p.structure?.nom}</span>
                    <span>Programme {p.programme?.annee}</span>
                    {p.axe && <span className="text-blue-500">Axe: {p.axe.titre}</span>}
                    {p.dependances?.length > 0 && <span className="flex items-center gap-1"><GitBranch size={11}/>{p.dependances.length} dép.</span>}
                  </div>
                </div>
                <button onClick={() => setExpanded(expanded===p.id?null:p.id)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                  {expanded===p.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </button>
              </div>
              {expanded===p.id && canEdit && (
                <div className="border-t border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <select defaultValue={p.statut} onChange={e => updateMut.mutate({id:p.id,statut:e.target.value})}
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                      {Object.keys(STATUT_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                    {p.observations && <p className="text-xs text-slate-500">{p.observations}</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
