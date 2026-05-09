import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { programmeAPI, structureAPI, axeAPI } from './services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, Plus, CheckCircle, ChevronDown, ChevronUp, Wallet } from 'lucide-react';

const STATUT_COLOR = { EN_CONSTRUCTION:'bg-slate-100 text-slate-600', EN_PREPARATION:'bg-blue-100 text-blue-700', VALIDE:'bg-green-100 text-green-700', EN_COURS:'bg-violet-100 text-violet-700', CLOS:'bg-gray-100 text-gray-500' };

export  default function ProgrammesPage() {
  const { isDirecteur } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [showNew, setShowNew] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [showAddBesoin, setShowAddBesoin] = useState(null);
  const [form, setForm] = useState({ annee: new Date().getFullYear()+1, libelle: '' });

  const { data: programmes = [], isLoading } = useQuery({ queryKey: ['programmes'], queryFn: programmeAPI.list });
  const { data: besoins = [] } = useQuery({ queryKey: ['besoins-dispo'], queryFn: programmeAPI.besoinsDispo, enabled: !!showAddBesoin });
  const { data: structures = [] } = useQuery({ queryKey: ['structures'], queryFn: () => structureAPI.list() });
  const { data: axes = [] } = useQuery({ queryKey: ['axes'], queryFn: axeAPI.list });
  const [selectedBesoin, setSelectedBesoin] = useState('');
  const [selectedStructure, setSelectedStructure] = useState('');
  const [selectedAxe, setSelectedAxe] = useState('');

  const createMut = useMutation({ mutationFn: programmeAPI.create, onSuccess: () => { qc.invalidateQueries(['programmes']); toast.success('Programme créé'); setShowNew(false); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const validerMut = useMutation({ mutationFn: programmeAPI.valider, onSuccess: () => { qc.invalidateQueries(['programmes']); toast.success('Programme validé'); }, onError: e => toast.error(e.response?.data?.error||'Erreur') });
  const ajouterMut = useMutation({
    mutationFn: ({ id, d }) => programmeAPI.ajouterBesoin(id, d),
    onSuccess: () => { qc.invalidateQueries(['programmes']); toast.success('3 projets générés (Câblage + Acquisition + Déploiement)'); setShowAddBesoin(null); setSelectedBesoin(''); setSelectedStructure(''); },
    onError: e => toast.error(e.response?.data?.error||'Erreur'),
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-800">Programmes Annuels</h1><p className="text-sm text-slate-500">{programmes.length} programme(s)</p></div>
        {isDirecteur && <button onClick={() => setShowNew(!showNew)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"><Plus size={16}/>Nouveau</button>}
      </div>

      {showNew && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 mb-5">
          <h3 className="font-semibold text-slate-800 mb-4">Nouveau programme</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Année</label>
              <input type="number" value={form.annee} onChange={e => setForm(f=>({...f,annee:Number(e.target.value)}))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
            </div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Libellé</label>
              <input value={form.libelle} onChange={e => setForm(f=>({...f,libelle:e.target.value}))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Programme Déploiement 2025"/>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowNew(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
            <button onClick={() => form.libelle && createMut.mutate({...form, nom: form.libelle})} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Créer</button>
          </div>
        </div>
      )}

      {isLoading ? <p className="text-slate-400">Chargement…</p> : (
        <div className="space-y-4">
          {programmes.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center"><CalendarDays size={20} className="text-blue-500"/></div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{p.libelle}</h3>
                    <div className="flex items-center gap-3 mt-0.5 text-xs">
                      <span className={`px-2 py-0.5 rounded-full font-medium ${STATUT_COLOR[p.statut]||'bg-slate-100 text-slate-600'}`}>{p.statut}</span>
                      <span className="text-slate-500">{p._count?.projets||0} projets</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => navigate(`/budget/${p.id}`)} className="flex items-center gap-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-600"><Wallet size={13}/>Budget</button>
                  {isDirecteur && ['EN_CONSTRUCTION','EN_PREPARATION'].includes(p.statut) && (
                    <button onClick={() => window.confirm('Valider le programme ?') && validerMut.mutate(p.id)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700"><CheckCircle size={13}/>Valider</button>
                  )}
                  {isDirecteur && p.statut === 'EN_CONSTRUCTION' && (
                    <button onClick={() => setShowAddBesoin(showAddBesoin===p.id ? null : p.id)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"><Plus size={13}/>Besoin</button>
                  )}
                  <button onClick={() => setExpanded(expanded===p.id ? null : p.id)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                    {expanded===p.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                  </button>
                </div>
              </div>

              {showAddBesoin===p.id && (
                <div className="border-t border-blue-100 bg-blue-50 p-4">
                  <h4 className="text-sm font-semibold text-blue-700 mb-3">Ajouter un besoin approuvé → génère 3 projets automatiquement</h4>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div><label className="block text-xs text-slate-600 mb-1">Proposition approuvée</label>
                      <select value={selectedBesoin} onChange={e => setSelectedBesoin(e.target.value)} className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                        <option value="">-- Sélectionner --</option>
                        {besoins.map(b => <option key={b.id} value={b.id}>{b.titre}</option>)}
                      </select>
                    </div>
                    <div><label className="block text-xs text-slate-600 mb-1">Structure sanitaire</label>
                      <select value={selectedStructure} onChange={e => setSelectedStructure(e.target.value)} className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                        <option value="">-- Sélectionner --</option>
                        {structures.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                      </select>
                    </div>
                    <div><label className="block text-xs text-slate-600 mb-1">Axe politique (optionnel)</label>
                      <select value={selectedAxe} onChange={e => setSelectedAxe(e.target.value)} className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                        <option value="">-- Aucun --</option>
                        {axes.map(a => <option key={a.id} value={a.id}>{a.titre}</option>)}
                      </select>
                    </div>
                  </div>
                  <button onClick={() => selectedBesoin && selectedStructure && ajouterMut.mutate({ id: p.id, d: { propositionId: selectedBesoin, structureId: selectedStructure, axeId: selectedAxe||null } })}
                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Générer les 3 projets</button>
                </div>
              )}

              {expanded===p.id && p.projets?.length > 0 && (
                <div className="border-t border-slate-100 p-4">
                  <table className="w-full text-xs">
                    <thead><tr className="text-slate-500"><th className="text-left py-1 px-2">Projet</th><th className="text-left py-1 px-2">Type</th><th className="text-left py-1 px-2">Statut</th><th className="text-left py-1 px-2">Structure</th></tr></thead>
                    <tbody>
                      {p.projets.map(proj => (
                        <tr key={proj.id} className="border-t border-slate-50">
                          <td className="py-1.5 px-2 text-slate-700">{proj.nom}</td>
                          <td className="py-1.5 px-2"><span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${proj.typeProjet==='CABLAGE'?'bg-slate-100 text-slate-600':proj.typeProjet==='ACQUISITION'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'}`}>{proj.typeProjet||'—'}</span></td>
                          <td className="py-1.5 px-2 text-slate-500">{proj.statut}</td>
                          <td className="py-1.5 px-2 text-slate-400">{proj.structure?.nom}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
