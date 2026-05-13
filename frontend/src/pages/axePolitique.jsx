import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axeAPI } from './services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Target, Plus, Trash2, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';


function AxeModal({ initial, onClose, onSave }) {
  const anneeCourante = new Date().getFullYear();
  const [form, setForm] = useState({
    titre: initial?.titre || '',
    description: initial?.description || '',
    priorite: initial?.priorite || 1,
    application: initial?.application || 'DMI',
    moduleKPI: initial?.moduleKPI || '',
    seuilFinal: initial?.seuilFinal || 1.0,
    dureeAns: initial?.dureeAns || 3,
  });
  const [trajectoires, setTraj] = useState(
    initial?.trajectoires || Array.from({ length: 3 }, (_, i) => ({ annee: anneeCourante + i, valeurCible: 0 }))
  );
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b"><h2 className="text-lg font-semibold text-slate-800">{initial ? 'Modifier axe' : 'Nouvel axe politique'}</h2></div>
        <div className="p-6 space-y-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Titre *</label><input value={form.titre} onChange={s('titre')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><textarea value={form.description} onChange={s('description')} rows={2} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Application KPI</label>
              <select value={form.application} onChange={s('application')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                {['DMI','RIS','LAB_SANTELAB','FINANCE','SOINS_ADMISSION','URGENCES','BIOMED'].map(a => <option key={a} value={a}>{a.replace(/_/g,' ')}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Module KPI</label><input value={form.moduleKPI} onChange={s('moduleKPI')} placeholder="ex: Prescription" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Priorité (1-5)</label><input type="number" min={1} max={5} value={form.priorite} onChange={s('priorite')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Seuil final (%)</label><input type="number" min={0} max={100} value={Math.round(form.seuilFinal*100)} onChange={e => setForm(f => ({...f, seuilFinal: Number(e.target.value)/100}))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Durée (ans)</label>
              <select value={form.dureeAns} onChange={e => { const n=Number(e.target.value); setForm(f=>({...f,dureeAns:n})); setTraj(Array.from({length:n},(_,i)=>({annee:anneeCourante+i,valeurCible:0}))); }} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value={3}>3 ans</option><option value={5}>5 ans</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Trajectoire annuelle (défalcation)</label>
            <div className="space-y-2">
              {trajectoires.map((t, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-14">{t.annee}</span>
                  <input type="number" min={0} max={100} value={Math.round(t.valeurCible*100)}
                    onChange={e => setTraj(tr => tr.map((x,j) => j===i ? {...x, valeurCible: Number(e.target.value)/100} : x))}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
                  <span className="text-sm text-slate-400">%</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">La dernière valeur doit atteindre le seuil final ({Math.round(form.seuilFinal*100)}%)</p>
          </div>
        </div>
        <div className="px-6 py-4 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
          <button onClick={() => form.titre && onSave({ ...form, trajectoires })} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

export default function AxesPolitiquesPage() {
  const { isDirecteur } = useAuth();
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const { data: axes = [], isLoading } = useQuery({ queryKey: ['axes'], queryFn: axeAPI.list });
  const createMut = useMutation({ mutationFn: axeAPI.create, onSuccess: () => { qc.invalidateQueries(['axes']); toast.success('Axe créé'); setModal(false); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const updateMut = useMutation({ mutationFn: ({id,d}) => axeAPI.update(id,d), onSuccess: () => { qc.invalidateQueries(['axes']); toast.success('Mis à jour'); setEditing(null); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const deleteMut = useMutation({ mutationFn: axeAPI.delete, onSuccess: () => { qc.invalidateQueries(['axes']); toast.success('Axe désactivé'); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-800">Axes Politiques</h1><p className="text-sm text-slate-500">Planification pluriannuelle — IPA & ICS</p></div>
        {isDirecteur && <button onClick={() => { setEditing(null); setModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"><Plus size={16}/>Nouvel axe</button>}
      </div>
      {isLoading ? <p className="text-slate-400">Chargement…</p> : (
        <div className="space-y-4">
          {axes?.map(axe => (
            <div key={axe.id} className="bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="p-5 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <Target size={18} className="text-blue-500"/>
                    <h3 className="font-semibold text-slate-800">{axe.titre}</h3>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">Priorité {axe.priorite}</span>
                    {axe.verrouilleCible && <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded">Verrouillé</span>}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    {axe.application && <span>KPI: {axe.application?.replace(/_/g,' ')}{axe.moduleKPI ? ` / ${axe.moduleKPI}` : ''}</span>}
                    <span>Seuil final: {Math.round(axe.seuilFinal*100)}%</span>
                    <span>{axe.dureeAns} ans</span>
                    <span>{axe._count?.projets || 0} projets</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isDirecteur && <>
                    <button onClick={() => { setEditing(axe); setModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg text-xs">Modifier</button>
                    <button onClick={() => window.confirm('Désactiver ?') && deleteMut.mutate(axe.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={15}/></button>
                  </>}
                  <button onClick={() => setExpanded(expanded===axe.id ? null : axe.id)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                    {expanded===axe.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                  </button>
                </div>
              </div>
              {expanded===axe.id && axe.trajectoires?.length > 0 && (
                <div className="border-t border-slate-100 p-5">
                  <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3 flex items-center gap-1.5"><TrendingUp size={13}/>Trajectoire — Prévu vs Réel</h4>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={axe.trajectoires} margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                      <XAxis dataKey="annee" tick={{ fontSize: 11 }}/>
                      <YAxis tickFormatter={v => `${Math.round(v*100)}%`} tick={{ fontSize: 11 }}/>
                      <Tooltip formatter={v => `${Math.round(v*100)}%`}/>
                      <Line type="monotone" dataKey="valeurCible" name="Cible" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={true}/>
                      <Line type="monotone" dataKey="valeurReelle" name="Réel" stroke="#22c55e" strokeWidth={2} dot={true} connectNulls={false}/>
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {axe.trajectoires.map(t => (
                      <div key={t.annee} className="bg-slate-50 rounded-lg p-2 text-center">
                        <p className="text-xs font-bold text-slate-700">{t.annee}</p>
                        <p className="text-sm font-bold text-blue-600">{Math.round(t.valeurCible*100)}%</p>
                        {t.valeurReelle !== null && t.valeurReelle !== undefined && (
                          <p className={`text-xs font-medium ${t.valeurReelle >= t.valeurCible ? 'text-green-600' : 'text-red-500'}`}>{Math.round(t.valeurReelle*100)}% réel</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {(modal||editing) && <AxeModal initial={editing} onClose={() => { setModal(false); setEditing(null); }} onSave={d => editing ? updateMut.mutate({id:editing.id,d}) : createMut.mutate(d)} />}
    </div>
  );
}
