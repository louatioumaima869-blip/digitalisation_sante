import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportAPI, programmeAPI } from './services/api';
import toast from 'react-hot-toast';
import { RefreshCw } from 'lucide-react';

export  default function ReportPage() {
  const qc = useQueryClient();
  const [ancienProg, setAncienProg] = useState('');
  const [nouveauProg, setNouveauProg] = useState('');
  const [selected, setSelected] = useState([]);
  const { data: programmes = [] } = useQuery({ queryKey: ['programmes'], queryFn: programmeAPI.list });
  const { data: reliquats = [] } = useQuery({ queryKey: ['reliquats', ancienProg], queryFn: () => reportAPI.reliquats(ancienProg), enabled: !!ancienProg });
  const reportMut = useMutation({
    mutationFn: d => reportAPI.effectuer(d),
    onSuccess: () => { qc.invalidateQueries(['reliquats']); toast.success('Projets reportés — budgets remis à zéro'); setSelected([]); },
    onError: e => toast.error(e.response?.data?.error || 'Erreur'),
  });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Report de Programme</h1>
      <p className="text-sm text-slate-500 mb-6">UC-B3 : Reliquat technique — le budget ne se reporte pas automatiquement</p>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 mb-5">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Programme source (N)</label>
            <select value={ancienProg} onChange={e => setAncienProg(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">-- Sélectionner --</option>
              {programmes.map(p => <option key={p.id} value={p.id}>{p.annee} — {p.libelle}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Programme cible (N+1)</label>
            <select value={nouveauProg} onChange={e => setNouveauProg(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">-- Sélectionner --</option>
              {programmes.filter(p => p.id !== ancienProg).map(p => <option key={p.id} value={p.id}>{p.annee} — {p.libelle}</option>)}
            </select>
          </div>
        </div>
      </div>
      {reliquats.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-700">Projets non terminés ({reliquats.length})</h3>
            <button onClick={() => setSelected(reliquats.map(r => r.id))} className="text-xs text-blue-600 hover:underline">Tout sélectionner</button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 text-slate-500 text-xs">
              <th className="w-8 px-4 py-2"></th>
              <th className="text-left px-4 py-2">Projet</th>
              <th className="text-left px-4 py-2">Type</th>
              <th className="text-left px-4 py-2">Statut</th>
              <th className="text-left px-4 py-2">Structure</th>
            </tr></thead>
            <tbody>
              {reliquats.map(r => (
                <tr key={r.id} className="border-t border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-2"><input type="checkbox" checked={selected.includes(r.id)} onChange={e => setSelected(s => e.target.checked ? [...s,r.id] : s.filter(x=>x!==r.id))}/></td>
                  <td className="px-4 py-2 font-medium text-slate-700">{r.nom}</td>
                  <td className="px-4 py-2"><span className={`text-xs px-2 py-0.5 rounded ${r.typeProjet==='CABLAGE'?'bg-slate-100 text-slate-600':r.typeProjet==='ACQUISITION'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'}`}>{r.typeProjet||'—'}</span></td>
                  <td className="px-4 py-2 text-xs text-slate-500">{r.statut}</td>
                  <td className="px-4 py-2 text-xs text-slate-400">{r.structure?.nom}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5 py-4 border-t border-slate-100 bg-amber-50">
            <p className="text-xs text-amber-700 mb-3">⚠️ Le budget <strong>ne se reporte pas automatiquement</strong>. Les montants seront remis à zéro et devront être ressaisis.</p>
            <button disabled={!selected.length || !nouveauProg}
              onClick={() => reportMut.mutate({ ancienProgrammeId: ancienProg, nouveauProgrammeId: nouveauProg, projetsIds: selected })}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
              <RefreshCw size={15}/>Reporter {selected.length} projet(s)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
