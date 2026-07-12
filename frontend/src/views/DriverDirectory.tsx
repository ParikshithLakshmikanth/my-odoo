import type { Component } from 'solid-js';
import { createSignal, For } from 'solid-js';
import { store, apiCall, fetchAllData } from '../context/Store';

const DriverDirectory: Component = () => {
  const [name, setName] = createSignal('');
  const [licenseNumber, setLicenseNumber] = createSignal('');
  const [licenseCategory, setLicenseCategory] = createSignal('');
  const [licenseExpiryDate, setLicenseExpiryDate] = createSignal('');
  const [contactNumber, setContactNumber] = createSignal('');
  const [status, setStatus] = createSignal('Available');
  const [loading, setLoading] = createSignal(false);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Available': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'On Trip': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Off Duty': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      case 'Suspended': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiCall('/drivers/', {
        method: 'POST',
        body: JSON.stringify({
          name: name(),
          license_number: licenseNumber(),
          license_category: licenseCategory(),
          license_expiry_date: licenseExpiryDate(),
          contact_number: contactNumber(),
          status: status(),
        })
      });
      setName('');
      setLicenseNumber('');
      setLicenseCategory('');
      setLicenseExpiryDate('');
      setContactNumber('');
      setStatus('Available');
      await fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="space-y-6">
      <div class="flex justify-between items-center mb-2">
        <h2 class="text-2xl font-semibold text-slate-100">Driver Directory</h2>
      </div>

      <form class="card space-y-4" onSubmit={handleSubmit}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label-text">Full Name</label>
            <input class="input-field" value={name()} onInput={(e) => setName(e.currentTarget.value)} required />
          </div>
          <div>
            <label class="label-text">License Number</label>
            <input class="input-field" value={licenseNumber()} onInput={(e) => setLicenseNumber(e.currentTarget.value)} required />
          </div>
          <div>
            <label class="label-text">License Category</label>
            <input class="input-field" value={licenseCategory()} onInput={(e) => setLicenseCategory(e.currentTarget.value)} />
          </div>
          <div>
            <label class="label-text">License Expiry</label>
            <input type="date" class="input-field" value={licenseExpiryDate()} onInput={(e) => setLicenseExpiryDate(e.currentTarget.value)} required />
          </div>
          <div>
            <label class="label-text">Contact Number</label>
            <input class="input-field" value={contactNumber()} onInput={(e) => setContactNumber(e.currentTarget.value)} />
          </div>
          <div>
            <label class="label-text">Status</label>
            <select class="input-field" value={status()} onInput={(e) => setStatus(e.currentTarget.value)}>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="Off Duty">Off Duty</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
        <button class="btn-primary" disabled={loading()}>{loading() ? 'Saving...' : 'Add New Driver'}</button>
      </form>

      <div class="card overflow-x-auto p-0">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-900/50 border-b border-slate-700">
              <th class="p-4 text-slate-400 font-medium text-sm">Driver Info</th>
              <th class="p-4 text-slate-400 font-medium text-sm">Contact</th>
              <th class="p-4 text-slate-400 font-medium text-sm">Licence</th>
              <th class="p-4 text-slate-400 font-medium text-sm">Safety Score</th>
              <th class="p-4 text-slate-400 font-medium text-sm">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            <For each={store.drivers} fallback={<tr><td colspan="5" class="p-8 text-center text-slate-500">No drivers loaded.</td></tr>}>
              {(driver: any) => (
                <tr class="hover:bg-slate-750/30 transition-colors">
                  <td class="p-4">
                    <div class="font-medium text-slate-200">{driver.name}</div>
                    <div class="text-xs text-slate-500 font-mono mt-1">ID: {driver.id.substring(0,8)}</div>
                  </td>
                  <td class="p-4 text-sm text-slate-300">
                    <div>{driver.contact_number || 'N/A'}</div>
                  </td>
                  <td class="p-4">
                    <div class="text-sm font-medium text-slate-200 tracking-wide">{driver.license_number}</div>
                    <div class="text-xs text-slate-500 mt-1">Exp: <span class={new Date(driver.license_expiry_date) < new Date() ? 'text-red-400 font-medium' : ''}>{driver.license_expiry_date}</span></div>
                  </td>
                  <td class="p-4">
                    <div class="flex items-center gap-3">
                      <div class="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div class={`h-full ${driver.safety_score >= 80 ? 'bg-emerald-500' : driver.safety_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${driver.safety_score}%` }}></div>
                      </div>
                      <span class="text-xs font-bold text-slate-300">{driver.safety_score}</span>
                    </div>
                  </td>
                  <td class="p-4">
                    <span class={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(driver.status)} tracking-wide`}>
                      {driver.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DriverDirectory;
