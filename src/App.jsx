
import React, { useEffect, useState } from 'react'
import {
  Activity, Ban, Bell, Box, CheckCircle2, ChevronDown,
  CircleHelp, Command, CreditCard, FileKey2, LayoutDashboard,
  LogOut, Menu, Package, Plus, Search, Server, Settings,
  ShieldCheck, Users, X
} from 'lucide-react'

import {
  loginWithGoogle,
  getSession,
  logout
} from './services/api'

const initialLicenses = [
  {
    key: 'NEXZO-DEMO-0001',
    product: 'Nexzo Icon',
    customer: 'Sak Studio',
    status: 'Active',
    expires: '2027-06-30'
  },
  {
    key: 'NEXZO-DEMO-0002',
    product: 'Nexzo Core',
    customer: 'PixelCraft',
    status: 'Active',
    expires: '2027-03-12'
  },
  {
    key: 'NEXZO-DEMO-0003',
    product: 'Nexzo Pets',
    customer: 'BlockWorks',
    status: 'Expired',
    expires: '2026-11-01'
  },
  {
    key: 'NEXZO-DEMO-0004',
    product: 'Nexzo Icon',
    customer: 'CraftLab',
    status: 'Revoked',
    expires: '2027-01-15'
  }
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
  // Authentication
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  // Dashboard
  const [page, setPage] = useState('Overview')
  const [licenses, setLicenses] = useState(initialLicenses)
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [mobile, setMobile] = useState(false)

  const [notice, setNotice] = useState(
    'Admin interface connected. License records are currently demo data.'
  )

  const [form, setForm] = useState({
    product: 'Nexzo Icon',
    customer: '',
    expires: '2027-12-31'
  })

  // Check existing admin session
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

  // Login
  const handleLogin = () => {
  loginWithGoogle()
  }

    setLoginError('')
    setLoggingIn(true)

    try {
      await login(password)

      setAuthenticated(true)
      setPassword('')
      setNotice('Welcome to Nexzo Studio License Control.')
    } catch (error) {
      setLoginError(error.message || 'Login failed.')
    } finally {
      setLoggingIn(false)
    }
  }

  // Logout
  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      setNotice('Could not confirm logout with the server.')
      return
    }

    setAuthenticated(false)
    setPassword('')
    setPage('Overview')
    setNotice('You have logged out.')
  }

  // Demo license generation
  const makeKey = () => {
    return 'NEXZO-' +
      Array.from(
        { length: 3 },
        () => Math.random().toString(36).slice(2, 6).toUpperCase()
      ).join('-')
  }

  const addLicense = (e) => {
    e.preventDefault()

    const newLicense = {
      key: makeKey(),
      ...form,
      status: 'Active'
    }

    setLicenses(current => [newLicense, ...current])
    setShowAdd(false)

    setForm({
      product: 'Nexzo Icon',
      customer: '',
      expires: '2027-12-31'
    })

    setNotice('Demo license created. It has not been saved to the API.')
  }

  // Demo license revocation
  const revokeDemoLicense = (key) => {
    setLicenses(current =>
      current.map(item =>
        item.key === key
          ? { ...item, status: 'Revoked' }
          : item
      )
    )

    setNotice('Demo license revoked locally. Backend was not changed.')
  }

  const filtered = licenses.filter(item =>
    [
      item.key,
      item.product,
      item.customer,
      item.status
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase())
  )

  const stats = [
    ['Total licenses', licenses.length, FileKey2, '+12.8%'],
    [
      'Active licenses',
      licenses.filter(x => x.status === 'Active').length,
      ShieldCheck,
      '+8.2%'
    ],
    ['Products', 3, Package, '+2 new'],
    ['Activations', 128, Server, '+18.4%']
  ]

  // Session loading
  if (checkingSession) {
    return (
      <div className="shell" style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center'
      }}>
        <div style={{ color: 'white', textAlign: 'center' }}>
          <Command size={32} />
          <h2>NEXZO STUDIO</h2>
          <p>Checking admin session...</p>
        </div>
      </div>
    )
  }

  // Login screen
  if (!authenticated) {
    return (
      <div className="shell" style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '20px',
        boxSizing: 'border-box'
      }}>
        <form
          onSubmit={handleLogin}
          style={{
            width: 'min(400px, 100%)',
            padding: '32px',
            borderRadius: '16px',
            background: '#111827',
            color: 'white',
            border: '1px solid #273449',
            boxSizing: 'border-box'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px'
          }}>
            <div style={{
              background: '#2459A6',
              padding: '12px',
              borderRadius: '10px'
            }}>
              <Command size={24} />
            </div>

            <div>
              <h2 style={{ margin: 0 }}>
                NEXZO STUDIO
              </h2>
              <small style={{ color: '#94a3b8' }}>
                LICENSE CONTROL
              </small>
            </div>
          </div>

          <h2>Admin Login</h2>

          <p style={{ color: '#94a3b8' }}>
            Sign in to manage your license workspace.
          </p>

          <label style={{
            display: 'block',
            marginTop: '25px',
            fontSize: '14px'
          }}>
            Admin password

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              style={{
                display: 'block',
                width: '100%',
                boxSizing: 'border-box',
                padding: '13px',
                marginTop: '10px',
                borderRadius: '8px',
                border: '1px solid #334155',
                background: '#0b1220',
                color: 'white'
              }}
            />
          </label>

          {loginError && (
            <div style={{
              color: '#ff7777',
              marginTop: '14px',
              fontSize: '13px'
            }}>
              {loginError}
            </div>
          )}

          <button
            type="submit"
            className="primary"
            disabled={loggingIn}
            style={{
              width: '100%',
              marginTop: '22px',
              justifyContent: 'center'
            }}
          >
            {loggingIn ? 'Signing in...' : 'Sign in'}
          </button>

          <p style={{
            color: '#64748b',
            fontSize: '12px',
            marginTop: '25px',
            textAlign: 'center'
          }}>
            Nexzo Studio License Control
          </p>
        </form>
      </div>
    )
  }

  // Authenticated dashboard
  return (
    <div className="shell">
      <aside className={`sidebar ${mobile ? 'show' : ''}`}>

        <div className="brand">
          <div className="brandmark">
            <Command size={21} />
          </div>

          <div>
            <b>NEXZO<span>STUDIO</span></b>
            <small>LICENSE CONTROL</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobile(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <div className="avatar">NS</div>

          <div>
            <b>Nexzo Studio</b>
            <small>Admin workspace</small>
          </div>

          <ChevronDown size={15} />
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? 'active' : ''}`}
              onClick={() => {
                setPage(name)
                setMobile(false)
              }}
            >
              <Icon size={18} />
              <span>{name}</span>

              {name === 'Licenses' && (
                <em>{licenses.length}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="help">
            <CircleHelp size={17} />

            <span>
              <b>Need help?</b>
              <small>Visit documentation</small>
            </span>
          </div>

          <div className="profile">
            <div className="avatar">A</div>

            <div>
              <b>Administrator</b>
              <small>Admin workspace</small>
            </div>

            <button
              className="icon-btn"
              type="button"
              onClick={handleLogout}
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>

          <div className="crumb">
            Workspace <span>/</span> <b>{page}</b>
          </div>

          <div className="top-actions">
            <span className="environment">
              <i /> ADMIN SESSION
            </span>

            <button className="icon-btn">
              <Bell size={18} />
            </button>

            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="content">

          <div className="page-heading">
            <div>
              <div className="eyebrow">
                NEXZO STUDIO / CONTROL PANEL
              </div>

              <h1>{page}</h1>

              <p>
                Manage your products, licenses, and server activations.
              </p>
            </div>

            {page === 'Licenses' && (
              <button
                className="primary"
                onClick={() => setShowAdd(true)}
              >
                <Plus size={17} />
                Generate license
              </button>
            )}
          </div>

          {notice && (
            <div className="notice">
              <CheckCircle2 size={16} />
              {notice}

              <button onClick={() => setNotice('')}>
                <X size={15} />
              </button>
            </div>
          )}

          {page === 'Overview' ? (
            <>
              <section className="stats">
                {stats.map(([label, value, Icon, trend]) => (
                  <div className="stat" key={label}>
                    <div className="stat-top">
                      <span>{label}</span>
                      <Icon size={18} />
                    </div>

                    <strong>{value}</strong>

                    <small>
                      <b>{trend}</b>
                      <span> vs last month</span>
                    </small>
                  </div>
                ))}
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Recent licenses</h2>
                    <p>
                      Latest license keys in this preview.
                    </p>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setPage('Licenses')}
                  >
                    View all <span>→</span>
                  </button>
                </div>

                <LicenseTable items={licenses.slice(0, 4)} />
              </section>

              <section className="bottom-grid">

                <div className="panel mini-panel">
                  <div className="mini-icon">
                    <CreditCard />
                  </div>

                  <h3>License health</h3>

                  <p>
                    Admin login is connected. License records
                    still use preview data.
                  </p>

                  <div className="progress">
                    <i />
                  </div>

                  <small>Preview data only</small>
                </div>

                <div className="panel mini-panel">
                  <div className="mini-icon">
                    <Activity />
                  </div>

                  <h3>System status</h3>

                  <p>
                    Your admin session is active.
                  </p>

                  <div className="status-line">
                    <i /> Admin authenticated
                    <span>SESSION</span>
                  </div>
                </div>
              </section>
            </>
          ) : page === 'Licenses' ? (
            <section className="panel">

              <div className="panel-head">
                <div>
                  <h2>All licenses</h2>
                  <p>
                    Search and manage preview license records.
                  </p>
                </div>

                <div className="search">
                  <Search size={16} />

                  <input
                    placeholder="Search licenses..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </div>
              </div>

              <LicenseTable
                items={filtered}
                onRevoke={revokeDemoLicense}
              />
            </section>
          ) : (
            <section className="panel empty">
              <div className="empty-icon">
                <Box size={25} />
              </div>

              <h2>{page}</h2>

              <p>
                This section is ready for backend integration.
              </p>

              <button
                className="secondary"
                onClick={() => setPage('Overview')}
              >
                Back to overview
              </button>
            </section>
          )}

          <footer>
            © 2026 Nexzo Studio
            <span>License Control Panel</span>
          </footer>
        </div>
      </main>

      {showAdd && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAdd(false)}
        >
          <form
            className="modal"
            onSubmit={addLicense}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <h2>Generate license</h2>
                <p>Create a new preview license key.</p>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowAdd(false)}
              >
                <X />
              </button>
            </div>

            <label>
              Product

              <select
                value={form.product}
                onChange={e =>
                  setForm({ ...form, product: e.target.value })
                }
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
                onChange={e =>
                  setForm({ ...form, customer: e.target.value })
                }
                placeholder="Enter customer name"
              />
            </label>

            <label>
              Expiration date

              <input
                type="date"
                required
                value={form.expires}
                onChange={e =>
                  setForm({ ...form, expires: e.target.value })
                }
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>

              <button className="primary">
                <Plus size={16} />
                Generate preview key
              </button>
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
            <th>LICENSE KEY</th>
            <th>PRODUCT</th>
            <th>CUSTOMER</th>
            <th>STATUS</th>
            <th>EXPIRES</th>
            {onRevoke && <th />}
          </tr>
        </thead>

        <tbody>
          {items.map(item => (
            <tr key={item.key}>
              <td>
                <code>{item.key}</code>
              </td>

              <td>{item.product}</td>
              <td>{item.customer}</td>

              <td>
                <span className={`pill ${item.status.toLowerCase()}`}>
                  <i />
                  {item.status}
                </span>
              </td>

              <td>{item.expires}</td>

              {onRevoke && (
                <td>
                  {item.status === 'Active' && (
                    <button
                      className="revoke"
                      onClick={() => onRevoke(item.key)}
                    >
                      Revoke
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {items.length === 0 && (
        <div className="no-results">
          No matching licenses found.
        </div>
      )}
    </div>
  )
}

export default App
