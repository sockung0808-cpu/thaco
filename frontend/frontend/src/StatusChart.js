import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#38bdf8', '#a78bfa', '#94a3b8'];

function StatusChart({ printers = [] }) {
  const statusCounts = Array.isArray(printers)
  ? printers.reduce((acc, p) => {
      const status = p.trang_thai || "Không rõ";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {})
  : {};
  const labels = Object.keys(statusCounts);
  const data = {
    labels,
    datasets: [
      {
        label: 'Số máy',
        data: Object.values(statusCounts),
        backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
        borderColor: 'rgba(15, 23, 42, 0.9)',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#cbd5e1', padding: 12, font: { size: 12 } },
      },
    },
  };

  if (printers.length === 0) {
    return (
      <div className="chart-panel">
        <h3>Trạng thái</h3>
        <p className="muted">Thêm máy in để xem biểu đồ.</p>
      </div>
    );
  }

  return (
    <div className="chart-panel">
      <h3>Trạng thái</h3>
      <div className="chart-canvas">
        <Pie data={data} options={options} />
      </div>
    </div>
  );
}

export default StatusChart;
