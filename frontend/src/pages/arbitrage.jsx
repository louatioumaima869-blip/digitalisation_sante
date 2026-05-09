import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { arbitrageAPI, axeAPI } from './services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Scale, CheckCircle2, XCircle, Clock, History, RotateCcw } from 'lucide-react';

function DecisionModal({ proposition, axes, onClose, onDecide }) {
  const [decision, setDecision] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [motifRejet, setMotifRejet] = useState('');
  const [priorite, setPriorite] = useState('MOYENNE');
  const [axeId, setAxeId] = useState('');

  const submit = () => {
    if (!decision) return toast.error('Choisissez une décision');
    if (decision === 'APPROUVE' && !axeId) return toast.error('Sélectionnez un axe politique (obligatoire)');
    if (decision === 'REJETE' && !motifRejet) return toast.error('Motif de rejet obligatoire');
    onDecide({ decision, commentaire, motifRejet, priorite, axeId: axeId || null });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2"><Scale size={18} className="text-blue-500"/>Décision d'arbitrage</h2>
          <p className="text-sm text-slate-500 truncate">{proposition.titre}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 rounded-lg p-3 text-sm">
            <p className="text-slate-600">{proposition.description}</p>
            {proposition.beneficesAttendus && <p className="text-green-600 mt-1 text-xs">Bénéfices : {proposition.beneficesAttendus}</p>}
            {proposition.structure && <p className="text-slate-500 text-xs mt-1">🏥 {proposition.structure.nom}</p>}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[{val:'APPROUVE',label:'Approuver',icon:CheckCircle2,c:'border-green-400 bg-green-50 text-green-700'},
              {val:'EN_ETUDE',label:'En étude',icon:Clock,c:'border-amber-400 bg-amber-50 text-amber-700'},
              {val:'REJETE',label:'Rejeter',icon:XCircle,c:'border-red-400 bg-red-50 text-red-700'}].map(({val,label,icon:Icon,c}) => (
              <button key={val} onClick={() => setDecision(val)}
                className={`flex flex-col items-center gap-1 p-3 border-2 rounded-xl text-xs font-medium transition-all ${decision===val ? c+' ring-2 ring-blue-400' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                <Icon size={20}/>{label}
              </button>
            ))}
          </div>
          {decision === 'APPROUVE' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Axe Politique * <span className="text-red-500">(obligatoire)</span></label>
                <select value={axeId} onChange={e => setAxeId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="">-- Sélectionner --</option>
                  {axes.map(a => <option key={a.id} value={a.id}>{a.titre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Priorité</label>
                <select value={priorite} onChange={e => setPriorite(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="ELEVEE">Élevée</option>
                  <option value="MOYENNE">Moyenne</option>
                  <option value="BASSE">Basse</option>
                </select>
              </div>
            </>
          )}
          {decision === 'REJETE' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Motif de rejet * <span className="text-red-500">(obligatoire)</span></label>
              <textarea value={motifRejet} onChange={e => setMotifRejet(e.target.value)} rows={2} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Commentaire</label>
            <textarea value={commentaire} onChange={e => setCommentaire(e.target.value)} rows={2} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" />
          </div>
        </div>
        <div className="px-6 py-4 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
          <button onClick={submit} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Confirmer</button>
        </div>
      </div>
    </div>
  );
}

export default function ArbitragePage() {
  const { isDirecteur } = useAuth();
  const qc = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [showHisto, setShowHisto] = useState(false);
  const { data: propositions = [] } = useQuery({ queryKey: ['arbitrage-list'], queryFn: arbitrageAPI.list, enabled: isDirecteur });
  const { data: historique = [] } = useQuery({ queryKey: ['arbitrage-histo'], queryFn: arbitrageAPI.historique, enabled: showHisto });
  const { data: axes = [] } = useQuery({ queryKey: ['axes'], queryFn: () => import('./services/api').then(m => m.axeAPI.list()) });

  const decideMut = useMutation({
    mutationFn: ({ id, d }) => arbitrageAPI.decider(id, d),
    onSuccess: () => { qc.invalidateQueries(['arbitrage-list']); qc.invalidateQueries(['propositions']); toast.success('Décision enregistrée'); setSelected(null); },
    onError: e => toast.error(e.response?.data?.error || 'Erreur'),
  });

  const reviserMut = useMutation({
    mutationFn: ({ id, motif }) => arbitrageAPI.reviser(id, motif),
    onSuccess: () => { qc.invalidateQueries(['arbitrage-list']); toast.success('Décision révisée'); },
    onError: e => toast.error(e.response?.data?.error || 'Erreur'),
  });

  if (!isDirecteur) return <div className="flex items-center justify-center h-full text-slate-400">Accès réservé aux Décideurs</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-800">Arbitrage</h1><p className="text-sm text-slate-500">{propositions.length} en attente</p></div>
        <button onClick={() => setShowHisto(!showHisto)} className="flex items-center gap-2 px-3 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50"><History size={15}/>Historique</button>
      </div>
      <div className="space-y-3">
        {propositions.map(p => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800 mb-1">{p.titre}</h3>
                <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                  <span>{p.typeProjet?.replace(/_/g,' ')}</span>
                  <span>{p.auteur?.prenom} {p.auteur?.nom}</span>
                  {p.structure && <span>🏥 {p.structure.nom}</span>}
                </div>
              </div>
              <button onClick={() => setSelected(p)} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-1.5"><Scale size={14}/>Décider</button>
            </div>
          </div>
        ))}
      </div>
      {showHisto && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-700 mb-4">Historique des décisions</h2>
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-slate-500 text-xs">
                <th className="text-left px-4 py-3">Proposition</th>
                <th className="text-left px-4 py-3">Décision</th>
                <th className="text-left px-4 py-3">Priorité</th>
                <th className="text-left px-4 py-3">Axe</th>
                <th className="text-left px-4 py-3">Date</th>
              </tr></thead>
              <tbody>
                {historique.map(h => (
                  <tr key={h.id} className="border-t border-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-700">{h.proposition?.titre}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${h.decision==='APPROUVE'?'bg-green-100 text-green-700':h.decision==='REJETE'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-700'}`}>{h.decision}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{h.priorite || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{h.axe?.titre || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{new Date(h.dateDecision).toLocaleDateString('fr-TN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {selected && <DecisionModal proposition={selected} axes={axes} onClose={() => setSelected(null)} onDecide={d => decideMut.mutate({ id: selected.id, d })} />}
    </div>
  );
}
