import React, { useState } from 'react'
import { Activity, Ban, Bell, Box, CheckCircle2, ChevronDown, CircleHelp, Command, CreditCard, FileKey2, LayoutDashboard, LogOut, Menu, Package, Plus, Search, Server, Settings, ShieldCheck, Users, X } from 'lucide-react'

const initialLicenses = [
  { key: 'NEXZO-7KQ2-M9PX-4LTA', product: 'Nexzo Icon', customer: 'Sak Studio', status: 'Active', expires: '2027-06-30' },
  { key: 'NEXZO-2JD8-R5WN-9CVE', product: 'Nexzo Core', customer: 'PixelCraft', status: 'Active', expires: '2027-03-12' },
  { key: 'NEXZO-8FQ1-T3HK-6MZA', product: 'Nexzo Pets', customer: 'BlockWorks', status: 'Expired', expires: '2026-11-01' },
  { key: 'NEXZO-4PL7-X2BD-8RKC', product: 'Nexzo Icon', customer: 'CraftLab', status: 'Revoked', expires: '2027-01-15' }
]
const nav = [
  ['Overview', LayoutDashboard], ['Licenses', FileKey2], ['Products', Package],
  ['Activations', Server], ['Customers', Users], ['Blacklist', Ban],
  ['Activity Logs', Activity], ['Settings', Settings]
]
function App() {
  const [page, setPage] = useState('Overview')
  const [licenses, setLicenses] = useState(initialLicenses)
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [notice, setNotice] = useState('Demo mode — changes are stored only in this browser session.')
  const [form, setForm] = useState({ product: 'Nexzo Icon', customer: '', expires: '2027-12-31' })
  const filtered = licenses.filter(x => [x.key,x.product,x.customer,x.status].join(' ').toLowerCase().includes(query.toLowerCase()))
  const makeKey = () => 'NEXZO-' + Array.from({length:3},()=>Math.random().toString(36).slice(2,6).toUpperCase()).join('-')
  const addLicense = (e) => {
    e.preventDefault()
    setLicenses([{ key: makeKey(), ...form, status: 'Active' }, ...licenses])
    setShowAdd(false); setForm({ product: 'Nexzo Icon', customer: '', expires: '2027-12-31' })
    setNotice('Demo license created successfully.')
  }
  const stats = [
    ['Total licenses', licenses.length, FileKey2, '+12.8%'],
    ['Active licenses', licenses.filter(x=>x.status==='Active').length, ShieldCheck, '+8.2%'],
    ['Products', 3, Package, '+2 new'],
    ['Activations', 128, Server, '+18.4%']
  ]
  return <div className="shell">
    <aside className={`sidebar ${mobile?'show':''}`}>
      <div className="brand"><div className="brandmark"><Command size={21}/></div><div><b>NEXZO<span>STUDIO</span></b><small>LICENSE CONTROL</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="avatar">NS</div><div><b>Nexzo Studio</b><small>Admin workspace</small></div><ChevronDown size={15}/></div>
      <p className="nav-label">WORKSPACE</p>
      <nav>{nav.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>{setPage(name);setMobile(false)}}><Icon size={18}/><span>{name}</span>{name==='Licenses'&&<em>{licenses.length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help"><CircleHelp size={17}/><span><b>Need help?</b><small>Visit documentation</small></span></div><div className="profile"><div className="avatar">A</div><div><b>Administrator</b><small>admin@nexzo.studio</small></div><LogOut size={16}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><span className="environment"><i/> DEMO ENVIRONMENT</span><button className="icon-btn"><Bell size={18}/></button><div className="top-avatar">A</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">NEXZO STUDIO / CONTROL PANEL</div><h1>{page}</h1><p>Manage your products, licenses, and server activations.</p></div>{page==='Licenses'&&<button className="primary" onClick={()=>setShowAdd(true)}><Plus size={17}/> Generate license</button>}</div>
        {notice&&<div className="notice"><CheckCircle2 size={16}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='Overview'?<><section className="stats">{stats.map(([label,value,Icon,trend])=><div className="stat" key={label}><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small><b>{trend}</b> <span>vs last month</span></small></div>)}</section><section className="panel"><div className="panel-head"><div><h2>Recent licenses</h2><p>Latest license keys created in your workspace.</p></div><button className="text-btn" onClick={()=>setPage('Licenses')}>View all <span>→</span></button></div><LicenseTable items={licenses.slice(0,4)}/></section><section className="bottom-grid"><div className="panel mini-panel"><div className="mini-icon"><CreditCard/></div><h3>License health</h3><p>Your demo workspace is ready. Connect your FastAPI backend when you are ready to use live data.</p><div className="progress"><i/></div><small>Demo data only</small></div><div className="panel mini-panel"><div className="mini-icon"><Activity/></div><h3>System status</h3><p>Frontend is running locally. API connection has not been configured.</p><div className="status-line"><i/> Frontend operational <span>LOCAL</span></div></div></section></>:page==='Licenses'?<section className="panel"><div className="panel-head"><div><h2>All licenses</h2><p>Search and manage your license keys.</p></div><div className="search"><Search size={16}/><input placeholder="Search licenses..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div><LicenseTable items={filtered} onRevoke={(key)=>setLicenses(licenses.map(x=>x.key===key?{...x,status:'Revoked'}:x))}/></section>:<section className="panel empty"><div className="empty-icon"><Box size={25}/></div><h2>{page}</h2><p>This section is ready for backend integration. The current preview uses demo data.</p><button className="secondary" onClick={()=>setPage('Overview')}>Back to overview</button></section>}
        <footer>© 2026 Nexzo Studio <span>License Control Panel · Preview build</span></footer>
      </div>
    </main>
    {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal" onSubmit={addLicense} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Generate license</h2><p>Create a new demo license key.</p></div><button type="button" className="icon-btn" onClick={()=>setShowAdd(false)}><X/></button></div><label>Product<select value={form.product} onChange={e=>setForm({...form,product:e.target.value})}><option>Nexzo Icon</option><option>Nexzo Core</option><option>Nexzo Pets</option></select></label><label>Customer name<input required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})} placeholder="Enter customer name"/></label><label>Expiration date<input type="date" required value={form.expires} onChange={e=>setForm({...form,expires:e.target.value})}/></label><div className="modal-actions"><button type="button" className="secondary" onClick={()=>setShowAdd(false)}>Cancel</button><button className="primary"><Plus size={16}/> Generate key</button></div></form></div>}
  </div>
}
function LicenseTable({items,onRevoke}) {
  return <div className="table-wrap"><table><thead><tr><th>LICENSE KEY</th><th>PRODUCT</th><th>CUSTOMER</th><th>STATUS</th><th>EXPIRES</th>{onRevoke&&<th/>}</tr></thead><tbody>{items.map(item=><tr key={item.key}><td><code>{item.key}</code></td><td>{item.product}</td><td>{item.customer}</td><td><span className={`pill ${item.status.toLowerCase()}`}><i/>{item.status}</span></td><td>{item.expires}</td>{onRevoke&&<td>{item.status==='Active'&&<button className="revoke" onClick={()=>onRevoke(item.key)}>Revoke</button>}</td>}</tr>)}</tbody></table>{items.length===0&&<div className="no-results">No matching licenses found.</div>}</div>
}
export default App