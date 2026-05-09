import { useState, useEffect } from 'react'
import api from '../pages/services/api'

const TYPE_LABEL = { direction_regionale:'Directions Regionales', hopital:'Hopitaux', csr:'Centres de Sante (CSR)', dispensaire:'Dispensaires' }
const TYPE_COLOR = { direction_regionale:'#1d4ed8', hopital:'#15803d', csr:'#7c3aed', dispensaire:'#b45309' }

export default function ICSIndicateur() {
  const [ics, setIcs] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/sanitary/ics').then(r => { setIcs(r.data); setLoading(false) })
  }, [])

  if (loading) return <div style={{ padding:'2rem', textAlign:'center', color:'#94a3b8' }}>Chargement...</div>
  if (!ics)    return <div style={{ padding:'2rem', textAlign:'center', color:'#94a3b8' }}>Erreur de chargement</div>

  const niveau = ics.ics >= 75 ? { label:'Bon', color:'#15803d', bg:'#dcfce7' }
               : ics.ics >= 50 ? { label:'Moyen', color:'#b45309', bg:'#fef9c3' }
               : { label:'Insuffisant', color:'#dc2626', bg:'#fef2f2' }

  return (
    <div style={{ padding:'1.5rem', maxWidth:860 }}>
      <h2 style={{ fontSize:20, fontWeight:700, color:'#0f172a', marginBottom:4 }}>Indicateur ICS</h2>
      <p style={{ fontSize:14, color:'#64748b', marginBottom:'1.5rem' }}>Indice de Couverture Sanitaire — ICS = (structures couvertes / total) × 100</p>

      {/* Score principal */}
      <div style={{ background:'linear-gradient(135deg,#0f172a,#1e3a5f)', borderRadius:16, padding:'1.5rem 2rem', marginBottom:'1.5rem', color:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <p style={{ fontSize:13, opacity:.7, marginBottom:4 }}>ICS Global</p>
          <p style={{ fontSize:52, fontWeight:800, lineHeight:1, marginBottom:6 }}>{ics.ics}<span style={{ fontSize:24 }}>%</span></p>
          <span style={{ fontSize:12, fontWeight:600, padding:'3px 12px', borderRadius:20, background:niveau.bg, color:niveau.color }}>{niveau.label}</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {[
            { label:'Total structures', value:ics.total },
            { label:'Couvertes', value:ics.couvertes },
            { label:'Non couvertes', value:ics.nonCouvertes },
            { label:'Taux global', value:ics.ics + '%' }
          ].map(s => (
            <div key={s.label} style={{ background:'rgba(255,255,255,.1)', borderRadius:10, padding:'10px 14px' }}>
              <p style={{ fontSize:11, opacity:.7, marginBottom:2 }}>{s.label}</p>
              <p style={{ fontSize:22, fontWeight:700 }}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Barre de progression globale */}
      <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
          <span style={{ fontSize:14, fontWeight:600, color:'#0f172a' }}>Progression globale</span>
          <span style={{ fontSize:14, fontWeight:700, color: ics.ics>=75?'#15803d':ics.ics>=50?'#b45309':'#dc2626' }}>{ics.ics}%</span>
        </div>
        <div style={{ background:'#f1f5f9', borderRadius:20, height:14, overflow:'hidden' }}>
          <div style={{ height:'100%', borderRadius:20, width:ics.ics+'%', transition:'width 1s ease',
            background: ics.ics>=75 ? 'linear-gradient(90deg,#22c55e,#16a34a)' : ics.ics>=50 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#f87171,#dc2626)' }} />
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:6, fontSize:11, color:'#94a3b8' }}>
          <span>0%</span><span style={{ color:'#64748b', fontWeight:500 }}>Objectif: 80%</span><span>100%</span>
        </div>
        {ics.ics < 80 && (
          <div style={{ marginTop:10, background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:'8px 12px', fontSize:12, color:'#92400e' }}>
            Manque <strong>{Math.round((80 - ics.ics) / 100 * ics.total)}</strong> structures supplementaires a couvrir pour atteindre l objectif de 80%.
          </div>
        )}
      </div>

      {/* Couverture par type */}
      <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', marginBottom:14 }}>Couverture par type de structure</h3>
        <div style={{ display:'grid', gap:12 }}>
          {ics.byType?.map(t => {
            const pct = t.total > 0 ? Math.round(t.couvert / t.total * 100) : 0
            const color = TYPE_COLOR[t._id] || '#475569'
            return (
              <div key={t._id}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:10, height:10, borderRadius:2, background:color }} />
                    <span style={{ fontSize:13, fontWeight:500, color:'#0f172a' }}>{TYPE_LABEL[t._id] || t._id}</span>
                  </div>
                  <div style={{ fontSize:13, color:'#64748b' }}>
                    <strong style={{ color }}>{t.couvert}</strong>/{t.total} — <strong>{pct}%</strong>
                  </div>
                </div>
                <div style={{ background:'#f1f5f9', borderRadius:20, height:8, overflow:'hidden' }}>
                  <div style={{ height:'100%', borderRadius:20, background:color, width:pct+'%', transition:'width 0.8s' }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Couverture par gouvernorat */}
      {ics.byGouvernorat?.length > 0 && (
        <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.25rem' }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', marginBottom:14 }}>Couverture par gouvernorat</h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:10 }}>
            {ics.byGouvernorat.map(g => {
              const pct = g.total > 0 ? Math.round(g.couvert / g.total * 100) : 0
              return (
                <div key={g._id} style={{ background:'#f8fafc', borderRadius:10, padding:'10px 14px', border:'1px solid #e2e8f0' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'#0f172a' }}>{g._id}</span>
                    <span style={{ fontSize:13, fontWeight:700, color: pct>=70?'#15803d':pct>=40?'#b45309':'#dc2626' }}>{pct}%</span>
                  </div>
                  <div style={{ background:'#e2e8f0', borderRadius:20, height:6, overflow:'hidden', marginBottom:4 }}>
                    <div style={{ height:'100%', borderRadius:20, background: pct>=70?'#22c55e':pct>=40?'#f59e0b':'#f87171', width:pct+'%', transition:'width 0.8s' }} />
                  </div>
                  <p style={{ fontSize:11, color:'#94a3b8' }}>{g.couvert}/{g.total} structures</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
