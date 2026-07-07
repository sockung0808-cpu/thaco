import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { normalizeDatetimeForInput, scrollToElement } from './utils/format';

function formatDateTime(value) {
  if (!value) return '\u2014';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

const emptyInkForm = () => ({
  van_phong_xi_nghiep: '',
  thoi_gian_thay: '',
  thoi_gian_nhan_muc_moi: '',
  so_luong: '1',
});

const L_THAY = 'th\u1eddi gian thay m\u1ef1c';
const L_NHAN = 'th\u1eddi gian nh\u1eadn m\u1ef1c m\u1edbi';

function InkManagement() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyInkForm());
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const formPanelRef = useRef(null);

  const fetchRecords = useCallback(() => {
    setError('');
    return axios
      .get('/api/ink-records')
      .then((res) => setRecords(res.data))
      .catch((err) => {
        console.error(err);
        setError(
          'Kh\xf4ng t\u1ea3i \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u thay m\u1ef1c. Ch\u1ea1y backend (th\u01b0 m\u1ee5c backend, npm start; m\u1eb7c \u0111\u1ecbnh c\u1ed5ng 5055).'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    if (editing) {
      setForm({
        van_phong_xi_nghiep: editing.van_phong_xi_nghiep || '',
        thoi_gian_thay: normalizeDatetimeForInput(editing.thoi_gian_thay),
        thoi_gian_nhan_muc_moi: normalizeDatetimeForInput(editing.thoi_gian_nhan_muc_moi),
        so_luong:
          editing.so_luong != null && editing.so_luong !== ''
            ? String(editing.so_luong)
            : '1',
      });
    } else {
      setForm(emptyInkForm());
    }
  }, [editing]);

  useEffect(() => {
    if (editing) scrollToElement(formPanelRef.current);
  }, [editing]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const parseDt = (label, raw) => {
    const d = raw ? new Date(raw) : null;
    if (!d || Number.isNaN(d.getTime())) {
      setError(`Vui l\xf2ng ch\u1ecdn ${label} h\u1ee3p l\u1ec7.`);
      return null;
    }
    return d.toISOString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const thay = parseDt(L_THAY, form.thoi_gian_thay);
    const nhan = parseDt(L_NHAN, form.thoi_gian_nhan_muc_moi);
    if (!thay || !nhan) return;

    const sl = parseInt(String(form.so_luong).trim(), 10);
    if (!Number.isFinite(sl) || sl < 1 || !Number.isInteger(sl)) {
      setError(
        'S\u1ed1 l\u01b0\u1ee3ng ph\u1ea3i l\xe0 s\u1ed1 nguy\xean d\u01b0\u01a1ng (t\u1eeb 1).'
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        van_phong_xi_nghiep: form.van_phong_xi_nghiep.trim(),
        thoi_gian_thay: thay,
        thoi_gian_nhan_muc_moi: nhan,
        so_luong: sl,
      };
      if (editing) {
        await axios.put(`/api/ink-records/${editing.id}`, payload);
      } else {
        await axios.post('/api/ink-records', payload);
      }
      setForm(emptyInkForm());
      setEditing(null);
      fetchRecords();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Kh\xf4ng l\u01b0u \u0111\u01b0\u1ee3c.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('X\xf3a b\u1ea3n ghi thay m\u1ef1c n\xe0y?')) return;
    setDeletingId(id);
    try {
      await axios.delete(`/api/ink-records/${id}`);
      fetchRecords();
    } catch (e) {
      alert(e.response?.data?.error || 'Kh\xf4ng x\xf3a \u0111\u01b0\u1ee3c.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="ink-management">
      <p className="muted ink-intro">
        {'Ghi nh\u1eadn '}
        <strong>{'th\u1eddi gian thay m\u1ef1c'}</strong>
        {' v\xe0 '}
        <strong>{'th\u1eddi gian nh\u1eadn m\u1ef1c m\u1edbi'}</strong>
        {' theo t\u1eebng v\u0103n ph\xf2ng / x\xed nghi\u1ec7p.'}
      </p>

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="panel" ref={formPanelRef}>
        <h2>
          {editing
            ? 'S\u1eeda b\u1ea3n ghi thay m\u1ef1c'
            : 'Th\xeam b\u1ea3n ghi thay m\u1ef1c'}
        </h2>
        <form onSubmit={handleSubmit} className="printer-form">
          <div className="form-grid">
            <label className="field field-span-2">
              <span>{'V\u0103n ph\xf2ng / x\xed nghi\u1ec7p'}</span>
              <input
                name="van_phong_xi_nghiep"
                value={form.van_phong_xi_nghiep}
                onChange={handleChange}
                placeholder={'VD: VP H\xe0 N\u1ed9i, XN B\u1eafc Ninh\u2026'}
                required
              />
            </label>
            <label className="field">
              <span>{'Th\u1eddi gian thay m\u1ef1c'}</span>
              <input
                type="datetime-local"
                name="thoi_gian_thay"
                value={form.thoi_gian_thay}
                onChange={handleChange}
                required
              />
            </label>
            <label className="field">
              <span>{'Th\u1eddi gian nh\u1eadn m\u1ef1c m\u1edbi'}</span>
              <input
                type="datetime-local"
                name="thoi_gian_nhan_muc_moi"
                value={form.thoi_gian_nhan_muc_moi}
                onChange={handleChange}
                required
              />
            </label>
            <label className="field">
              <span>{'S\u1ed1 l\u01b0\u1ee3ng'}</span>
              <input
                type="number"
                name="so_luong"
                min={1}
                step={1}
                value={form.so_luong}
                onChange={handleChange}
                required
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn primary" disabled={saving}>
              {saving
                ? '\u0110ang l\u01b0u\u2026'
                : editing
                  ? 'C\u1eadp nh\u1eadt'
                  : 'Th\xeam b\u1ea3n ghi'}
            </button>
            {editing ? (
              <button type="button" className="btn ghost" onClick={() => setEditing(null)} disabled={saving}>
                {'H\u1ee7y s\u1eeda'}
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="panel">
        <h2>{'L\u1ecbch s\u1eed thay / nh\u1eadn m\u1ef1c'}</h2>
        {loading ? (
          <p className="muted">{'\u0110ang t\u1ea3i\u2026'}</p>
        ) : (
          <div className="table-wrap">
            <table className="printer-table">
              <thead>
                <tr>
                  <th>{'V\u0103n ph\xf2ng / x\xed nghi\u1ec7p'}</th>
                  <th>{'Th\u1eddi gian thay m\u1ef1c'}</th>
                  <th>{'Th\u1eddi gian nh\u1eadn m\u1ef1c m\u1edbi'}</th>
                  <th>{'S\u1ed1 l\u01b0\u1ee3ng'}</th>
                  <th className="col-actions">{'Thao t\xe1c'}</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      {
                        'Ch\u01b0a c\xf3 b\u1ea3n ghi. Th\xeam \u1edf form ph\xeda tr\xean.'
                      }
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id}>
                      <td>{r.van_phong_xi_nghiep}</td>
                      <td>{formatDateTime(r.thoi_gian_thay)}</td>
                      <td>{formatDateTime(r.thoi_gian_nhan_muc_moi)}</td>
                      <td className="mono">{r.so_luong != null ? r.so_luong : '\u2014'}</td>
                      <td className="col-actions">
                        <button
                          type="button"
                          className="btn sm ghost"
                          onClick={() => {
                            setEditing({ ...r });
                          }}
                        >
                          {'S\u1eeda'}
                        </button>
                        <button
                          type="button"
                          className="btn sm danger"
                          onClick={() => handleDelete(r.id)}
                          disabled={deletingId === r.id}
                        >
                          {deletingId === r.id ? '\u2026' : 'X\xf3a'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default InkManagement;
