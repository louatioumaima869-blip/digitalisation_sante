import { useState, useEffect } from 'react'
import api from '../pages/services/api'
import { useAuth } from '../context/AuthContext'

const EMPTY = { codeModule:'', libelle:'', description:'', logicielParent:'', statut:'actif', fonctionnalites:'' }

export default function Modules() {
  const { user } = useAuth()
  const [modules, setModules] = useState([])
  const [logiciels, setLogiciels] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterLog, setFilterLog] = useState('')

  const fetchData = () => {
    let url = '/modules?' + (filterLog ? 'logicielId=' + filterLog : '')
    Promise.all([api.get(url), api.get('/logiciels')]).then(([m, l]) => {
      setModules(m.data); setLogiciels(l.data)
    })
  }
  useEffect(() => { fetchData() }, [filterLog])

  const filtered = modules.filter(m =>
    m.libelle.toLowerCase().includes(search.toLowerCase()) ||
    m.codeModule.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    try {
      const payload = { ...form, fonctionnalites: form.fonctionnalites ? form.fonctionnalites.split(',').map(f=>f.trim()).filter(Boolean) : [] }
      if (editId) await api.put('/modules/' + editId, payload)
      else        await api.post('/modules', payload)
      setForm(EMPTY); setEditId(null); setShowForm(false); fetchData()
    } catch (err) { setError(err.response?.data?.message || 'Erreur') }
  }

  const handleEdit = (m) => {
    setForm({ codeModule:m.codeModule, libelle:m.libelle, description:m.description||'', logicielParent:m.logicielParent?._id||'', statut:m.statut, fonctionnalites:(m.fonctionnalites||[]).join(', ') })
    setEditId(m._id); setShowForm(true); setError('')
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce module ?')) return
    try { await api.delete('/modules/' + id); fetchData() }
    catch (err) { alert(err.response?.data?.message || 'Erreur') }
  }

  const inp = { padding:'9px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, width:'100%', outline:'none' }

  return (
    <div style={{ padding:'1.5rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:8 }}>
        <h2 style={{ fontSize:20, fontWeight:700, color:'#0f172a' }}>Referentiel Modules Logiciels</h2>
        {user.role === 'admin' && (
          <button onClick={()=>{setShowForm(!showForm);setEditId(null);setForm(EMPTY);setError('')}}
            style={{ padding:'8px 18px', borderRadius:8, border:'none', background:'#7c3aed', color:'#fff', fontWeight:600, cursor:'pointer', fontSize:13 }}>
            {showForm ? 'Fermer' : '+ Nouveau module'}
          </button>
        )}
      </div>

      {showForm && user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background:'#faf5ff', border:'1px solid #e9d5ff', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
          <h3 style={{ fontSize:14, fontWeight:700, marginBottom:12, color:'#0f172a' }}>{editId ? 'Modifier le module' : 'Nouveau module'}</h3>
          {error && <p style={{ color:'#dc2626', fontSize:13, background:'#fef2f2', padding:'8px 12px', borderRadius:8, marginBottom:10 }}>{error}</p>}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Code Module *</label><input placeholder="ex: DOSMED-ADM" value={form.codeModule} onChange={e=>setForm({...form,codeModule:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Libelle *</label><input placeholder="Nom du module" value={form.libelle} onChange={e=>setForm({...form,libelle:e.target.value})} required style={inp} /></div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Logiciel parent *</label>
              <select value={form.logicielParent} onChange={e=>setForm({...form,logicielParent:e.target.value})} required style={inp}>
                <option value="">-- Selectionner --</option>
                {logiciels.map(l=><option key={l._id} value={l._id}>{l.nom} ({l.codeLogiciel})</option>)}
              </select>
            </div>
            <div><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Statut</label>
              <select value={form.statut} onChange={e=>setForm({...form,statut:e.target.value})} style={inp}>
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom:10 }}><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Description</label><textarea placeholder="Description..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={2} style={{...inp, resize:'vertical'}} /></div>
          <div style={{ marginBottom:12 }}><label style={{ fontSize:12, fontWeight:500, color:'#475569', display:'block', marginBottom:4 }}>Fonctionnalites (separees par virgule)</label><input placeholder="Fonctionnalite 1, Fonctionnalite 2..." value={form.fonctionnalites} onChange={e=>setForm({...form,fonctionnalites:e.target.value})} style={inp} /></div>
          <div style={{ display:'flex', gap:8 }}>
            <button type="submit" style={{ padding:'9px 22px', borderRadius:8, border:'none', background:'#7c3aed', color:'#fff', fontWeight:600, cursor:'pointer' }}>{editId ? 'Enregistrer' : 'Creer'}</button>
            <button type="button" onClick={()=>{setShowForm(false);setEditId(null);setForm(EMPTY)}} style={{ padding:'9px 16px', borderRadius:8, border:'1px solid #e2e8f0', background:'#fff', cursor:'pointer' }}>Annuler</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', gap:10, marginBottom:'1rem', flexWrap:'wrap' }}>
        <input placeholder="Rechercher module..." value={search} onChange={e=>setSearch(e.target.value)}
          style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, flex:1, minWidth:200, outline:'none' }} />
        <select value={filterLog} onChange={e=>setFilterLog(e.target.value)}
          style={{ padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, outline:'none' }}>
          <option value="">Tous les logiciels</option>
          {logiciels.map(l=><option key={l._id} value={l._id}>{l.nom}</option>)}
        </select>
        <span style={{ fontSize:13, color:'#64748b', alignSelf:'center' }}>{filtered.length} module(s)</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:14 }}>
        {filtered.map(m => (
          <div key={m._id} style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
              <code style={{ fontSize:12, background:'#f5f3ff', color:'#7c3aed', padding:'2px 8px', borderRadius:6, fontWeight:600 }}>{m.codeModule}</code>
              <span style={{ fontSize:11, padding:'2px 8px', borderRadius:20, fontWeight:500, background: m.statut==='actif'?'#dcfce7':'#f1f5f9', color: m.statut==='actif'?'#166534':'#475569' }}>{m.statut}</span>
            </div>
            <p style={{ fontWeight:700, fontSize:14, color:'#0f172a', marginBottom:4 }}>{m.libelle}</p>
            <p style={{ fontSize:12, color:'#64748b', marginBottom:8 }}>
              Logiciel: <strong>{m.logicielParent?.nom}</strong>
            </p>
            {m.description && <p style={{ fontSize:12, color:'#475569', marginBottom:8, lineHeight:1.5 }}>{m.description}</p>}
            {m.fonctionnalites?.length > 0 && (
              <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:10 }}>
                {m.fonctionnalites.map((f,i) => (
                  <span key={i} style={{ fontSize:10, background:'#f1f5f9', color:'#475569', padding:'2px 6px', borderRadius:4 }}>{f}</span>
                ))}
              </div>
            )}
            {user.role === 'admin' && (
              <div style={{ display:'flex', gap:6 }}>
                <button onClick={()=>handleEdit(m)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #e2e8f0', cursor:'pointer', fontSize:12 }}>Modifier</button>
                <button onClick={()=>handleDelete(m._id)} style={{ flex:1, padding:'6px', borderRadius:6, border:'1px solid #fecaca', color:'#dc2626', background:'#fef2f2', cursor:'pointer', fontSize:12 }}>Supprimer</button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <p style={{ color:'#94a3b8', gridColumn:'1/-1', textAlign:'center', padding:'2rem' }}>Aucun module</p>}
      </div>
    </div>
  )
}
