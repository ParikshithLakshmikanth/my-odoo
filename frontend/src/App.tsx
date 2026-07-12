import type { Component } from 'solid-js';
import { createSignal, onMount, Show } from 'solid-js';
import { authStore, logout, store, clearError, fetchAllData, hasRole } from './context/Store';

// Views
import LoginView from './views/LoginView';
import Dashboard from './views/Dashboard';
import DriverDirectory from './views/DriverDirectory';
import TripDispatcher from './views/TripDispatcher';
import MaintenancePanel from './views/MaintenancePanel';
import VehicleRegistry from './views/VehicleRegistry';
import FuelExpensePanel from './views/FuelExpensePanel';
import AnalyticsView from './views/AnalyticsView';

type TabId = 'dashboard' | 'dispatch' | 'drivers' | 'vehicles' | 'maintenance' | 'fuel' | 'analytics';

interface NavItem { id: TabId; label: string; icon: string; roles?: string[]; }

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'vehicles', label: 'Vehicles', icon: '🚛', roles: ['fleet_manager', 'admin'] },
  { id: 'dispatch', label: 'Trip Dispatch', icon: '📍', roles: ['fleet_manager', 'dispatcher', 'admin'] },
  { id: 'drivers', label: 'Drivers', icon: '👤', roles: ['fleet_manager', 'dispatcher', 'safety_officer', 'admin'] },
  { id: 'maintenance', label: 'Maintenance', icon: '🔧', roles: ['fleet_manager', 'safety_officer', 'admin'] },
  { id: 'fuel', label: 'Fuel & Expenses', icon: '⛽', roles: ['fleet_manager', 'financial_analyst', 'dispatcher', 'admin'] },
  { id: 'analytics', label: 'Analytics', icon: '📈', roles: ['fleet_manager', 'financial_analyst', 'admin'] },
];

const App: Component = () => {
  const [activeTab, setActiveTab] = createSignal<TabId>('dashboard');

  onMount(async () => {
    if (authStore.isAuthenticated) {
      await fetchAllData();
    }
  });

  const handleTabChange = (id: TabId) => {
    clearError();
    setActiveTab(id);
  };

  const visibleNav = () => NAV_ITEMS.filter(item =>
    !item.roles || hasRole(...item.roles)
  );

  return (
    <Show when={authStore.isAuthenticated} fallback={<LoginView />}>
      <div class="min-h-screen flex flex-col bg-slate-900 text-slate-200">
        {/* Top Header */}
        <header class="bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center justify-between shadow-md shrink-0 z-10">
          <div class="flex items-center gap-3">
            <div class="p-1.5 bg-primary/20 rounded-lg border border-primary/30">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <h1 class="text-xl font-bold text-slate-100"><span class="text-primary">Transit</span>Ops</h1>
          </div>

          <nav class="hidden md:flex items-center gap-1">
            {visibleNav().map(item => (
              <button
                class={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab() === item.id
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}
                onClick={() => handleTabChange(item.id)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <p class="text-sm font-medium text-slate-200">{authStore.user?.full_name}</p>
              <p class="text-xs text-primary font-semibold uppercase tracking-wider">{authStore.user?.role?.replace('_', ' ')}</p>
            </div>
            <button
              onClick={logout}
              class="bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Sign Out
            </button>
          </div>
        </header>

        {/* Mobile Nav */}
        <div class="md:hidden flex overflow-x-auto gap-1 px-4 py-2 bg-slate-800 border-b border-slate-700 shrink-0">
          {visibleNav().map(item => (
            <button
              class={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab() === item.id ? 'bg-primary text-white' : 'text-slate-400 bg-slate-700'
              }`}
              onClick={() => handleTabChange(item.id)}
            >
              <span>{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Error Banner */}
        <Show when={store.error}>
          <div class="bg-red-900/40 border-b border-red-500/30 text-red-200 px-6 py-3 flex justify-between items-center">
            <div class="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              <p class="text-sm font-medium">{store.error}</p>
            </div>
            <button onClick={clearError} class="text-red-400 hover:text-red-200 font-bold text-xl px-2 leading-none">&times;</button>
          </div>
        </Show>

        {/* Main Content */}
        <main class="flex-1 p-6 overflow-auto">
          <Show when={activeTab() === 'dashboard'}><Dashboard /></Show>
          <Show when={activeTab() === 'vehicles' && hasRole('fleet_manager', 'admin')}><VehicleRegistry /></Show>
          <Show when={activeTab() === 'dispatch'}><TripDispatcher /></Show>
          <Show when={activeTab() === 'drivers'}><DriverDirectory /></Show>
          <Show when={activeTab() === 'maintenance'}><MaintenancePanel /></Show>
          <Show when={activeTab() === 'fuel' && hasRole('fleet_manager', 'financial_analyst', 'dispatcher', 'admin')}><FuelExpensePanel /></Show>
          <Show when={activeTab() === 'analytics' && hasRole('fleet_manager', 'financial_analyst', 'admin')}><AnalyticsView /></Show>
          {/* Access Denied fallback */}
          <Show when={
            (activeTab() === 'vehicles' && !hasRole('fleet_manager', 'admin')) ||
            (activeTab() === 'fuel' && !hasRole('fleet_manager', 'financial_analyst', 'dispatcher', 'admin')) ||
            (activeTab() === 'analytics' && !hasRole('fleet_manager', 'financial_analyst', 'admin'))
          }>
            <div class="flex flex-col items-center justify-center h-64 text-center">
              <div class="text-5xl mb-4">🔒</div>
              <h3 class="text-xl font-bold text-slate-300">Access Restricted</h3>
              <p class="text-slate-500 mt-2 text-sm">Your role (<strong class="text-primary">{authStore.user?.role}</strong>) does not have permission to view this section.</p>
            </div>
          </Show>
        </main>
      </div>
    </Show>
  );
};

export default App;
