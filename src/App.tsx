import { Component, createSignal, onMount, Show } from 'solid-js';
import DriverDirectory from './views/DriverDirectory';
import TripDispatcher from './views/TripDispatcher';
import MaintenancePanel from './views/MaintenancePanel';
import { fetchAllData, store, clearError } from './context/Store';

const App: Component = () => {
  const [activeTab, setActiveTab] = createSignal('dispatch');

  onMount(() => {
    fetchAllData();
  });

  return (
    <div class="min-h-screen flex flex-col bg-slate-900 text-slate-200">
      <header class="bg-slate-850 border-b border-slate-700 p-4 shadow-sm flex items-center justify-between">
        <h1 class="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <span class="text-primary">Transit</span>Ops
        </h1>
        <nav class="flex gap-2">
          <button 
            class={`px-4 py-2 rounded font-medium transition-colors ${activeTab() === 'dispatch' ? 'bg-primary text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
            onClick={() => setActiveTab('dispatch')}
          >
            Trip Dispatch
          </button>
          <button 
            class={`px-4 py-2 rounded font-medium transition-colors ${activeTab() === 'drivers' ? 'bg-primary text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
            onClick={() => setActiveTab('drivers')}
          >
            Drivers
          </button>
          <button 
            class={`px-4 py-2 rounded font-medium transition-colors ${activeTab() === 'maintenance' ? 'bg-primary text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
            onClick={() => setActiveTab('maintenance')}
          >
            Maintenance
          </button>
        </nav>
      </header>

      <Show when={store.error}>
        <div class="bg-red-900/40 border-l-4 border-red-500 text-red-200 p-4 m-6 mb-0 rounded shadow-lg flex justify-between items-center transition-all">
          <div class="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p class="font-medium">{store.error}</p>
          </div>
          <button onClick={clearError} class="text-red-400 hover:text-red-200 font-bold text-xl px-2">&times;</button>
        </div>
      </Show>

      <main class="flex-1 p-6 overflow-auto">
        <Show when={activeTab() === 'dispatch'}><TripDispatcher /></Show>
        <Show when={activeTab() === 'drivers'}><DriverDirectory /></Show>
        <Show when={activeTab() === 'maintenance'}><MaintenancePanel /></Show>
      </main>
    </div>
  );
};

export default App;
