import { useState, useEffect } from 'react'
import api from '../pages/services/api'
import { useAuth } from '../context/AuthContext'

const TYPES = ['gestion_patient','laboratoire','pharmacie','imagerie','administratif','autre']
const EMPTY = { codeLogiciel:'', nom:'', version:'', editeur:'', description:'', statut:'actif', typeLogiciel:'autre', dateAcquisition:'' }

const Badge = ({ v, map }) => {
  const s = map[v] || { bg:'#f1f5f9', c:'#475569' }
  return <span style={{ fontSize:11, padding:'2px 8px', borderRadius:20, fontWeight:500, background:s.bg, color:s.c }}>{v?.replace('_',' ')}</span>
}

const STATUT_MAP = { actif:{ bg:'#dcfce7', c:'#166534' }, inactif:{ bg:'#f1f5f9', c:'#475569' } }

export default function Logiciels() {
  const { user } = useAuth()
  const [logiciels, setLogiciels] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')

  const fetchData = () => {
    let url = '/logiciels?'
    if (filterStatut) url += 'statut=' + filterStatut
    api.get(url).then(r => setLogiciels(r.data))
  }
  useEffect(() => { fetchData() }, [filterStatut])

  const filtered = logiciels.filter(l =>
    l.nom.toLowerCase().includes(search.toLowerCase()) ||
    l.codeLogiciel.toLowerCase().includes(search.toLowerCase()) ||
    l.editeur.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    try {
      if (editId) await api.put('/logiciels/' + editId, form)
      else        await api.post('/logiciels', form)
      setForm(EMPTY); setEditId(null); setShowForm(false); fetchData()
    } catch (err) { setError(err.response?.data?.message || 'Erreur') }
  }

  const handleEdit = (l) => {
    setForm({ codeLogiciel:l.codeLogiciel, nom:l.nom, version:l.version, editeur:l.editeur, description:l.description||'', statut:l.statut, typeLogiciel:l.typeLogiciel||'autre', dateAcquisition:l.dateAcquisition?.split('T')[0]||'' })
    setEditId(l._id); setShowForm(true); setError('')
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce logiciel ?')) return
    try { await api.delete('/logiciels/' + id); fetchData() }
    catch (err) { alert(err.response?.data?.message || 'Erreur') }
  }

  const inp = { padding:'9px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, width:'100%', outline:'none' }

  return (
    <div style={{ padding:'1.5rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:8 }}>
        <h2 style={{ fontSize:20, fontWeight:700, color:'#0f172a' }}>Referentiel Logiciels</h2>
        {user.role === 'admin' && (
          <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(EMPTY); setError('') }}
            style={{ padding:'8px 18px', borderRadius:8, border:'none', background:'#2563eb', color:'#fff', fontWeight:600, cursor:'pointer', fontSize:13 }}>
            {showForm ? 'Fermer' : '+ Nouveau logiciel'}
          </button>
        )}
      </div>

      {showForm && user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
          <h3 style={{ fontSize:14, fontWeight:700, marginBottom:12, color:'#0f172a' }}>{editId ? 'Modifier le logiciel' : 'Nouveau logiciel'}</h3>
          {error && <p style={{ color:'#dc2626', fontSize:13, background:'#fef2f2', padding:'8px 12px', borderRadius:8, marginBottom:10 }}>{error}</p>}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Code Logiciel *</label><input placeholder="ex: DOSMED" value={form.codeLogiciel} onChange={e=>setForm({...form,codeLogiciel:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Nom *</label><input placeholder="Nom complet" value={form.nom} onChange={e=>setForm({...form,nom:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Version *</label><input placeholder="ex: 3.2.1" value={form.version} onChange={e=>setForm({...form,version:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Editeur *</label><input placeholder="Nom editeur" value={form.editeur} onChange={e=>setForm({...form,editeur:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Type</label>
              <select value={form.typeLogiciel} onChange={e=>setForm({...form,typeLogiciel:e.target.value})} style={inp}>
                {TYPES.map(t => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Statut</label>
              <select value={form.statut} onChange={e=>setForm({...form,statut:e.target.value})} style={inp}>
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Date acquisition</label><input type="date" value={form.dateAcquisition} onChange={e=>setForm({...form,dateAcquisition:e.target.value})} style={inp} /></div>
          </div>
          <div style={{ marginBottom:12 }}><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Description</label><textarea placeholder="Description..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} style={{...inp, resize:'vertical'}} /></div>
          <div style={{ display:'flex', gap:8 }}>
            <button type="submit" style={{ padding:'9px 22px', borderRadius:8, border:'none', background:'#2563eb', color:'#fff', fontWeight:600, cursor:'pointer' }}>{editId ? 'Enregistrer' : 'Creer'}</button>
            <button type="button" onClick={()=>{setShowForm(false);setEditId(null);setForm(EMPTY)}} style={{ padding:'9px 16px', borderRadius:8, border:'1px solid #e2e8f0', background:'#fff', cursor:'pointer' }}>Annuler</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', gap:10, marginBottom:'1rem', flexWrap:'wrap' }}>
        <input placeholder="Rechercher logiciel..." value={search} onChange={e=>setSearch(e.target.value)}
          style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, flex:1, minWidth:200, outline:'none' }} />
        <select value={filterStatut} onChange={e=>setFilterStatut(e.target.value)}
          style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, outline:'none' }}>
          <option value="">Tous les statuts</option>
          <option value="actif">Actif</option>
          <option value="inactif">Inactif</option>
        </select>
        <span style={{ fontSize:13, color:'#64748b', alignSelf:'center' }}>{filtered.length} logiciel(s)</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(290px,1fr))', gap:14 }}>
        {filtered.map(l => (
          <div key={l._id} style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1rem', boxShadow:'0 1px 4px rgba(0,0,0,.04)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
              <code style={{ fontSize:12, background:'#eff6ff', color:'#1d4ed8', padding:'2px 8px', borderRadius:6, fontWeight:600 }}>{l.codeLogiciel}</code>
              <Badge v={l.statut} map={STATUT_MAP} />
            </div>
            <p style={{ fontWeight:700, fontSize:14, color:'#0f172a', marginBottom:4 }}>{l.nom}</p>
            <p style={{ fontSize:12, color:'#64748b', marginBottom:3 }}>v{l.version} — {l.editeur}</p>
            <p style={{ fontSize:11, color:'#94a3b8', marginBottom:8 }}>{l.typeLogiciel?.replace('_',' ')}</p>
            {l.description && <p style={{ fontSize:12, color:'#475569', marginBottom:10, lineHeight:1.5 }}>{l.description}</p>}
            {l.dateAcquisition && <p style={{ fontSize:11, color:'#94a3b8', marginBottom:10 }}>Acquis le {new Date(l.dateAcquisition).toLocaleDateString('fr-FR')}</p>}
            {user.role === 'admin' && (
              <div style={{ display:'flex', gap:6 }}>
                <button onClick={()=>handleEdit(l)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #e2e8f0', cursor:'pointer', fontSize:12, color:'#475569' }}>Modifier</button>
                <button onClick={()=>handleDelete(l._id)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #fecaca', color:'#dc2626', background:'#fef2f2', cursor:'pointer', fontSize:12 }}>Supprimer</button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <p style={{ color:'#94a3b8', gridColumn:'1/-1', textAlign:'center', padding:'2rem' }}>Aucun logiciel</p>}
      </div>
    </div>
  )
}
