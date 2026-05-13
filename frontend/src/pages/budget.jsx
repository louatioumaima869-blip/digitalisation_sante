import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBudgetProgramme, updateBudget, validerEnveloppeGlobale, getProgrammeById } from './services/module2Service';
const TC = { 'Câblage':'#3b82f6','Acquisition':'#f59e0b','Déploiement':'#8b5cf6' };
const TI = { 'Câblage':'🔌','Acquisition':'🛒','Déploiement':'🚀' };
export default function BudgetPage() {
  const { id } = useParams();
  const [prog, setProg] = useState(null); const [budgets, setB] = useState([]);
  const [loading, setL] = useState(true); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [editId, setEI] = useState(null); const [editForm, setEF] = useState({});
  const fetch = async () => { try {
     setL(true); 
     const [pR, bR] = await Promise.all([getProgrammeById(id), getBudgetProgramme(id)]); setProg(pR.data); setB(bR.data); 
    } catch { setErr('Erreur chargement'); } finally { setL(false); } };
  useEffect(() => { fetch(); }, [id]);
  const tp = budgets.reduce((s,b)=>s+Number(b.montant_propose||0),0);
  const tv = budgets.reduce((s,b)=>s+Number(b.montant_valide||0),0);
  const td = budgets.reduce((s,b)=>s+Number(b.montant_disponible||0),0);
  const tc = budgets.reduce((s,b)=>s+Number(b.montant_consomme||0),0);
  const saveEdit = async () => {
    if (Number(editForm.montant_disponible) > Number(editForm.montant_valide)) { setErr("Règle d'Or : Disponible ≤ Validé"); return; }
    try { await updateBudget(editId,{ montant_propose:Number(editForm.montant_propose), montant_valide:Number(editForm.montant_valide), montant_disponible:Number(editForm.montant_disponible) });
      setOk('Budget mis à jour'); setEI(null); fetch();
    } catch (e) { setErr(e.response?.data?.message||'Erreur'); }
  };
  const handleValider = async () => { if (!window.confirm("Valider l'enveloppe globale ?")) return; try { await validerEnveloppeGlobale(id); setOk('Enveloppe validée !'); fetch(); } catch (e) { setErr(e.response?.data?.message||'Erreur'); } };
  if (loading) return <p style={{ padding:24, textAlign:'center' }}>Chargement...</p>;
  return (
    <div style={s.container}>
      <Link to={`/programmes/${id}`} style={s.back}>← Retour</Link>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8, marginBottom:16 }}>
        <h1 style={s.title}>💰 Budget — {prog?.nom} ({prog?.annee})</h1>
        <button style={s.btnG} onClick={handleValider}>✓ Valider l'Enveloppe</button>
      </div>
      {err && <div style={s.err} onClick={()=>setErr('')}>{err} ✕</div>}
      {ok  && <div style={s.suc} onClick={()=>setOk('')}>{ok} ✕</div>}
      <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginBottom:24 }}>
        {[['Total Proposé',tp,'#1e293b'],['Total Validé',tv,'#3b82f6'],['Total Disponible',td,'#10b981'],['Total Consommé',tc,'#ef4444'],['Taux Conso',tv>0?Math.round((1-td/tv)*100)+'%':'0%','#f59e0b']].map(([l,v,c])=>(
          <div key={l} style={{ flex:'1 1 150px', background:'#fff', border:`2px solid ${c}`, borderRadius:12, padding:16 }}>
            <div style={{ fontSize:12, color:'#64748b', marginBottom:4 }}>{l}</div>
            <div style={{ fontSize:20, fontWeight:700, color:c }}>{typeof v==='number'?v.toLocaleString()+' DT':v}</div>
          </div>
        ))}
      </div>
      <div style={{ background:'#fffbeb', border:'1px solid #fcd34d', borderRadius:8, padding:12, marginBottom:16, fontSize:13 }}>
        📌 <b>Règle d'Or (UC-B2) :</b> Disponible ≤ Validé — <b>Indépendance budgétaire :</b> Le disponible non consommé ne se reporte pas automatiquement en N+1.
      </div>
      <div style={{ overflowX:'auto' }}>
        <table style={s.table}>
          <thead><tr style={s.thead}><th style={s.th}>Structure</th><th style={s.th}>Type</th><th style={s.th}>Statut</th><th style={s.th}>Proposé</th><th style={s.th}>Validé</th><th style={s.th}>Disponible</th><th style={s.th}>Consommé</th><th style={s.th}>Actions</th></tr></thead>
          <tbody>
            {budgets.map(b => (
              <tr key={b.projet_id} style={s.trow}>
                <td style={s.td}>{b.structure_sanitaire}</td>
                <td style={s.td}><span style={{ ...s.badge, background:TC[b.type_projet]||'#94a3b8' }}>{TI[b.type_projet]} {b.type_projet}</span></td>
                <td style={s.td}>{b.statut}</td>
                {editId===b.projet_id ? (
                  <><td style={s.td}><input type="number" value={editForm.montant_propose} onChange={e=>setEF({...editForm,montant_propose:e.target.value})} style={s.inp}/></td>
                    <td style={s.td}><input type="number" value={editForm.montant_valide} onChange={e=>setEF({...editForm,montant_valide:e.target.value})} style={s.inp}/></td>
                    <td style={s.td}><input type="number" value={editForm.montant_disponible} onChange={e=>setEF({...editForm,montant_disponible:e.target.value})} style={s.inp}/></td>
                    <td style={s.td}>{Number(b.montant_consomme||0).toLocaleString()} DT</td>
                    <td style={s.td}><button style={s.bG} onClick={saveEdit}>✓</button> <button style={s.bGr} onClick={()=>setEI(null)}>✕</button></td></>
                ) : (
                  <><td style={s.td}>{Number(b.montant_propose||0).toLocaleString()} DT</td>
                    <td style={s.td}>{Number(b.montant_valide||0).toLocaleString()} DT</td>
                    <td style={{ ...s.td, color:Number(b.montant_disponible)>Number(b.montant_valide)?'#dc2626':'inherit' }}>{Number(b.montant_disponible||0).toLocaleString()} DT {Number(b.montant_disponible)>Number(b.montant_valide)&&'⚠️'}</td>
                    <td style={s.td}>{Number(b.montant_consomme||0).toLocaleString()} DT</td>
                    <td style={s.td}><button style={s.bB} onClick={()=>{setEI(b.projet_id);setEF({montant_propose:b.montant_propose,montant_valide:b.montant_valide,montant_disponible:b.montant_disponible});}}>✏️</button></td></>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const s = {
  container:{ maxWidth:1200, margin:'0 auto', padding:'24px 16px' },
  back:{ color:'#2563eb', textDecoration:'none', fontSize:14 },
  title:{ fontSize:22, fontWeight:700, color:'#1e293b', margin:0 },
  btnG:{ background:'#10b981', color:'#fff', border:'none', padding:'9px 18px', borderRadius:8, cursor:'pointer', fontWeight:600 },
  err:{ background:'#fee2e2', color:'#dc2626', padding:12, borderRadius:8, marginBottom:12, cursor:'pointer' },
  suc:{ background:'#d1fae5', color:'#065f46', padding:12, borderRadius:8, marginBottom:12, cursor:'pointer' },
  table:{ width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:12, overflow:'hidden' },
  thead:{ background:'#1e293b' }, th:{ color:'#fff', padding:'12px 16px', textAlign:'left', fontSize:13, fontWeight:600 },
  trow:{ borderBottom:'1px solid #e2e8f0' }, td:{ padding:'12px 16px', fontSize:13, color:'#334155' },
  badge:{ color:'#fff', padding:'3px 10px', borderRadius:12, fontSize:12, fontWeight:600 },
  inp:{ width:100, padding:'5px 8px', border:'1px solid #cbd5e1', borderRadius:6, fontSize:13 },
  bB:{ background:'#2563eb', color:'#fff', border:'none', padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:12 },
  bG:{ background:'#10b981', color:'#fff', border:'none', padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:12, marginRight:4 },
  bGr:{ background:'#94a3b8', color:'#fff', border:'none', padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:12 },
};
