import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { normalizeDateForInput } from './utils/format';

const STATUS_OPTIONS = [
  'Ho\u1ea1t \u0111\u1ed9ng',
  '\u0110ang b\u1ea3o tr\xec',
  'H\u1ecfng',
  'Ng\u1eebng s\u1eed d\u1ee5ng',
];

const emptyForm = () => ({
  ma_may: '',
  loai_may: '',
  van_phong_xi_nghiep: '',
  ip: '',
  ngay_bao_tri: '',
  trang_thai: STATUS_OPTIONS[0],
});

function PrinterForm({ editing, onSaved, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setForm({
        ma_may: editing.ma_may || '',
        loai_may: editing.loai_may || '',
        van_phong_xi_nghiep: editing.van_phong_xi_nghiep || '',
        ip: editing.ip ?? '',
        ngay_bao_tri: normalizeDateForInput(editing.ngay_bao_tri),
        trang_thai: editing.trang_thai || STATUS_OPTIONS[0],
      });
    } else {
      setForm(emptyForm());
    }
    setError('');
  }, [editing]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        await axios.put(`/api/printers/${editing.id}`, form);
      } else {
        await axios.post('/api/printers', form);
      }
      setForm(emptyForm());
      onSaved();
      if (editing) onCancelEdit();
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.message ||
        'Kh\xf4ng l\u01b0u \u0111\u01b0\u1ee3c. Ki\u1ec3m tra backend \u0111\xe3 ch\u1ea1y ch\u01b0a.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="printer-form" onSubmit={handleSubmit}>
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="form-grid">
        <label className="field">
          <span>{'M\xe3 m\xe1y'}</span>
          <input
            name="ma_may"
            value={form.ma_may}
            onChange={handleChange}
            placeholder="VD: IN-001"
            required
          />
        </label>
        <label className="field">
          <span>{'Lo\u1ea1i m\xe1y'}</span>
          <input
            name="loai_may"
            value={form.loai_may}
            onChange={handleChange}
            placeholder={'Laser, phun m\u1ef1c, nhi\u1ec7t\u2026'}
            required
          />
        </label>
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
          <span>IP</span>
          <input
            name="ip"
            value={form.ip}
            onChange={handleChange}
            placeholder="192.168.1.50"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>{'Ng\xe0y b\u1ea3o tr\xec'}</span>
          <input type="date" name="ngay_bao_tri" value={form.ngay_bao_tri} onChange={handleChange} required />
        </label>
        <label className="field">
          <span>{'Tr\u1ea1ng th\xe1i'}</span>
          <select name="trang_thai" value={form.trang_thai} onChange={handleChange} required>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving
            ? '\u0110ang l\u01b0u\u2026'
            : editing
              ? 'C\u1eadp nh\u1eadt'
              : 'Th\xeam m\xe1y in'}
        </button>
        {editing ? (
          <button type="button" className="btn ghost" onClick={onCancelEdit} disabled={saving}>
            {'H\u1ee7y s\u1eeda'}
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default PrinterForm;
