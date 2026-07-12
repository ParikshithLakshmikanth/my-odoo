import type { Component } from 'solid-js';
import { createSignal, For, Show } from 'solid-js';
import { store, apiCall, fetchAllData } from '../context/Store';

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    Available: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'On Trip': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'In Shop': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    Retired: 'bg-slate-600/30 text-slate-500 border-slate-600/30',
  };
  return `px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wide ${map[status] ?? 'bg-slate-700 text-slate-400 border-slate-600'}`;
};

const VehicleRegistry: Component = () => {
  const [showForm, setShowForm] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [filterStatus, setFilterStatus] = createSignal('');
  const [filterType, setFilterType] = createSignal('');

  const [form, setForm] = createSignal({
    registration_number: '', name: '', make: '', model: '',
    year: '', type: '', category: '', fuel_type: '',
    max_load_capacity: '', acquisition_cost: '', status: 'Available',
  });

  const filteredVehicles = () => (store.vehicles as any[]).filter(v => {
    if (filterStatus() && v.status !== filterStatus()) return false;
    if (filterType() && v.type !== filterType()) return false;
    return true;
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    try {
      const f = form();
      await apiCall('/vehicles/', {
        method: 'POST',
        body: JSON.stringify({
          ...f,
          year: f.year ? parseInt(f.year) : null,
          max_load_capacity: f.max_load_capacity ? parseFloat(f.max_load_capacity) : null,
          max_capacity: f.max_load_capacity ? parseFloat(f.max_load_capacity) : null,
          acquisition_cost: f.acquisition_cost ? parseFloat(f.acquisition_cost) : null,
          license_plate: f.registration_number,
        }),
      });
      setShowForm(false);
      setForm({ registration_number: '', name: '', make: '', model: '', year: '', type: '', category: '', fuel_type: '', max_load_capacity: '', acquisition_cost: '', status: 'Available' });
      await fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-slate-100">Vehicle Registry</h2>
          <p class="text-slate-400 text-sm mt-1">{store.vehicles.length} vehicles registered</p>
        </div>
        <button class="btn-primary shadow-lg shadow-primary/20" onClick={() => setShowForm(!showForm())}>
          {showForm() ? '✕ Cancel' : '+ Register Vehicle'}
        </button>
      </div>

      {/* Registration Form */}
      <Show when={showForm()}>
        <form onSubmit={handleSubmit} class="card border-primary/30 bg-slate-800/80">
          <h3 class="font-semibold text-slate-200 mb-5">New Vehicle Registration</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Registration Number *', key: 'registration_number', required: true },
              { label: 'Vehicle Name', key: 'name' },
              { label: 'Make', key: 'make' },
              { label: 'Model', key: 'model' },
              { label: 'Year', key: 'year', type: 'number' },
              { label: 'Type (e.g. Truck, Van)', key: 'type' },
              { label: 'Category', key: 'category' },
              { label: 'Fuel Type', key: 'fuel_type' },
              { label: 'Max Load Capacity (kg)', key: 'max_load_capacity', type: 'number' },
              { label: 'Acquisition Cost ($)', key: 'acquisition_cost', type: 'number' },
            ].map(({ label, key, type, required }) => (
              <div>
                <label class="label-text">{label}</label>
                <input
                  type={type ?? 'text'}
                  class="input-field"
                  value={(form() as any)[key]}
                  onInput={(e) => setForm({ ...form(), [key]: e.currentTarget.value })}
                  required={required}
                />
              </div>
            ))}
            <div>
              <label class="label-text">Status</label>
              <select class="input-field" value={form().status} onInput={(e) => setForm({ ...form(), status: e.currentTarget.value })}>
                <option>Available</option><option>In Shop</option><option>Retired</option>
              </select>
            </div>
          </div>
          <div class="mt-5 flex justify-end">
            <button type="submit" class="btn-primary" disabled={loading()}>
              {loading() ? 'Registering...' : 'Register Vehicle'}
            </button>
          </div>
        </form>
      </Show>

      {/* Filters */}
      <div class="flex gap-3 flex-wrap">
        <select class="input-field max-w-[180px]" value={filterStatus()} onInput={(e) => setFilterStatus(e.currentTarget.value)}>
          <option value="">All Statuses</option>
          <option>Available</option><option>On Trip</option><option>In Shop</option><option>Retired</option>
        </select>
        <input class="input-field max-w-[180px]" placeholder="Filter by type..." value={filterType()} onInput={(e) => setFilterType(e.currentTarget.value)} />
      </div>

      {/* Table */}
      <div class="card p-0 overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-900/60 border-b border-slate-700">
              {['Registration', 'Name / Make / Model', 'Year', 'Type', 'Category', 'Fuel', 'Max Load', 'Odometer', 'Acq. Cost', 'Status'].map(h => (
                <th class="px-4 py-3 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/40">
            <For each={filteredVehicles()} fallback={<tr><td colspan="10" class="px-4 py-8 text-center text-slate-500">No vehicles match the current filters.</td></tr>}>
              {(v: any) => (
                <tr class="hover:bg-slate-700/20 transition-colors">
                  <td class="px-4 py-3 font-mono text-sm font-bold text-slate-200">{v.registration_number ?? v.license_plate}</td>
                  <td class="px-4 py-3">
                    <div class="text-slate-200 font-medium text-sm">{v.name ?? '—'}</div>
                    <div class="text-slate-500 text-xs">{[v.make, v.model].filter(Boolean).join(' ')}</div>
                  </td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.year ?? '—'}</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.type ?? '—'}</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.category ?? '—'}</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.fuel_type ?? '—'}</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.max_load_capacity ?? v.max_capacity ?? '—'} kg</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.current_odometer?.toLocaleString() ?? '—'} km</td>
                  <td class="px-4 py-3 text-slate-300 text-sm">{v.acquisition_cost ? `$${v.acquisition_cost.toLocaleString()}` : '—'}</td>
                  <td class="px-4 py-3"><span class={statusBadge(v.status)}>{v.status}</span></td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VehicleRegistry;
