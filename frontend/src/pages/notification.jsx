import { useState, useEffect } from 'react';
import { getNotifications, marquerCommeLue, marquerToutesCommeLues, supprimerNotification } from './services/module2Service';
const TC = { VERROU_LEVE:{icon:'✅',color:'#10b981',bg:'#d1fae5'}, VERROU_BLOQUE:{icon:'🔒',color:'#ef4444',bg:'#fee2e2'}, BUDGET_DEPASSE:{icon:'⚠️',color:'#f59e0b',bg:'#fef3c7'}, PROGRAMME_VALIDE:{icon:'📋',color:'#3b82f6',bg:'#eff6ff'}, PROJET_REPORTE:{icon:'📦',color:'#8b5cf6',bg:'#f5f3ff'}, PROJET_ABANDONNE:{icon:'❌',color:'#6b7280',bg:'#f1f5f9'}, BUDGET_VALIDE:{icon:'💰',color:'#10b981',bg:'#d1fae5'}, PARENT_REOUVERT:{icon:'🚨',color:'#dc2626',bg:'#fee2e2'} };
const tRel = (d) => { const diff=Date.now()-new Date(d).getTime(); const m=Math.floor(diff/60000),h=Math.floor(diff/3600000),j=Math.floor(diff/86400000); if(m<1)return "À l'instant"; if(m<60)return `Il y a ${m} min`; if(h<24)return `Il y a ${h}h`; return `Il y a ${j}j`; };
export default function NotificationsPage() {
  const [notifs,setN]=useState([]); const [filtre,setF]=useState('tout'); const [loading,setL]=useState(true);
  const [err,setErr]=useState(''); const [ok,setOk]=useState('');
  const fetchN = async () => { try { setL(true); const r=await getNotifications(filtre==='nonLues'); setN(r.data); } catch { setErr('Erreur chargement'); } finally { setL(false); } };
  useEffect(()=>{ fetchN(); },[filtre]);
  const handleLire = async (id) => { try { await marquerCommeLue(id); setN(prev=>prev.map(n=>n.notification_id===id?{...n,lu:true}:n)); } catch { setErr('Erreur'); } };
  const handleToutLire = async () => { try { await marquerToutesCommeLues(); setN(prev=>prev.map(n=>({...n,lu:true}))); setOk('Toutes lues'); } catch { setErr('Erreur'); } };
  const handleSupprimer = async (id) => { try { await supprimerNotification(id); setN(prev=>prev.filter(n=>n.notification_id!==id)); } catch { setErr('Erreur'); } };
  const nlc=notifs.filter(n=>!n.lu).length;
  return (
    <div style={s.container}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
        <div><h1 style={s.title}>🔔 Notifications</h1>{nlc>0&&<span style={s.badge}>{nlc} non lue{nlc>1?'s':''}</span>}</div>
        <div>{nlc>0&&<button style={s.btnO} onClick={handleToutLire}>✓ Tout marquer comme lu</button>}</div>
      </div>
      {err&&<div style={s.err} onClick={()=>setErr('')}>{err} ✕</div>}
      {ok&&<div style={s.suc} onClick={()=>setOk('')}>{ok} ✕</div>}
      <div style={{ display:'flex', marginBottom:20, background:'#f1f5f9', borderRadius:10, padding:4 }}>
        {['tout','nonLues'].map(f=>(
          <button key={f} style={{ flex:1, padding:'8px 16px', border:'none', background:filtre===f?'#fff':'transparent', cursor:'pointer', fontSize:13, color:filtre===f?'#2563eb':'#64748b', borderRadius:8, fontWeight:filtre===f?700:400 }} onClick={()=>setF(f)}>
            {f==='tout'?`Toutes (${notifs.length})`:`Non lues (${nlc})`}
          </button>
        ))}
      </div>
      {loading?<p style={{textAlign:'center',color:'#64748b',padding:40}}>Chargement...</p>:
       notifs.length===0?<div style={{textAlign:'center',padding:60}}><div style={{fontSize:48,marginBottom:12}}>🔕</div><p style={{color:'#94a3b8'}}>Aucune notification</p></div>:
       <div style={{display:'flex',flexDirection:'column',gap:10}}>
         {notifs.map(n=>{const cfg=TC[n.type]||{icon:'📢',color:'#64748b',bg:'#f1f5f9'}; return (
           <div key={n.notification_id} style={{display:'flex',gap:14,padding:16,borderRadius:12,border:'1px solid #e2e8f0',alignItems:'flex-start',background:n.lu?'#fff':cfg.bg,borderLeft:`4px solid ${cfg.color}`,opacity:n.lu?0.75:1}}>
             <div style={{fontSize:24,flexShrink:0}}>{cfg.icon}</div>
             <div style={{flex:1,minWidth:0}}>
               <div style={{fontWeight:700,color:'#1e293b',fontSize:14,marginBottom:4}}>{n.titre}</div>
               <div style={{color:'#475569',fontSize:13,lineHeight:1.5,marginBottom:8}}>{n.message}</div>
               <div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
                 <span style={{...s.pill,background:cfg.color}}>{n.type.replace(/_/g,' ')}</span>
                 {n.entite&&<span style={s.epill}>{n.entite} #{n.entite_id}</span>}
                 <span style={{color:'#94a3b8',fontSize:11}}>{tRel(n.date_creation)}</span>
               </div>
             </div>
             <div style={{display:'flex',gap:4,flexShrink:0}}>
               {!n.lu&&<button style={s.bG} onClick={()=>handleLire(n.notification_id)} title="Marquer comme lu">✓</button>}
               <button style={s.bGr} onClick={()=>handleSupprimer(n.notification_id)} title="Supprimer">✕</button>
             </div>
           </div>
         );})}
       </div>}
    </div>
  );
}
const s = {
  container:{maxWidth:800,margin:'0 auto',padding:'24px 16px'},
  title:{fontSize:24,fontWeight:700,color:'#1e293b',margin:0},
  badge:{background:'#ef4444',color:'#fff',padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:700,marginLeft:8},
  btnO:{background:'transparent',color:'#2563eb',border:'1px solid #2563eb',padding:'7px 14px',borderRadius:8,cursor:'pointer',fontWeight:600,fontSize:13},
  err:{background:'#fee2e2',color:'#dc2626',padding:12,borderRadius:8,marginBottom:12,cursor:'pointer'},
  suc:{background:'#d1fae5',color:'#065f46',padding:12,borderRadius:8,marginBottom:12,cursor:'pointer'},
  pill:{color:'#fff',padding:'2px 8px',borderRadius:10,fontSize:10,fontWeight:700},
  epill:{background:'#f1f5f9',color:'#64748b',padding:'2px 8px',borderRadius:10,fontSize:10},
  bG:{background:'#10b981',color:'#fff',border:'none',width:28,height:28,borderRadius:8,cursor:'pointer',fontWeight:700,fontSize:14},
  bGr:{background:'#f1f5f9',color:'#94a3b8',border:'none',width:28,height:28,borderRadius:8,cursor:'pointer',fontWeight:700,fontSize:14},
};
