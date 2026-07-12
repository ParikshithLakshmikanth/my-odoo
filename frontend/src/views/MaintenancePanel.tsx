import type { Component } from 'solid-js';
import { createSignal, For } from 'solid-js';
import { store, apiCall, fetchAllData } from '../context/Store';

const MaintenancePanel: Component = () => {
  const [vehicleId, setVehicleId] = createSignal('');
  const [desc, setDesc] = createSignal('');
  const [maintType, setMaintType] = createSignal('');
  const [loading, setLoading] = createSignal(false);

  const activeLogs = () => store.maintenance.filter((m: any) => m.status === 'Scheduled' || m.status === 'In Progress');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiCall('/maintenance/', {
        method: 'POST',
        body: JSON.stringify({
          vehicle_id: vehicleId(),
          description: desc(),
          maintenance_type: maintType(),
          status: 'Scheduled'
        })
      });
      setVehicleId('');
      setDesc('');
      setMaintType('');
      await fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  const getVehiclePlate = (id: string) => {
    const v: any = store.vehicles.find((v: any) => v.id === id);
    return v ? `${v.make} ${v.model} (${v.license_plate})` : id.substring(0, 8);
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-1 space-y-6">
        <h2 class="text-2xl font-semibold text-slate-100">Log Service Request</h2>
        <form class="card space-y-5" onSubmit={handleSubmit}>
          <div>
            <label class="label-text">Select Vehicle</label>
            <select class="input-field" value={vehicleId()} onInput={(e) => setVehicleId(e.currentTarget.value)} required>
              <option value="" disabled>-- Choose Vehicle --</option>
              <For each={store.vehicles}>
                {(v: any) => <option value={v.id} disabled={v.status === 'On Trip'}>{v.make} {v.model} - {v.license_plate} [{v.status}]</option>}
              </For>
            </select>
          </div>
          <div>
            <label class="label-text">Maintenance Type</label>
            <input type="text" class="input-field" placeholder="e.g. Oil Change, Brake Inspection" value={maintType()} onInput={(e) => setMaintType(e.currentTarget.value)} required />
          </div>
          <div>
            <label class="label-text">Description</label>
            <textarea class="input-field min-h-[120px]" placeholder="Detailed description of issue or service needed..." value={desc()} onInput={(e) => setDesc(e.currentTarget.value)} required></textarea>
          </div>
          <button type="submit" class="btn-primary w-full py-3 shadow-lg shadow-primary/20" disabled={loading() || !vehicleId() || !desc() || !maintType()}>
            {loading() ? 'Recording...' : 'Record Maintenance'}
          </button>
        </form>
      </div>

      <div class="lg:col-span-2 space-y-6">
        <h2 class="text-2xl font-semibold text-slate-100">Active 'In Shop' Assets</h2>
        <div class="card overflow-x-auto p-0">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-900/50 border-b border-slate-700">
                <th class="p-4 text-slate-400 font-medium text-sm">Vehicle</th>
                <th class="p-4 text-slate-400 font-medium text-sm">Service Type</th>
                <th class="p-4 text-slate-400 font-medium text-sm">Status</th>
                <th class="p-4 text-slate-400 font-medium text-sm">Logged On</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-700/50">
              <For each={activeLogs()} fallback={<tr><td colspan="4" class="p-8 text-center text-slate-500">No active maintenance records. All clear!</td></tr>}>
                {(maint: any) => (
                  <tr class="hover:bg-slate-750/30 transition-colors">
                    <td class="p-4 font-medium text-slate-200">
                      <div class="flex items-center gap-3">
                        <div class="p-2 bg-slate-700 rounded text-slate-300">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
                          </svg>
                        </div>
                        <span>{getVehiclePlate(maint.vehicle_id)}</span>
                      </div>
                    </td>
                    <td class="p-4 text-slate-300 text-sm font-medium">{maint.maintenance_type || 'General'}</td>
                    <td class="p-4">
                       <span class="px-3 py-1 rounded-full text-xs font-bold border bg-orange-500/20 text-orange-400 border-orange-500/30 tracking-wide uppercase">
                        {maint.status}
                      </span>
                    </td>
                    <td class="p-4 text-slate-400 text-sm font-mono">{new Date(maint.created_at).toLocaleDateString()}</td>
                    <td class="p-4">
                      <button class="btn-primary text-xs px-3 py-2" onClick={() => apiCall(`/maintenance/${maint.id}/next`, { method: 'PATCH' }).then(fetchAllData)}>
                        Advance
                      </button>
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

export default MaintenancePanel;
