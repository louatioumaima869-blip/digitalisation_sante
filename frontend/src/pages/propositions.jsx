import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { propositionAPI, structureAPI } from '../pages/services/api';
import { useAuth } from '../context/authContext';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Lock, FileText } from 'lucide-react';

const APPS = ['DMI','RIS','SOINS_ADMISSION','LAB_SANTELAB','FINANCE','COMPTABILITE','BIOMED','PERSONNEL','URGENCES','BLOC_OPERATOIRE','RDV','ADMISSION','FACTURE','ACHAT','STOCK_MAGASIN'];
const STATUT_STYLE = { SOUMIS:'bg-blue-100 text-blue-700', EN_ETUDE:'bg-amber-100 text-amber-700', APPROUVE:'bg-green-100 text-green-700', REJETE:'bg-red-100 text-red-700' };

function Modal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({ titre: initial?.titre||'', description: initial?.description||'', typeProjet: initial?.typeProjet||'DMI', beneficesAttendus: initial?.beneficesAttendus||'', justification: initial?.justification||'' });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b"><h2 className="text-lg font-semibold text-slate-800">{initial ? 'Modifier' : 'Nouvelle proposition'}</h2></div>
        <div className="p-6 space-y-4">
          {[['Titre *','titre','text'],['Bénéfices attendus *','beneficesAttendus','text'],['Justification','justification','text']].map(([label,key,type]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
              <input value={form[key]} onChange={s(key)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Type Application *</label>
            <select value={form.typeProjet} onChange={s('typeProjet')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              {APPS.map(a => <option key={a} value={a}>{a.replace(/_/g,' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
            <textarea value={form.description} onChange={s('description')} rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" />
          </div>
        </div>
        <div className="px-6 py-4 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
          <button onClick={() => { if (form.titre && form.description) onSave(form); }} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            {initial ? 'Enregistrer' : 'Soumettre'}
          </button>
        </div>
      </div>
    </div>
  );
}

export  default  function PropositionsPage() {
  const { user } = useAuth() || {};
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data: props = [], isLoading } = useQuery({ queryKey: ['propositions'], queryFn: () => propositionAPI.list() });
  const createMut = useMutation({ mutationFn: d => propositionAPI.create(d), onSuccess: () => { qc.invalidateQueries(['propositions']); toast.success('Proposition soumise'); setModal(false); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const updateMut = useMutation({ mutationFn: ({id,d}) => propositionAPI.update(id,d), onSuccess: () => { qc.invalidateQueries(['propositions']); toast.success('Mise à jour'); setEditing(null); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const deleteMut = useMutation({ mutationFn: id => propositionAPI.delete(id), onSuccess: () => { qc.invalidateQueries(['propositions']); toast.success('Supprimée'); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  console.log( `props is : ${JSON.stringify(props)}`   )
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-800">Propositions</h1><p className="text-sm text-slate-500">{props.length} proposition(s)</p></div>
        <button onClick={() => { setEditing(null); setModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"><Plus size={16}/>Nouveau</button>
      </div>
      {isLoading ? <p className="text-slate-400">Chargement…</p> : (
        <div className="space-y-3">
          {props?.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-800">{p.titre}</h3>
                    {p.verrouille && <Lock size={14} className="text-slate-400"/>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUT_STYLE[p.statut]}`}>{p.statut}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-2 line-clamp-2">{p.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{p.typeProjet?.replace(/_/g,' ')}</span>
                    {p.structure && <span>🏥 {p.structure.nom}</span>}
                    {p.axe && <span className="text-blue-600">Axe: {p.axe.titre}</span>}
                    {p.arbitrage?.priorite && <span className={`px-2 py-0.5 rounded ${p.arbitrage.priorite==='ELEVEE'?'bg-red-100 text-red-600':p.arbitrage.priorite==='MOYENNE'?'bg-amber-100 text-amber-600':'bg-slate-100 text-slate-500'}`}>Priorité {p.arbitrage.priorite}</span>}
                    <span>{new Date(p.createdAt).toLocaleDateString('fr-TN')}</span>
                  </div>
                  {p.beneficesAttendus && <p className="text-xs text-green-600 mt-1">✓ {p.beneficesAttendus}</p>}
                </div>
                {p.auteurId === user?.id && !p.verrouille && (
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(p); setModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil size={15}/></button>
                    <button onClick={() => window.confirm('Supprimer ?') && deleteMut.mutate(p.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={15}/></button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {(modal||editing) && <Modal initial={editing} onClose={() => { setModal(false); setEditing(null); }} onSave={d => editing ? updateMut.mutate({id:editing.id,d}) : createMut.mutate(d)} />}
    </div>
  );
}
