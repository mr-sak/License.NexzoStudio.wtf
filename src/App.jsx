import React, { useEffect, useState } from 'react'
import {
  Activity, Ban, Bell, Box, CheckCircle2, ChevronDown,
  CircleHelp, Command, CreditCard, FileKey2, LayoutDashboard,
  LogOut, Menu, Package, Plus, Search, Server, Settings,
  ShieldCheck, Users, X
} from 'lucide-react'

import { loginWithGoogle, getSession, logout } from './services/api'

const initialLicenses = [
  { key: 'NEXZO-DEMO-0001', product: 'Nexzo Icon', customer: 'Sak Studio', status: 'Active', expires: '2027-06-30' },
  { key: 'NEXZO-DEMO-0002', product: 'Nexzo Core', customer: 'PixelCraft', status: 'Active', expires: '2027-03-12' },
  { key: 'NEXZO-DEMO-0003', product: 'Nexzo Pets', customer: 'BlockWorks', status: 'Expired', expires: '2026-11-01' },
  { key: 'NEXZO-DEMO-0004', product: 'Nexzo Icon', customer: 'CraftLab', status: 'Revoked', expires: '2027-01-15' }
]

const nav = [
  ['Overview', LayoutDashboard],
  ['Licenses', FileKey2],
  ['Products', Package],
  ['Activations', Server],
  ['Customers', Users],
  ['Blacklist', Ban],
  ['Activity Logs', Activity],
  ['Settings', Settings]
]

