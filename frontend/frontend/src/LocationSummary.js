import React, { useMemo } from 'react';

function LocationSummary({ printers }) {
  const rows = useMemo(() => {
    const map = {};
    for (const p of printers) {
      const key = (p.van_phong_xi_nghiep || '').trim() || '(Chưa gán)';
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'));
  }, [printers]);

  if (printers.length === 0) return null;

  return (
    <div className="location-summary">
      <h3 className="location-summary-title">Số máy in theo văn phòng / xí nghiệp</h3>
      <ul className="location-summary-list">
        {rows.map(([name, count]) => (
          <li key={name}>
            <span className="loc-name">{name}</span>
            <span className="loc-count">{count} máy</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LocationSummary;
