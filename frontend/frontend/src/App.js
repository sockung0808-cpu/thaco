import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import PrinterTable from './PrinterTable';
import StatusChart from './StatusChart';
import PrinterForm from './PrinterForm';
import LocationSummary from './LocationSummary';
import InkManagement from './InkManagement';
import './App.css';
import './printers.css';
import { scrollToElement } from './utils/format';

function App() {
  const [activeTab, setActiveTab] = useState('printers');
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null);
  const [now, setNow] = useState(new Date());
  const formPanelRef = useRef(null);

  const fetchPrinters = useCallback(() => {
    setLoadError('');
    return axios
      .get('/api/printers')
      .then((res) => {
        const data = Array.isArray(res.data)
          ? res.data
          : [];
      
        setPrinters(data);
      })
      .catch((err) => {
        console.error(err);
        setLoadError(
          'Kh\xf4ng t\u1ea3i \u0111\u01b0\u1ee3c danh s\xe1ch. Trong th\u01b0 m\u1ee5c backend ch\u1ea1y npm start (m\u1eb7c \u0111\u1ecbnh c\u1ed5ng 5055).'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === 'printers') {
      setLoading(true);
      fetchPrinters();
    }
  }, [activeTab, fetchPrinters]);

  useEffect(() => {
    if (editing) scrollToElement(formPanelRef.current);
  }, [editing]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hasIncompleteLocation = Array.isArray(printers) && printers.some(p => !String(p.van_phong_xi_nghiep ?? '').trim());
  const currentTimeLabel = now.toLocaleString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div className="app">
      <div className="app-inner">
        <header className="app-header">
          <h1>{'Qu\u1ea3n l\xfd m\xe1y in'}</h1>
          <p className="app-live-time">{currentTimeLabel}</p>
          <nav className="app-tabs" aria-label={'Ch\u1ecdn m\u1ee5c'}>
            <button
              type="button"
              className={`app-tab ${activeTab === 'printers' ? 'active' : ''}`}
              onClick={() => setActiveTab('printers')}
            >
              {'Qu\u1ea3n l\xfd m\xe1y in'}
            </button>
            <button
              type="button"
              className={`app-tab ${activeTab === 'ink' ? 'active' : ''}`}
              onClick={() => setActiveTab('ink')}
            >
              {'Qu\u1ea3n l\xfd thay m\u1ef1c'}
            </button>
          </nav>
          {activeTab === 'printers' ? (
            <p className="app-header-desc">
              {
                'Theo d\xf5i theo v\u0103n ph\xf2ng/x\xed nghi\u1ec7p, lo\u1ea1i m\xe1y, ng\xe0y b\u1ea3o tr\xec v\xe0 tr\u1ea1ng th\xe1i \u2014 l\u01b0u t\u1ea1i backend (file JSON).'
              }
            </p>
          ) : (
            <p className="app-header-desc">
              {
                'Theo d\xf5i th\u1eddi gian thay m\u1ef1c v\xe0 nh\u1eadn m\u1ef1c m\u1edbi theo t\u1eebng v\u0103n ph\xf2ng / x\xed nghi\u1ec7p.'
              }
            </p>
          )}
        </header>

        {activeTab === 'printers' ? (
          <>
            {loadError ? <div className="error-banner">{loadError}</div> : null}

            {!loading && hasIncompleteLocation ? (
              <div className="info-banner">
                {'C\xf3 m\xe1y in thi\u1ebfu '}
                <strong>{'V\u0103n ph\xf2ng / x\xed nghi\u1ec7p'}</strong>
                {'. B\u1ea5m '}
                <strong>{'S\u1eeda'}</strong>
                {', \u0111i\u1ec1n \u0111\u01a1n v\u1ecb r\u1ed3i '}
                <strong>{'C\u1eadp nh\u1eadt'}</strong>
                {'.'}
              </div>
            ) : null}

            <div className="app-layout">
              <div className="app-layout-top">
                <div className="panel" ref={formPanelRef}>
                  <h2>{editing ? 'S\u1eeda m\xe1y in' : 'Th\xeam m\xe1y in'}</h2>
                  <PrinterForm
                    editing={editing}
                    onSaved={fetchPrinters}
                    onCancelEdit={() => setEditing(null)}
                  />
                </div>
                <div className="panel chart-wrap">
                  <StatusChart printers={printers} />
                </div>
              </div>

              <div className="panel">
                <h2>{'Danh s\xe1ch m\xe1y in'}</h2>
                {loading ? (
                  <p className="muted">{'\u0110ang t\u1ea3i\u2026'}</p>
                ) : (
                  <>
                    <LocationSummary printers={printers} />
                    <PrinterTable
                      printers={printers}
                      onEdit={(p) => setEditing({ ...p })}
                      onChanged={fetchPrinters}
                    />
                  </>
                )}
              </div>
            </div>
          </>
        ) : (
          <InkManagement />
        )}
      </div>

      <footer className="app-footer">
        <p className="app-footer-line">Design by DARA</p>
        <p className="app-footer-line">{'Li\xean h\u1ec7: 036****'}</p>
      </footer>
    </div>
  );
}

export default App;
