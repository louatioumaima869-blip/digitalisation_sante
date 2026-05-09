import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDependances, getChaineCritique, creerDependance, supprimerDependance, getProjetsByProgramme } from './services/module2Service';
const CM = { rouge:'#ef4444', orange:'#f59e0b', vert:'#10b981' };
const TI = { 'Câblage':'🔌','Acquisition':'🛒','Déploiement':'🚀' };
export default function DependancesPage() {
  const { id } = useParams();
  const [projets,setProj]=useState([]); const [deps,setDeps]=useState([]); const [chaine,setChaine]=useState([]);
  const [loading,setL]=useState(true); const [err,setErr]=useState(''); const [ok,setOk]=useState('');
  const [tab,setTab]=useState('chaine'); const [form,setForm]=useState({ projet_enfant_id:'', projet_parent_id:'', type_dependance:'Contraignant' });
  const [motifs,setMotifs]=useState({}); const [showSupp,setShowSupp]=useState(null);
  const fetchAll = async () => { try { setL(true); const [prR,dR,cR]=await Promise.all([getProjetsByProgramme(id),getDependances(id),getChaineCritique(id)]); setProj(prR.data); setDeps(dR.data); setChaine(cR.data); } catch { setErr('Erreur chargement'); } finally { setL(false); } };
  useEffect(()=>{ fetchAll(); },[id]);
  const handleCreer = async (e) => { e.preventDefault(); try { await creerDependance({ projet_enfant_id:parseInt(form.projet_enfant_id), projet_parent_id:parseInt(form.projet_parent_id), type_dependance:form.type_dependance }); setOk('Dépendance créée (verrou FS enregistré)'); setForm({projet_enfant_id:'',projet_parent_id:'',type_dependance:'Contraignant'}); fetchAll(); } catch (e) { setErr(e.response?.data?.message||'Erreur'); } };
  const handleSupprimer = async (depId) => { if (!motifs[depId]) { setErr('Motif obligatoire (UC-B4 A2)'); return; } try { await supprimerDependance(depId, motifs[depId]); setOk('Dépendance supprimée'); setShowSupp(null); fetchAll(); } catch (e) { setErr(e.response?.data?.message||'Erreur'); } };
  const nbR=chaine.filter(p=>p.couleur==='rouge').length; const nbO=chaine.filter(p=>p.couleur==='orange').length;
  if (loading) return <p style={{padding:24,textAlign:'center'}}>Chargement...</p>;
  return (
    <div style={s.container}>
      <Link to={`/programmes/${id}`} style={s.back}>← Retour</Link>
      <h1 style={s.title}>🔗 Dépendances & Chaîne Critique</h1>
      {err&&<div style={s.err} onClick={()=>setErr('')}>{err} ✕</div>}
      {ok&&<div style={s.suc} onClick={()=>setOk('')}>{ok} ✕</div>}
      <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:8, padding:12, marginBottom:16, fontSize:13 }}>
        📌 <b>UC-B4/B5/B6 :</b> Règle Finish-to-Start — Le projet Enfant ne peut démarrer que si le Parent est <b>Terminé/Clôturé</b>. Les dépendances circulaires sont détectées automatiquement.
      </div>
      <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginBottom:24 }}>
        {[[nbR,'🔴 Bloqués','#ef4444'],[nbO,'🟠 En Attente','#f59e0b'],[chaine.filter(p=>p.couleur==='vert').length,'🟢 Dans les temps','#10b981'],[deps.length,'🔗 Liens FS','#6b7280']].map(([v,l,c])=>(
          <div key={l} style={{ flex:'1 1 140px', background:'#fff', border:`2px solid ${c}`, borderRadius:12, padding:16 }}>
            <div style={{ fontSize:28, fontWeight:700, color:c }}>{v}</div>
            <div style={{ fontSize:12, color:'#64748b' }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={s.tabs}>
        {['chaine','deps','creer'].map(t=><button key={t} style={{...s.tab,...(tab===t?s.tabA:{})}} onClick={()=>setTab(t)}>{t==='chaine'?'Chaîne Critique':t==='deps'?`Dépendances (${deps.length})`:'+ Nouvelle Dépendance'}</button>)}
      </div>
      {tab==='chaine' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:12 }}>
          {chaine.length===0?<p style={{color:'#94a3b8',textAlign:'center',padding:40}}>Aucun projet.</p>:chaine.map(p=>(
            <div key={p.projet_id} style={{ background:'#fff', borderRadius:10, padding:14, boxShadow:'0 2px 6px rgba(0,0,0,0.05)', borderLeft:`4px solid ${CM[p.couleur]}` }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
                <span>{TI[p.type_projet]}</span><span style={{ flex:1, fontWeight:700 }}>{p.type_projet}</span>
                <span style={{ width:10, height:10, borderRadius:'50%', background:CM[p.couleur], display:'inline-block' }}/>
              </div>
              <div style={{ fontSize:12, color:'#64748b', marginBottom:4 }}>{p.structure_sanitaire}</div>
              <div style={{ fontSize:12, fontWeight:600 }}>{p.statut}</div>
              {p.alerte&&<div style={{ fontSize:11, marginTop:8, padding:'4px 8px', borderRadius:6, border:`1px solid ${CM[p.couleur]}`, color:CM[p.couleur] }}>{p.alerte}</div>}
            </div>
          ))}
        </div>
      )}
      {tab==='deps' && (
        <div style={{ overflowX:'auto' }}>
          <table style={s.table}>
            <thead><tr style={s.thead}><th style={s.th}>Enfant</th><th style={s.th}>→FS</th><th style={s.th}>Parent (Prérequis)</th><th style={s.th}>Type</th><th style={s.th}>Statut Parent</th><th style={s.th}>Actions</th></tr></thead>
            <tbody>
              {deps.map(d=>(
                <tr key={d.dependance_id} style={s.trow}>
                  <td style={s.td}>{TI[d.type_enfant]} {d.type_enfant}<br/><small style={{color:'#64748b'}}>{d.structure_enfant}</small></td>
                  <td style={s.td}>⟵</td>
                  <td style={s.td}>{TI[d.type_parent]} {d.type_parent}<br/><small style={{color:'#64748b'}}>{d.structure_parent}</small></td>
                  <td style={s.td}><span style={{ ...s.badge, background:d.type_dependance==='Contraignant'?'#ef4444':'#64748b' }}>{d.type_dependance}</span></td>
                  <td style={s.td}>{d.statut_parent}</td>
                  <td style={s.td}>{showSupp===d.dependance_id?(
                    <div style={{display:'flex',gap:4}}>
                      <input type="text" placeholder="Motif obligatoire..." value={motifs[d.dependance_id]||''} onChange={e=>setMotifs({...motifs,[d.dependance_id]:e.target.value})} style={{width:150,padding:'5px 8px',border:'1px solid #cbd5e1',borderRadius:6,fontSize:12}}/>
                      <button style={s.bR} onClick={()=>handleSupprimer(d.dependance_id)}>OK</button>
                      <button style={s.bGr} onClick={()=>setShowSupp(null)}>✕</button>
                    </div>
                  ):<button style={s.bR} onClick={()=>setShowSupp(d.dependance_id)}>Supprimer</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab==='creer' && (
        <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:24, maxWidth:700 }}>
          <h3 style={{marginBottom:16}}>Créer un lien Finish-to-Start (UC-B4)</h3>
          <form onSubmit={handleCreer} style={{display:'flex',flexDirection:'column',gap:16}}>
            {[['Projet Enfant (dépend de)','projet_enfant_id'],['Projet Parent (prérequis)','projet_parent_id']].map(([label,field])=>(
              <div key={field} style={{display:'flex',flexDirection:'column',gap:6}}>
                <label style={{fontSize:13,fontWeight:600,color:'#334155'}}>{label}</label>
                <select value={form[field]} onChange={e=>setForm({...form,[field]:e.target.value})} style={s.sel} required>
                  <option value="">-- Sélectionner --</option>
                  {projets.map(p=><option key={p.projet_id} value={p.projet_id}>{TI[p.type_projet]} {p.type_projet} — {p.structure_sanitaire}</option>)}
                </select>
              </div>
            ))}
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              <label style={{fontSize:13,fontWeight:600,color:'#334155'}}>Type de Verrou</label>
              <select value={form.type_dependance} onChange={e=>setForm({...form,type_dependance:e.target.value})} style={s.sel}>
                <option value="Contraignant">Contraignant (Bloquant)</option>
                <option value="Informatif">Informatif (Alerte uniquement)</option>
              </select>
            </div>
            <button type="submit" style={{...s.bB,width:'fit-content',padding:'10px 20px'}}>🔗 Créer le Lien FS</button>
          </form>
        </div>
      )}
    </div>
  );
}
const s = {
  container:{maxWidth:1200,margin:'0 auto',padding:'24px 16px'},
  back:{color:'#2563eb',textDecoration:'none',fontSize:14},
  title:{fontSize:22,fontWeight:700,color:'#1e293b',marginTop:8},
  err:{background:'#fee2e2',color:'#dc2626',padding:12,borderRadius:8,marginBottom:12,cursor:'pointer'},
  suc:{background:'#d1fae5',color:'#065f46',padding:12,borderRadius:8,marginBottom:12,cursor:'pointer'},
  tabs:{display:'flex',borderBottom:'2px solid #e2e8f0',marginBottom:20},
  tab:{padding:'10px 20px',border:'none',background:'transparent',cursor:'pointer',fontSize:14,color:'#64748b'},
  tabA:{color:'#2563eb',borderBottom:'2px solid #2563eb',marginBottom:-2,fontWeight:700},
  table:{width:'100%',borderCollapse:'collapse',background:'#fff',borderRadius:12,overflow:'hidden'},
  thead:{background:'#1e293b'},th:{color:'#fff',padding:'12px 16px',textAlign:'left',fontSize:13,fontWeight:600},
  trow:{borderBottom:'1px solid #e2e8f0'},td:{padding:'12px 16px',fontSize:13,color:'#334155'},
  badge:{color:'#fff',padding:'3px 8px',borderRadius:12,fontSize:11,fontWeight:600},
  sel:{padding:'9px 13px',border:'1px solid #cbd5e1',borderRadius:8,fontSize:14},
  bB:{background:'#2563eb',color:'#fff',border:'none',padding:'4px 10px',borderRadius:6,cursor:'pointer',fontSize:12},
  bR:{background:'#ef4444',color:'#fff',border:'none',padding:'4px 10px',borderRadius:6,cursor:'pointer',fontSize:12,marginRight:4},
  bGr:{background:'#94a3b8',color:'#fff',border:'none',padding:'4px 10px',borderRadius:6,cursor:'pointer',fontSize:12},
};