function App() {
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [page, setPage] = useState('Overview')
  const [licenses, setLicenses] = useState(initialLicenses)
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [notice, setNotice] = useState('Admin interface loaded. License records are demo data.')
  const [form, setForm] = useState({
    product: 'Nexzo Icon',
    customer: '',
    expires: '2027-12-31'
  })

  useEffect(() => {
    let active = true

    getSession()
      .then(() => {
        if (active) setAuthenticated(true)
      })
      .catch(() => {
        if (active) setAuthenticated(false)
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleLogin = () => {
    loginWithGoogle()
  }

  const handleLogout = async () => {
    try {
      await logout()
      setAuthenticated(false)
      setPage('Overview')
      setNotice('You have logged out.')
    } catch {
      setNotice('Could not confirm logout with the server.')
    }
  }

  const makeKey = () => (
    'NEXZO-' +
    Array.from({ length: 3 }, () =>
      Math.random().toString(36).slice(2, 6).toUpperCase()
    ).join('-')
  )

  const addLicense = (event) => {
    event.preventDefault()
    const newLicense = {
      key: makeKey(),
      ...form,
      status: 'Active'
    }

    setLicenses(current => [newLicense, ...current])
    setShowAdd(false)
    setForm({ product: 'Nexzo Icon', customer: '', expires: '2027-12-31' })
    setNotice('Demo license created locally. It was not saved to the API.')
  }

  const revokeDemoLicense = (key) => {
    setLicenses(current => current.map(item =>
      item.key === key ? { ...item, status: 'Revoked' } : item
    ))
    setNotice('Demo license revoked locally. Backend was not changed.')
  }

  const filtered = licenses.filter(item =>
    [item.key, item.product, item.customer, item.status]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase())
  )

  const stats = [
    ['Total licenses', licenses.length, FileKey2, 'Demo data'],
    ['Active licenses', licenses.filter(item => item.status === 'Active').length, ShieldCheck, 'Demo data'],
    ['Products', 3, Package, 'Demo data'],
    ['Activations', 128, Server, 'Demo data']
  ]

  if (checkingSession) {
    return (
      <div className="shell" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div style={{ color: 'white', textAlign: 'center' }}>
          <Command size={32} />
          <h2>NEXZO STUDIO</h2>
          <p>Checking admin session...</p>
        </div>
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="shell" style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '20px',
        boxSizing: 'border-box'
      }}>
        <div style={{
          width: 'min(400px, 100%)',
          padding: '32px',
          borderRadius: '16px',
          background: '#111827',
          color: 'white',
          border: '1px solid #273449',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ background: '#2459A6', padding: '12px', borderRadius: '10px' }}>
              <Command size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0 }}>NEXZO STUDIO</h2>
              <small style={{ color: '#94a3b8' }}>LICENSE CONTROL</small>
            </div>
          </div>
          <h2>Admin Login</h2>
          <p style={{ color: '#94a3b8' }}>
            Sign in securely with your authorized Google account.
          </p>
          <button
            type="button"
            className="primary"
            onClick={handleLogin}
            style={{ width: '100%', marginTop: '22px', justifyContent: 'center' }}
          >
            Continue with Google
          </button>
          <p style={{ color: '#64748b', fontSize: '12px', marginTop: '25px', textAlign: 'center' }}>
            Nexzo Studio License Control
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${mobile ? 'show' : ''}`}>
        <div className="brand">
          <div className="brandmark"><Command size={21} /></div>
          <div><b>NEXZO<span>STUDIO</span></b><small>LICENSE CONTROL</small></div>
          <button className="mobile-close" onClick={() => setMobile(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <div className="avatar">NS</div>
          <div><b>Nexzo Studio</b><small>Admin workspace</small></div>
          <ChevronDown size={15} />
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? 'active' : ''}`}
              onClick={() => { setPage(name); setMobile(false) }}
            >
              <Icon size={18} />
              <span>{name}</span>
              {name === 'Licenses' && <em>{licenses.length}</em>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help">
            <CircleHelp size={17} />
            <span><b>Need help?</b><small>Visit documentation</small></span>
          </div>
          <div className="profile">
            <div className="avatar">A</div>
            <div><b>Administrator</b><small>Admin workspace</small></div>
            <button className="icon-btn" type="button" onClick={handleLogout} title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobile(true)} aria-label="Open menu">
            <Menu />
          </button>
          <div className="crumb">Workspace <span>/</span> <b>{page}</b></div>
          <div className="top-actions">
            <span className="environment"><i /> ADMIN SESSION</span>
            <button className="icon-btn" type="button" aria-label="Notifications"><Bell size={18} /></button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">NEXZO STUDIO / CONTROL PANEL</div>
              <h1>{page}</h1>
              <p>Manage your products, licenses, and server activations.</p>
            </div>
            {page === 'Licenses' && (
              <button className="primary" onClick={() => setShowAdd(true)}>
                <Plus size={17} /> Generate license
              </button>
            )}
          </div>

          {notice && (
            <div className="notice">
              <CheckCircle2 size={16} />
              {notice}
              <button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={15} /></button>
            </div>
          )}

          {page === 'Overview' ? (
            <>
              <section className="stats">
                {stats.map(([label, value, Icon, detail]) => (
                  <div className="stat" key={label}>
                    <div className="stat-top"><span>{label}</span><Icon size={18} /></div>
                    <strong>{value}</strong>
                    <small><b>{detail}</b></small>
                  </div>
                ))}
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div><h2>Recent licenses</h2><p>Latest license keys in this preview.</p></div>
                  <button className="text-btn" onClick={() => setPage('Licenses')}>View all <span>→</span></button>
                </div>
                <LicenseTable items={licenses.slice(0, 4)} />
              </section>

              <section className="bottom-grid">
                <div className="panel mini-panel">
                  <div className="mini-icon"><CreditCard /></div>
                  <h3>License health</h3>
                  <p>Admin login is connected. License records still use preview data.</p>
                  <div className="progress"><i /></div>
                  <small>Preview data only</small>
                </div>
                <div className="panel mini-panel">
                  <div className="mini-icon"><Activity /></div>
                  <h3>System status</h3>
                  <p>Your admin session is active.</p>
                  <div className="status-line"><i /> Admin authenticated <span>SESSION</span></div>
                </div>
              </section>
            </>
          ) : page === 'Licenses' ? (
            <section className="panel">
              <div className="panel-head">
                <div><h2>All licenses</h2><p>Search and manage preview license records.</p></div>
                <div className="search">
                  <Search size={16} />
                  <input
                    placeholder="Search licenses..."
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                  />
                </div>
              </div>
              <LicenseTable items={filtered} onRevoke={revokeDemoLicense} />
            </section>
          ) : (
            <section className="panel empty">
              <div className="empty-icon"><Box size={25} /></div>
              <h2>{page}</h2>
              <p>This section is ready for backend integration.</p>
              <button className="secondary" onClick={() => setPage('Overview')}>Back to overview</button>
            </section>
          )}

          <footer>© 2026 Nexzo Studio <span>License Control Panel</span></footer>
        </div>
      </main>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <form className="modal" onSubmit={addLicense} onClick={event => event.stopPropagation()}>
            <div className="modal-head">
              <div><h2>Generate license</h2><p>Create a new preview license key.</p></div>
              <button type="button" className="icon-btn" onClick={() => setShowAdd(false)} aria-label="Close dialog">
                <X />
              </button>
            </div>
            <label>
              Product
              <select
                value={form.product}
                onChange={event => setForm({ ...form, product: event.target.value })}
              >
                <option>Nexzo Icon</option>
                <option>Nexzo Core</option>
                <option>Nexzo Pets</option>
              </select>
            </label>
            <label>
              Customer name
              <input
                required
                value={form.customer}
                onChange={event => setForm({ ...form, customer: event.target.value })}
                placeholder="Enter customer name"
              />
            </label>
            <label>
              Expiration date
              <input
                type="date"
                required
                value={form.expires}
                onChange={event => setForm({ ...form, expires: event.target.value })}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="primary"><Plus size={16} /> Generate preview key</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function LicenseTable({ items, onRevoke }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>LICENSE KEY</th><th>PRODUCT</th><th>CUSTOMER</th>
            <th>STATUS</th><th>EXPIRES</th>{onRevoke && <th />}
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.key}>
              <td><code>{item.key}</code></td>
              <td>{item.product}</td>
              <td>{item.customer}</td>
              <td><span className={`pill ${item.status.toLowerCase()}`}><i />{item.status}</span></td>
              <td>{item.expires}</td>
              {onRevoke && (
                <td>
                  {item.status === 'Active' && (
                    <button className="revoke" onClick={() => onRevoke(item.key)}>Revoke</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <div className="no-results">No matching licenses found.</div>}
    </div>
  )
}

export default App
