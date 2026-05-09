import { useState, useEffect } from 'react'
import api from '../pages/services/api'
import { useAuth } from '../context/AuthContext'

const TYPES = ['ministere','direction_regionale','hopital','csr','dispensaire']
const TYPE_LABEL = { ministere:'Ministere', direction_regionale:'Direction Regionale', hopital:'Hopital', csr:'CSR', dispensaire:'Dispensaire' }
const TYPE_COLOR = { ministere:{bg:'#fef3c7',c:'#92400e'}, direction_regionale:{bg:'#dbeafe',c:'#1e40af'}, hopital:{bg:'#dcfce7',c:'#166534'}, csr:{bg:'#f5f3ff',c:'#7c3aed'}, dispensaire:{bg:'#fff7ed',c:'#9a3412'} }
const STATUT_COLOR = { couvert:{bg:'#dcfce7',c:'#166534'}, non_couvert:{bg:'#fef2f2',c:'#dc2626'} }
const EMPTY = { codeStructure:'', libelle:'', parent:'', type:'hopital', statut:'non_couvert', zoneGeographique:'', gouvernorat:'', capaciteLits:0, telephone:'', adresse:'' }

export default function SanitaryEntities() {
  const { user } = useAuth()
  const [entities, setEntities] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  const [search, setSearch] = useState('')

  const fetchData = () => {
    let url = '/sanitary?'
    if (filterType) url += 'type=' + filterType + '&'
    if (filterStatut) url += 'statut=' + filterStatut
    api.get(url).then(r => setEntities(r.data))
  }
  useEffect(() => { fetchData() }, [filterType, filterStatut])

  const filtered = entities.filter(e =>
    e.libelle.toLowerCase().includes(search.toLowerCase()) ||
    e.codeStructure.toLowerCase().includes(search.toLowerCase()) ||
    (e.gouvernorat||'').toLowerCase().includes(search.toLowerCase())
  )

  const parents = entities.filter(e => ['ministere','direction_regionale','hopital'].includes(e.type))

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    try {
      const payload = { ...form, parent: form.parent || null, capaciteLits: Number(form.capaciteLits) || 0 }
      if (editId) await api.put('/sanitary/' + editId, payload)
      else        await api.post('/sanitary', payload)
      setForm(EMPTY); setEditId(null); setShowForm(false); fetchData()
    } catch (err) { setError(err.response?.data?.message || 'Erreur') }
  }

  const handleEdit = (e) => {
    setForm({ codeStructure:e.codeStructure, libelle:e.libelle, parent:e.parent?._id||'', type:e.type, statut:e.statut, zoneGeographique:e.zoneGeographique, gouvernorat:e.gouvernorat||'', capaciteLits:e.capaciteLits||0, telephone:e.telephone||'', adresse:e.adresse||'' })
    setEditId(e._id); setShowForm(true); setError('')
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette entite ?')) return
    try { await api.delete('/sanitary/' + id); fetchData() }
    catch (err) { alert(err.response?.data?.message || 'Erreur') }
  }

  const toggleStatut = async (e) => {
    if (user.role !== 'admin') return
    const newStatut = e.statut === 'couvert' ? 'non_couvert' : 'couvert'
    try { await api.put('/sanitary/' + e._id, { statut: newStatut }); fetchData() }
    catch (err) { alert(err.response?.data?.message || 'Erreur') }
  }

  const inp = { padding:'9px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, width:'100%', outline:'none' }

  return (
    <div style={{ padding:'1.5rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:8 }}>
        <h2 style={{ fontSize:20, fontWeight:700, color:'#0f172a' }}>Referentiel Sanitaire</h2>
        {user.role === 'admin' && (
          <button onClick={()=>{setShowForm(!showForm);setEditId(null);setForm(EMPTY);setError('')}}
            style={{ padding:'8px 18px', borderRadius:8, border:'none', background:'#0891b2', color:'#fff', fontWeight:600, cursor:'pointer', fontSize:13 }}>
            {showForm ? 'Fermer' : '+ Nouvelle structure'}
          </button>
        )}
      </div>

      {showForm && user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background:'#f0fdff', border:'1px solid #a5f3fc', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
          <h3 style={{ fontSize:14, fontWeight:700, marginBottom:12, color:'#0f172a' }}>{editId ? 'Modifier la structure' : 'Nouvelle structure sanitaire'}</h3>
          {error && <p style={{ color:'#dc2626', fontSize:13, background:'#fef2f2', padding:'8px 12px', borderRadius:8, marginBottom:10 }}>{error}</p>}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Code Structure *</label><input placeholder="ex: HOP-001" value={form.codeStructure} onChange={e=>setForm({...form,codeStructure:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Libelle *</label><input placeholder="Nom de la structure" value={form.libelle} onChange={e=>setForm({...form,libelle:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Type *</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} required style={inp}>
                {TYPES.map(t=><option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Structure parente</label>
              <select value={form.parent} onChange={e=>setForm({...form,parent:e.target.value})} style={inp}>
                <option value="">-- Racine --</option>
                {parents.map(p=><option key={p._id} value={p._id}>{p.libelle}</option>)}
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Zone Geographique *</label><input placeholder="ex: Grand Tunis" value={form.zoneGeographique} onChange={e=>setForm({...form,zoneGeographique:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Gouvernorat</label><input placeholder="ex: Tunis" value={form.gouvernorat} onChange={e=>setForm({...form,gouvernorat:e.target.value})} style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Statut</label>
              <select value={form.statut} onChange={e=>setForm({...form,statut:e.target.value})} style={inp}>
                <option value="couvert">Couvert</option>
                <option value="non_couvert">Non couvert</option>
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Capacite lits</label><input type="number" min="0" value={form.capaciteLits} onChange={e=>setForm({...form,capaciteLits:e.target.value})} style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Telephone</label><input placeholder="+216 XX XXX XXX" value={form.telephone} onChange={e=>setForm({...form,telephone:e.target.value})} style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Adresse</label><input placeholder="Adresse complete" value={form.adresse} onChange={e=>setForm({...form,adresse:e.target.value})} style={inp} /></div>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <button type="submit" style={{ padding:'9px 22px', borderRadius:8, border:'none', background:'#0891b2', color:'#fff', fontWeight:600, cursor:'pointer' }}>{editId ? 'Enregistrer' : 'Creer'}</button>
            <button type="button" onClick={()=>{setShowForm(false);setEditId(null);setForm(EMPTY)}} style={{ padding:'9px 16px', borderRadius:8, border:'1px solid #e2e8f0', background:'#fff', cursor:'pointer' }}>Annuler</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', gap:10, marginBottom:'1rem', flexWrap:'wrap' }}>
        <input placeholder="Rechercher structure..." value={search} onChange={e=>setSearch(e.target.value)}
          style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, flex:1, minWidth:180, outline:'none' }} />
        <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, outline:'none' }}>
          <option value="">Tous les types</option>
          {TYPES.map(t=><option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
        </select>
        <select value={filterStatut} onChange={e=>setFilterStatut(e.target.value)} style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, outline:'none' }}>
          <option value="">Tous les statuts</option>
          <option value="couvert">Couvert</option>
          <option value="non_couvert">Non couvert</option>
        </select>
        <span style={{ fontSize:13, color:'#64748b', alignSelf:'center' }}>{filtered.length} structure(s)</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:14 }}>
        {filtered.map(e => {
          const tc = TYPE_COLOR[e.type] || {bg:'#f8fafc',c:'#475569'}
          const sc = STATUT_COLOR[e.statut] || {bg:'#f8fafc',c:'#475569'}
          return (
            <div key={e._id} style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1rem', borderLeft:'4px solid ' + tc.c }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <code style={{ fontSize:11, background:tc.bg, color:tc.c, padding:'2px 8px', borderRadius:6, fontWeight:600 }}>{e.codeStructure}</code>
                <button onClick={()=>toggleStatut(e)} title={user.role==='admin'?'Cliquer pour changer statut':''}
                  style={{ fontSize:11, padding:'2px 10px', borderRadius:20, fontWeight:600, background:sc.bg, color:sc.c, border:'none', cursor: user.role==='admin' ? 'pointer' : 'default' }}>
                  {e.statut === 'couvert' ? '✓ Couvert' : '✕ Non couvert'}
                </button>
              </div>
              <p style={{ fontWeight:700, fontSize:14, color:'#0f172a', marginBottom:4 }}>{e.libelle}</p>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:6 }}>
                <span style={{ fontSize:11, padding:'2px 8px', borderRadius:20, background:tc.bg, color:tc.c }}>{TYPE_LABEL[e.type]}</span>
                {e.gouvernorat && <span style={{ fontSize:11, color:'#94a3b8' }}>📍 {e.gouvernorat}</span>}
              </div>
              <p style={{ fontSize:12, color:'#64748b', marginBottom:4 }}>Zone: {e.zoneGeographique}</p>
              {e.parent && <p style={{ fontSize:12, color:'#94a3b8', marginBottom:4 }}>Parent: {e.parent.libelle}</p>}
              {e.capaciteLits > 0 && <p style={{ fontSize:12, color:'#94a3b8', marginBottom:4 }}>🛏 {e.capaciteLits} lits</p>}
              {e.telephone && <p style={{ fontSize:12, color:'#94a3b8', marginBottom:4 }}>📞 {e.telephone}</p>}
              {user.role === 'admin' && (
                <div style={{ display:'flex', gap:6, marginTop:8 }}>
                  <button onClick={()=>handleEdit(e)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #e2e8f0', cursor:'pointer', fontSize:12 }}>Modifier</button>
                  <button onClick={()=>handleDelete(e._id)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #fecaca', color:'#dc2626', background:'#fef2f2', cursor:'pointer', fontSize:12 }}>Supprimer</button>
                </div>
              )}
            </div>
          )
        })}
        {filtered.length === 0 && <p style={{ color:'#94a3b8', gridColumn:'1/-1', textAlign:'center', padding:'2rem' }}>Aucune structure</p>}
      </div>
    </div>
  )
}
