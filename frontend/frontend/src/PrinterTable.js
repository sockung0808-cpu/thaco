import React, { useState } from 'react';
import axios from 'axios';

function statusClass(trangThai) {
  switch (trangThai) {
    case 'Ho\u1ea1t \u0111\u1ed9ng':
      return 'badge ok';
    case '\u0110ang b\u1ea3o tr\xec':
      return 'badge warn';
    case 'H\u1ecfng':
      return 'badge bad';
    case 'Ng\u1eebng s\u1eed d\u1ee5ng':
      return 'badge neutral';
    default:
      return 'badge neutral';
  }
}

function formatDate(iso) {
  if (!iso) return '\u2014';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN');
}

function PrinterTable({ printers, onEdit, onChanged }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('X\xf3a m\xe1y in n\xe0y?')) return;
    setDeletingId(id);
    try {
      await axios.delete(`/api/printers/${id}`);
      onChanged();
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.error || 'Kh\xf4ng x\xf3a \u0111\u01b0\u1ee3c.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="table-wrap">
      <table className="printer-table">
        <thead>
          <tr>
            <th>{'M\xe3 m\xe1y'}</th>
            <th>{'Lo\u1ea1i m\xe1y'}</th>
            <th>{'V\u0103n ph\xf2ng / x\xed nghi\u1ec7p'}</th>
            <th>IP</th>
            <th>{'Ng\xe0y b\u1ea3o tr\xec'}</th>
            <th>{'Tr\u1ea1ng th\xe1i'}</th>
            <th className="col-actions">{'Thao t\xe1c'}</th>
          </tr>
        </thead>
        <tbody>
          {printers.length === 0 ? (
            <tr>
              <td colSpan={7} className="empty-cell">
                {'Ch\u01b0a c\xf3 m\xe1y in. Th\xeam b\u1ea3n ghi \u1edf form b\xean tr\xean.'}
              </td>
            </tr>
          ) : (
            printers.map((p) => (
              <tr key={p.id}>
                <td className="mono">{p.ma_may}</td>
                <td>{p.loai_may}</td>
                <td>
                  {String(p.van_phong_xi_nghiep ?? '').trim() ? (
                    p.van_phong_xi_nghiep
                  ) : (
                    <span className="cell-empty">{'Ch\u01b0a nh\u1eadp'}</span>
                  )}
                </td>
                <td className="mono">
                  {String(p.ip ?? '').trim() ? p.ip : <span className="cell-empty">{'\u2014'}</span>}
                </td>
                <td>{formatDate(p.ngay_bao_tri)}</td>
                <td>
                  <span className={statusClass(p.trang_thai)}>{p.trang_thai}</span>
                </td>
                <td className="col-actions">
                  <button type="button" className="btn sm ghost" onClick={() => onEdit(p)}>
                    {'S\u1eeda'}
                  </button>
                  <button
                    type="button"
                    className="btn sm danger"
                    onClick={() => handleDelete(p.id)}
                    disabled={deletingId === p.id}
                  >
                    {deletingId === p.id ? '\u2026' : 'X\xf3a'}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default PrinterTable;
