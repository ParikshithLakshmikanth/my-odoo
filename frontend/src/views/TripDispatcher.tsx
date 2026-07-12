import type { Component } from 'solid-js';
import { createSignal, createMemo, For, Show } from 'solid-js';
import { store, apiCall, fetchAllData } from '../context/Store';

const TripDispatcher: Component = () => {
  const [source, setSource] = createSignal('');
  const [dest, setDest] = createSignal('');
  const [driverId, setDriverId] = createSignal('');
  const [vehicleId, setVehicleId] = createSignal('');
  const [cargoWeight, setCargoWeight] = createSignal<number>(0);
  const [distance, setDistance] = createSignal<number>(0);
  const [loading, setLoading] = createSignal(false);

  const selectedVehicle = createMemo(() => store.vehicles.find((v: any) => v.id === vehicleId()));
  
  const capacityError = createMemo(() => {
    const v: any = selectedVehicle();
    if (v && cargoWeight() > v.max_capacity) {
      return cargoWeight() - v.max_capacity;
    }
    return 0;
  });

  const getVehiclePlate = (id: string) => {
    const v: any = store.vehicles.find((v: any) => v.id === id);
    return v ? `${v.license_plate}` : id.substring(0,8);
  };
  const getDriverName = (id: string) => {
    const d: any = store.drivers.find((d: any) => d.id === id);
    return d ? d.name : id.substring(0,8);
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (capacityError() > 0) return;
    
    setLoading(true);
    try {
      const trip = await apiCall('/trips/', {
        method: 'POST',
        body: JSON.stringify({
          trip_number: `TRP-${Math.floor(10000 + Math.random() * 90000)}`,
          source: source(),
          destination: dest(),
          driver_id: driverId(),
          vehicle_id: vehicleId(),
          cargo_weight: cargoWeight(),
          planned_distance: distance()
        })
      });
      
      // Dispatch immediately based on UI flow
      await apiCall(`/trips/${trip.id}/dispatch`, { method: 'PATCH' });

      setSource('');
      setDest('');
      setDriverId('');
      setVehicleId('');
      setCargoWeight(0);
      setDistance(0);
      
      await fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Draft': return 'border-slate-600 bg-slate-800 text-slate-300';
      case 'Dispatched': return 'border-primary bg-primary/10 text-primary-hover';
      case 'In Progress': return 'border-blue-500 bg-blue-500/10 text-blue-400';
      case 'Completed': return 'border-emerald-500 bg-emerald-500/10 text-emerald-400';
      case 'Cancelled': return 'border-red-500 bg-red-500/10 text-red-400';
      default: return 'border-slate-600 bg-slate-800 text-slate-300';
    }
  };

  return (
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 h-full">
      <div class="xl:col-span-4 space-y-6">
        <h2 class="text-2xl font-semibold text-slate-100">Dispatch Trip</h2>
        <form class="card space-y-5" onSubmit={handleSubmit}>
          
          <Show when={capacityError() > 0}>
            <div class="bg-red-500/10 border border-red-500/50 rounded-md p-4 text-red-300 text-sm font-medium flex items-start gap-3 shadow-lg transition-all animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              <span>Capacity exceeded by {capacityError()} kg — dispatch blocked. Please adjust the load or select a larger vehicle.</span>
            </div>
          </Show>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="label-text">Source</label>
              <input type="text" class="input-field" placeholder="Origin" value={source()} onInput={(e) => setSource(e.currentTarget.value)} required />
            </div>
            <div>
              <label class="label-text">Destination</label>
              <input type="text" class="input-field" placeholder="Dest" value={dest()} onInput={(e) => setDest(e.currentTarget.value)} required />
            </div>
          </div>

          <div>
            <label class="label-text">Driver</label>
            <select class="input-field" value={driverId()} onInput={(e) => setDriverId(e.currentTarget.value)} required>
              <option value="" disabled>-- Select Driver --</option>
              <For each={store.drivers.filter((d: any) => d.status === 'Available')}>
                {(d: any) => <option value={d.id}>{d.name} (Safety: {d.safety_score})</option>}
              </For>
            </select>
          </div>

          <div>
            <label class="label-text">Vehicle</label>
            <select class="input-field" value={vehicleId()} onInput={(e) => setVehicleId(e.currentTarget.value)} required>
              <option value="" disabled>-- Select Vehicle --</option>
              <For each={store.vehicles.filter((v: any) => v.status === 'Available')}>
                {(v: any) => <option value={v.id}>{v.make} {v.model} - {v.license_plate} (Max: {v.max_capacity}kg)</option>}
              </For>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="label-text">Cargo Weight (kg)</label>
              <input type="number" class="input-field" min="0" step="0.1" value={cargoWeight()} onInput={(e) => setCargoWeight(parseFloat(e.currentTarget.value) || 0)} required />
            </div>
            <div>
              <label class="label-text">Distance (km)</label>
              <input type="number" class="input-field" min="0" step="0.1" value={distance()} onInput={(e) => setDistance(parseFloat(e.currentTarget.value) || 0)} required />
            </div>
          </div>

          <button type="submit" class="btn-primary w-full text-lg py-3 mt-4 shadow-lg shadow-primary/20" disabled={loading() || capacityError() > 0 || !source() || !dest() || !driverId() || !vehicleId()}>
            {loading() ? 'Dispatching...' : 'Dispatch Trip'}
          </button>
        </form>
      </div>

      <div class="xl:col-span-8 flex flex-col h-full overflow-hidden">
        <h2 class="text-2xl font-semibold text-slate-100 mb-6">Live Dispatch Board</h2>
        <div class="flex-1 overflow-y-auto pr-2 grid grid-cols-1 md:grid-cols-2 gap-5 items-start content-start pb-10">
          <For each={store.trips.slice().reverse()} fallback={<div class="col-span-full text-center text-slate-500 py-10">No trips recorded.</div>}>
            {(trip: any) => (
              <div class={`bg-slate-800 border-l-4 rounded-r-lg p-5 shadow-lg flex flex-col gap-3 transition-colors ${getStatusColor(trip.status)}`}>
                <div class="flex justify-between items-start">
                  <div>
                    <h3 class="font-bold text-lg text-slate-100 tracking-wide">{trip.trip_number}</h3>
                    <p class="text-xs text-slate-400 font-mono mt-0.5">{new Date(trip.created_at).toLocaleString()}</p>
                  </div>
                  <span class="px-2.5 py-1 bg-slate-900 rounded text-xs font-bold uppercase tracking-wider shadow-inner">{trip.status}</span>
                </div>
                
                <div class="flex items-center gap-3 text-sm mt-1">
                  <span class="font-semibold text-slate-200">{trip.source}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  <span class="font-semibold text-slate-200">{trip.destination}</span>
                </div>

                <div class="grid grid-cols-2 gap-y-3 gap-x-2 mt-3 pt-4 border-t border-slate-700/50 text-sm bg-slate-900/30 p-3 rounded-md">
                  <div class="flex flex-col">
                    <span class="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Driver</span>
                    <span class="text-slate-300 font-medium truncate">{getDriverName(trip.driver_id)}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Vehicle</span>
                    <span class="text-slate-300 font-medium truncate">{getVehiclePlate(trip.vehicle_id)}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Cargo</span>
                    <span class="text-slate-300 font-medium">{trip.cargo_weight} kg</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Distance</span>
                    <span class="text-slate-300 font-medium">{trip.planned_distance || 0} km</span>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
};

export default TripDispatcher;
