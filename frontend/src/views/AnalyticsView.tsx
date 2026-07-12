import type { Component } from 'solid-js';
import { createSignal, For, Show } from 'solid-js';
import { API_BASE, authStore } from '../context/Store';

const AnalyticsView: Component = () => {
  const [roiLoading, setRoiLoading] = createSignal(false);
  const [effLoading, setEffLoading] = createSignal(false);
  const [roiData, setRoiData] = createSignal<any[]>([]);
  const [effData, setEffData] = createSignal<any[]>([]);
  const [csvLoading, setCsvLoading] = createSignal(false);
  const [fuelCsvLoading, setFuelCsvLoading] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);

  const authH = () => ({ Authorization: `Bearer ${authStore.token}` });

  const loadAll = async () => {
    setRoiLoading(true);
    setEffLoading(true);
    try {
      const [roi, eff] = await Promise.all([
        fetch(`${API_BASE}/analytics/vehicle-roi`, { headers: authH() }).then(r => r.json()),
        fetch(`${API_BASE}/analytics/fuel-efficiency`, { headers: authH() }).then(r => r.json()),
      ]);
      setRoiData(Array.isArray(roi) ? roi : []);
      setEffData(Array.isArray(eff) ? eff : []);
      setLoaded(true);
    } finally {
      setRoiLoading(false);
      setEffLoading(false);
    }
  };

  const downloadCSV = async (url: string, filename: string, setL: (v: boolean) => void) => {
    setL(true);
    try {
      const res = await fetch(`${API_BASE}${url}`, { headers: authH() });
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    } finally {
      setL(false);
    }
  };

  const roiColor = (roi: number | null) => {
    if (roi === null) return 'text-slate-500';
    if (roi > 0.5) return 'text-emerald-400';
    if (roi > 0) return 'text-amber-400';
    return 'text-red-400';
  };

  const effBar = (eff: number | null, max = 20) => {
    if (eff === null) return 0;
    return Math.min((eff / max) * 100, 100);
  };

  return (
    <div class="space-y-8">
      <div class="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 class="text-2xl font-bold text-slate-100">Reports & Analytics</h2>
          <p class="text-slate-400 text-sm mt-1">Vehicle ROI, Fuel Efficiency, and Exportable Reports</p>
        </div>
        <div class="flex gap-3 flex-wrap">
          <button
            class="btn-primary shadow-lg shadow-primary/20"
            onClick={loadAll}
            disabled={roiLoading() || effLoading()}
          >
            {roiLoading() || effLoading() ? '⟳ Loading...' : '⟳ Refresh Analytics'}
          </button>
          <button
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded transition-colors disabled:opacity-50 shadow-lg flex items-center gap-2"
            onClick={() => downloadCSV('/analytics/export/dashboard-report', 'transitops_dashboard_report.csv', setCsvLoading)}
            disabled={csvLoading()}
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {csvLoading() ? 'Exporting...' : 'Dashboard CSV'}
          </button>
          <button
            class="bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium px-4 py-2 rounded transition-colors disabled:opacity-50 shadow-lg flex items-center gap-2"
            onClick={() => downloadCSV('/analytics/export/fuel-report', 'transitops_fuel_report.csv', setFuelCsvLoading)}
            disabled={fuelCsvLoading()}
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {fuelCsvLoading() ? 'Exporting...' : 'Fuel Report CSV'}
          </button>
        </div>
      </div>

      <Show when={!loaded()}>
        <div class="card border-dashed border-slate-600 text-center py-16">
          <p class="text-slate-400 text-lg">Click <strong class="text-primary">Refresh Analytics</strong> to load vehicle performance data.</p>
          <p class="text-slate-500 text-sm mt-2">ROI and Fuel Efficiency calculations run live against all trip and log records.</p>
        </div>
      </Show>

      <Show when={loaded()}>
        {/* Vehicle ROI Grid */}
        <div class="space-y-4">
          <h3 class="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-3">
            Vehicle ROI Analysis
            <span class="text-xs text-slate-500 font-normal ml-3">ROI = (Revenue − (Maintenance + Fuel)) ÷ Acquisition Cost</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <For each={roiData()} fallback={<p class="text-slate-500 col-span-3 text-center py-6">No vehicle ROI data available.</p>}>
              {(v: any) => (
                <div class="card hover:border-slate-600 transition-colors">
                  <div class="flex justify-between items-start">
                    <div>
                      <p class="font-bold text-slate-200 font-mono">{v.registration_number}</p>
                      <p class="text-slate-500 text-xs mt-0.5">Acq. Cost: ${v.acquisition_cost?.toLocaleString() ?? '—'}</p>
                    </div>
                    <div class="text-right">
                      <p class={`text-2xl font-extrabold ${roiColor(v.roi)}`}>
                        {v.roi_pct !== null ? `${v.roi_pct > 0 ? '+' : ''}${v.roi_pct}%` : 'N/A'}
                      </p>
                      <p class="text-xs text-slate-500">ROI</p>
                    </div>
                  </div>
                  <div class="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-slate-700 text-xs">
                    <div>
                      <span class="text-slate-500">Revenue</span>
                      <p class="text-slate-300 font-semibold">${v.total_revenue?.toFixed(2)}</p>
                    </div>
                    <div>
                      <span class="text-slate-500">Fuel Cost</span>
                      <p class="text-red-400 font-semibold">-${v.total_fuel_cost?.toFixed(2)}</p>
                    </div>
                    <div>
                      <span class="text-slate-500">Maintenance</span>
                      <p class="text-red-400 font-semibold">-${v.total_maintenance_cost?.toFixed(2)}</p>
                    </div>
                    <div>
                      <span class="text-slate-500">Net</span>
                      <p class={`font-semibold ${(v.total_revenue - v.total_operational_cost) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        ${(v.total_revenue - v.total_operational_cost).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>

        {/* Fuel Efficiency Table */}
        <div class="space-y-4">
          <h3 class="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-3">
            Fuel Efficiency Tracker
            <span class="text-xs text-slate-500 font-normal ml-3">km per liter consumed</span>
          </h3>
          <div class="card p-0 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="bg-slate-900/50 border-b border-slate-700">
                  {['Vehicle', 'Make / Model', 'Distance (km)', 'Fuel Used (L)', 'Fuel Cost', 'Efficiency'].map(h => (
                    <th class="px-5 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-700/40">
                <For each={effData()} fallback={<tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">No efficiency data available.</td></tr>}>
                  {(v: any) => (
                    <tr class="hover:bg-slate-700/20 transition-colors">
                      <td class="px-5 py-3 text-slate-200 font-mono font-bold">{v.registration_number}</td>
                      <td class="px-5 py-3 text-slate-400">{[v.make, v.model].filter(Boolean).join(' ') || '—'}</td>
                      <td class="px-5 py-3 text-slate-300">{v.total_distance_km?.toLocaleString()} km</td>
                      <td class="px-5 py-3 text-slate-300">{v.total_fuel_liters} L</td>
                      <td class="px-5 py-3 text-primary font-semibold">${v.total_fuel_cost?.toFixed(2)}</td>
                      <td class="px-5 py-3">
                        <div class="flex items-center gap-3">
                          <div class="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              class={`h-full rounded-full ${v.fuel_efficiency_km_per_liter >= 12 ? 'bg-emerald-500' : v.fuel_efficiency_km_per_liter >= 6 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${effBar(v.fuel_efficiency_km_per_liter)}%` }}
                            ></div>
                          </div>
                          <span class={`font-bold text-sm ${v.fuel_efficiency_km_per_liter >= 12 ? 'text-emerald-400' : v.fuel_efficiency_km_per_liter >= 6 ? 'text-amber-400' : 'text-red-400'}`}>
                            {v.fuel_efficiency_km_per_liter !== null ? `${v.fuel_efficiency_km_per_liter} km/L` : 'N/A'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default AnalyticsView;
