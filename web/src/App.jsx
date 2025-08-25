import React from 'react';
import Dashboard from './pages/Dashboard.jsx';
import Taxes from './pages/Taxes.jsx';
import Transactions from './pages/Transactions.jsx';

/**
 * Simple single-file app router using local state.
 * Keeps dependencies minimal (no react-router required).
 * Navigation is keyboard friendly and accessible via aria-current.
 */
export default function App() {
  const [tab, setTab] = React.useState('dashboard');

  const TabButton = ({ id, children }) => (
    <button
      className="btn"
      onClick={() => setTab(id)}
      aria-current={tab === id ? 'page' : undefined}
      style={{
        background: tab === id ? '#2563eb' : '#334155',
        marginLeft: 8,
        color: 'white',
        border: 'none',
        padding: '8px 12px',
        borderRadius: 6,
        cursor: 'pointer'
      }}
    >
      {children}
    </button>
  );

  return (
    <div className="container" style={{ padding: 16 }}>
      {/* Header / Nav */}
      <header
        className="row appbar"
        style={{
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
          gap: 8,
          flexWrap: 'wrap'
        }}
      >
        <h2 style={{ margin: 0 }}>
          Personal Finance Dashboard <span className="badge">alpha</span>
        </h2>

        <nav className="row" aria-label="Primary navigation">
          <TabButton id="dashboard">Dashboard</TabButton>
          <TabButton id="taxes">CGT</TabButton>
          <TabButton id="transactions">Transactions</TabButton>
        </nav>
      </header>

      {/* Pages */}
      <main>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'taxes' && <Taxes />}
        {tab === 'transactions' && <Transactions />}
      </main>

      {/* Footer */}
      <footer
        style={{
          marginTop: 24,
          color: 'var(--muted)',
          fontSize: 12,
          textAlign: 'center'
        }}
      >
        Data via CoinGecko &amp; Alpha Vantage • For educational use only
      </footer>
    </div>
  );
}