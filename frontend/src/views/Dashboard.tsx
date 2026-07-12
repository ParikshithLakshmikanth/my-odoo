import type { Component } from 'solid-js';
import { For, Show } from 'solid-js';
import { store } from '../context/Store';

interface KpiCardProps { label: string; value: string | number; sub?: string; accent?: boolean; icon: string; }

const KpiCard = (props: KpiCardProps) => (
  <div class={`bg-slate-800 border rounded-xl p-5 flex items-start gap-4 shadow-lg ${props.accent ? 'border-primary/40' : 'border-slate-700'}`}>
    <div class={`p-3 rounded-lg shrink-0 ${props.accent ? 'bg-primary/15 text-primary' : 'bg-slate-700 text-slate-300'}`} innerHTML={props.icon}></div>
    <div>
      <p class="text-slate-400 text-xs font-medium uppercase tracking-wider">{props.label}</p>
      <p class={`text-3xl font-bold mt-1 ${props.accent ? 'text-primary' : 'text-slate-100'}`}>{props.value}</p>
      <Show when={props.sub}><p class="text-slate-500 text-xs mt-1">{props.sub}</p></Show>
    </div>
  </div>
);

const iconSvg = (path: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="${path}"/></svg>`;

const tripStatusBadge = (status: string) => {
  const map: Record<string, string> = {
    Draft: 'bg-slate-700 text-slate-300',
    Dispatched: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    'In Progress': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    Completed: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    Cancelled: 'bg-red-500/20 text-red-400 border border-red-500/30',
    Delayed: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  };
  return map[status] ?? 'bg-slate-700 text-slate-300';
};

const Dashboard: Component = () => {
  const d = () => store.dashboard;

  const getDriverName = (id: string) => (store.drivers.find((d: any) => d.id === id) as any)?.name ?? id?.substring(0,8);
  const getVehiclePlate = (id: string) => (store.vehicles.find((v: any) => v.id === id) as any)?.registration_number 
    ?? (store.vehicles.find((v: any) => v.id === id) as any)?.license_plate 
    ?? id?.substring(0,8);

  return (
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-slate-100">Operations Dashboard</h2>
          <p class="text-slate-400 text-sm mt-1">Real-time fleet status overview</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          label="Active Vehicles"
          value={d()?.vehicles_on_trip ?? '—'}
          icon={iconSvg("M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1")}
          accent
        />
        <KpiCard
          label="Available"
          value={d()?.available_vehicles ?? '—'}
          sub="vehicles ready"
          icon={iconSvg("M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z")}
        />
        <KpiCard
          label="In Shop"
          value={d()?.vehicles_in_maintenance ?? '—'}
          sub="under maintenance"
          icon={iconSvg("M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z")}
        />
        <KpiCard
          label="Active Trips"
          value={d()?.active_trips ?? '—'}
          icon={iconSvg("M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4")}
          accent
        />
        <KpiCard
          label="Pending"
          value={d()?.pending_trips ?? '—'}
          sub="draft trips"
          icon={iconSvg("M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z")}
        />
        <KpiCard
          label="Fleet Utilization"
          value={`${d()?.fleet_utilization_pct ?? 0}%`}
          sub="on-road usage"
          icon={iconSvg("M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z")}
          accent
        />
      </div>

      {/* Driver KPIs row */}
      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <KpiCard
          label="Drivers On Duty"
          value={d()?.drivers_on_duty ?? '—'}
          icon={iconSvg("M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z")}
          accent
        />
        <KpiCard
          label="Available Drivers"
          value={d()?.available_drivers ?? '—'}
          icon={iconSvg("M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0")}
        />
        <KpiCard
          label="Total Fleet"
          value={d()?.total_vehicles ?? '—'}
          sub="registered vehicles"
          icon={iconSvg("M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10")}
        />
      </div>

      {/* Recent Trips Table */}
      <div class="bg-slate-800 border border-slate-700 rounded-xl shadow-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <h3 class="font-semibold text-slate-200">Recent Trips</h3>
          <span class="text-xs text-slate-500">{store.trips.length} total</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-900/50 border-b border-slate-700">
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Trip #</th>
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Route</th>
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Driver</th>
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Vehicle</th>
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Priority</th>
                <th class="px-5 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-700/50">
              <For each={(store.trips as any[]).slice().reverse().slice(0, 10)}
                fallback={<tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">No trips recorded yet.</td></tr>}
              >
                {(trip: any) => (
                  <tr class="hover:bg-slate-700/20 transition-colors">
                    <td class="px-5 py-3 text-slate-200 font-mono text-sm font-medium">{trip.trip_number}</td>
                    <td class="px-5 py-3 text-sm">
                      <span class="text-slate-300">{trip.source}</span>
                      <span class="text-slate-600 mx-1">→</span>
                      <span class="text-slate-300">{trip.destination}</span>
                    </td>
                    <td class="px-5 py-3 text-slate-400 text-sm">{getDriverName(trip.driver_id)}</td>
                    <td class="px-5 py-3 text-slate-400 text-sm font-mono">{getVehiclePlate(trip.vehicle_id)}</td>
                    <td class="px-5 py-3">
                      <span class="text-xs text-slate-400 font-medium">{trip.priority ?? 'Normal'}</span>
                    </td>
                    <td class="px-5 py-3">
                      <span class={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${tripStatusBadge(trip.status)}`}>
                        {trip.status}
                      </span>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
