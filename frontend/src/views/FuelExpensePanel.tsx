import type { Component } from 'solid-js';
import { createSignal, For, Show } from 'solid-js';
import { store, apiCall, fetchAllData } from '../context/Store';

const FuelExpensePanel: Component = () => {
  const [activeTab, setActiveTab] = createSignal<'fuel' | 'expense'>('fuel');
  const [fuelLoading, setFuelLoading] = createSignal(false);
  const [expenseLoading, setExpenseLoading] = createSignal(false);
  const [fuelSuccess, setFuelSuccess] = createSignal(false);
  const [expenseSuccess, setExpenseSuccess] = createSignal(false);

  const [fuel, setFuel] = createSignal({
    vehicle_id: '', liters: '', cost_per_liter: '', fuel_type: '',
    odometer_reading: '', station_name: '', date: new Date().toISOString().slice(0, 10),
  });

  const [expense, setExpense] = createSignal({
    vehicle_id: '', expense_type: 'Toll', description: '',
    amount: '', date: new Date().toISOString().slice(0, 10), notes: '',
  });

  const computedTotal = () => {
    const l = parseFloat(fuel().liters);
    const c = parseFloat(fuel().cost_per_liter);
    if (isNaN(l) || isNaN(c)) return '0.00';
    return (l * c).toFixed(2);
  };

  const handleFuelSubmit = async (e: Event) => {
    e.preventDefault();
    setFuelLoading(true);
    try {
      const f = fuel();
      await apiCall('/fuel-logs/', {
        method: 'POST',
        body: JSON.stringify({
          ...f,
          liters: parseFloat(f.liters),
          cost_per_liter: parseFloat(f.cost_per_liter),
          total_cost: parseFloat(computedTotal()),
          odometer_reading: f.odometer_reading ? parseFloat(f.odometer_reading) : null,
        }),
      });
      setFuelSuccess(true);
      setTimeout(() => setFuelSuccess(false), 3000);
      setFuel({ vehicle_id: '', liters: '', cost_per_liter: '', fuel_type: '', odometer_reading: '', station_name: '', date: new Date().toISOString().slice(0, 10) });
      await fetchAllData();
    } finally {
      setFuelLoading(false);
    }
  };

  const handleExpenseSubmit = async (e: Event) => {
    e.preventDefault();
    setExpenseLoading(true);
    try {
      const ex = expense();
      await apiCall('/expenses/', {
        method: 'POST',
        body: JSON.stringify({
          ...ex,
          amount: parseFloat(ex.amount),
          vehicle_id: ex.vehicle_id || null,
        }),
      });
      setExpenseSuccess(true);
      setTimeout(() => setExpenseSuccess(false), 3000);
      setExpense({ vehicle_id: '', expense_type: 'Toll', description: '', amount: '', date: new Date().toISOString().slice(0, 10), notes: '' });
      await fetchAllData();
    } finally {
      setExpenseLoading(false);
    }
  };

  const totalFuelCost = () => (store.fuelLogs as any[]).reduce((s: number, l: any) => s + (l.total_cost || 0), 0).toFixed(2);
  const totalExpenses = () => (store.expenses as any[]).reduce((s: number, e: any) => s + (e.amount || 0), 0).toFixed(2);
  const getVehicleName = (id: string) => {
    const v: any = (store.vehicles as any[]).find((v: any) => v.id === id);
    return v ? (v.registration_number ?? v.license_plate) : id?.substring(0, 8);
  };

  return (
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-slate-100">Fuel & Expense Management</h2>
        <p class="text-slate-400 text-sm mt-1">Log operational costs and track fleet expenditure</p>
      </div>

      {/* Summary Cards */}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="card flex items-center gap-4">
          <div class="p-3 bg-primary/15 rounded-lg"><span class="text-primary font-bold text-lg">⛽</span></div>
          <div>
            <p class="text-slate-400 text-xs uppercase tracking-wider">Total Fuel Cost</p>
            <p class="text-2xl font-bold text-slate-100">${totalFuelCost()}</p>
          </div>
        </div>
        <div class="card flex items-center gap-4">
          <div class="p-3 bg-slate-700 rounded-lg"><span class="text-slate-300 font-bold text-lg">💰</span></div>
          <div>
            <p class="text-slate-400 text-xs uppercase tracking-wider">Total Expenses</p>
            <p class="text-2xl font-bold text-slate-100">${totalExpenses()}</p>
          </div>
        </div>
        <div class="card flex items-center gap-4">
          <div class="p-3 bg-emerald-500/15 rounded-lg"><span class="text-emerald-400 font-bold text-lg">📋</span></div>
          <div>
            <p class="text-slate-400 text-xs uppercase tracking-wider">Total Entries</p>
            <p class="text-2xl font-bold text-slate-100">{(store.fuelLogs as any[]).length + (store.expenses as any[]).length}</p>
          </div>
        </div>
      </div>

      {/* Tab Toggle */}
      <div class="flex gap-2 border-b border-slate-700 pb-1">
        {(['fuel', 'expense'] as const).map(tab => (
          <button
            class={`px-4 py-2 rounded-t font-medium text-sm transition-colors ${activeTab() === tab ? 'text-primary border-b-2 border-primary -mb-px' : 'text-slate-400 hover:text-slate-200'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'fuel' ? '⛽ Fuel Log' : '💰 Expense Log'}
          </button>
        ))}
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Left: Form */}
        <div>
          <Show when={activeTab() === 'fuel'}>
            <form class="card space-y-4" onSubmit={handleFuelSubmit}>
              <h3 class="font-semibold text-slate-200">Log Fuel Entry</h3>
              <Show when={fuelSuccess()}>
                <div class="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg px-4 py-2 text-sm">✓ Fuel entry recorded successfully</div>
              </Show>
              <div>
                <label class="label-text">Vehicle *</label>
                <select class="input-field" value={fuel().vehicle_id} onInput={(e) => setFuel({ ...fuel(), vehicle_id: e.currentTarget.value })} required>
                  <option value="" disabled>-- Select Vehicle --</option>
                  <For each={store.vehicles as any[]}>{(v: any) => <option value={v.id}>{v.registration_number ?? v.license_plate}</option>}</For>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label-text">Liters *</label>
                  <input type="number" step="0.01" class="input-field" placeholder="0.00" value={fuel().liters} onInput={(e) => setFuel({ ...fuel(), liters: e.currentTarget.value })} required />
                </div>
                <div>
                  <label class="label-text">Cost per Liter *</label>
                  <input type="number" step="0.001" class="input-field" placeholder="0.000" value={fuel().cost_per_liter} onInput={(e) => setFuel({ ...fuel(), cost_per_liter: e.currentTarget.value })} required />
                </div>
              </div>
              <div class="bg-slate-900/60 rounded-lg px-4 py-3 border border-slate-700 flex justify-between items-center">
                <span class="text-slate-400 text-sm">Computed Total Cost</span>
                <span class="text-primary font-bold text-lg">${computedTotal()}</span>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label-text">Fuel Type</label>
                  <input type="text" class="input-field" placeholder="Diesel / Petrol / CNG" value={fuel().fuel_type} onInput={(e) => setFuel({ ...fuel(), fuel_type: e.currentTarget.value })} />
                </div>
                <div>
                  <label class="label-text">Odometer Reading</label>
                  <input type="number" class="input-field" placeholder="km" value={fuel().odometer_reading} onInput={(e) => setFuel({ ...fuel(), odometer_reading: e.currentTarget.value })} />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label-text">Station Name</label>
                  <input type="text" class="input-field" value={fuel().station_name} onInput={(e) => setFuel({ ...fuel(), station_name: e.currentTarget.value })} />
                </div>
                <div>
                  <label class="label-text">Date *</label>
                  <input type="date" class="input-field" value={fuel().date} onInput={(e) => setFuel({ ...fuel(), date: e.currentTarget.value })} required />
                </div>
              </div>
              <button type="submit" class="btn-primary w-full" disabled={fuelLoading()}>
                {fuelLoading() ? 'Recording...' : 'Record Fuel Entry'}
              </button>
            </form>
          </Show>

          <Show when={activeTab() === 'expense'}>
            <form class="card space-y-4" onSubmit={handleExpenseSubmit}>
              <h3 class="font-semibold text-slate-200">Log Expense</h3>
              <Show when={expenseSuccess()}>
                <div class="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg px-4 py-2 text-sm">✓ Expense recorded successfully</div>
              </Show>
              <div>
                <label class="label-text">Vehicle (optional)</label>
                <select class="input-field" value={expense().vehicle_id} onInput={(e) => setExpense({ ...expense(), vehicle_id: e.currentTarget.value })}>
                  <option value="">-- No Vehicle --</option>
                  <For each={store.vehicles as any[]}>{(v: any) => <option value={v.id}>{v.registration_number ?? v.license_plate}</option>}</For>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label-text">Expense Type *</label>
                  <select class="input-field" value={expense().expense_type} onInput={(e) => setExpense({ ...expense(), expense_type: e.currentTarget.value })} required>
                    {['Toll', 'Parking', 'Repair', 'Insurance', 'Registration', 'Other'].map(t => <option>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label class="label-text">Amount ($) *</label>
                  <input type="number" step="0.01" class="input-field" placeholder="0.00" value={expense().amount} onInput={(e) => setExpense({ ...expense(), amount: e.currentTarget.value })} required />
                </div>
              </div>
              <div>
                <label class="label-text">Description</label>
                <input type="text" class="input-field" value={expense().description} onInput={(e) => setExpense({ ...expense(), description: e.currentTarget.value })} />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label-text">Date *</label>
                  <input type="date" class="input-field" value={expense().date} onInput={(e) => setExpense({ ...expense(), date: e.currentTarget.value })} required />
                </div>
                <div>
                  <label class="label-text">Notes</label>
                  <input type="text" class="input-field" value={expense().notes} onInput={(e) => setExpense({ ...expense(), notes: e.currentTarget.value })} />
                </div>
              </div>
              <button type="submit" class="btn-primary w-full" disabled={expenseLoading()}>
                {expenseLoading() ? 'Recording...' : 'Record Expense'}
              </button>
            </form>
          </Show>
        </div>

        {/* Right: Unified Logs */}
        <div class="space-y-4">
          <Show when={activeTab() === 'fuel'}>
            <div class="card p-0 overflow-hidden">
              <div class="px-5 py-4 border-b border-slate-700 font-semibold text-slate-200 flex justify-between items-center">
                <span>Fuel Log History</span>
                <span class="text-xs text-slate-500">{(store.fuelLogs as any[]).length} entries</span>
              </div>
              <div class="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table class="w-full text-sm text-left">
                  <thead class="bg-slate-900/50 sticky top-0">
                    <tr class="border-b border-slate-700">
                      {['Date', 'Vehicle', 'Liters', 'Cost/L', 'Total', 'Station'].map(h => (
                        <th class="px-4 py-2.5 text-xs text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700/40">
                    <For each={(store.fuelLogs as any[]).slice().reverse()}
                      fallback={<tr><td colspan="6" class="px-4 py-6 text-center text-slate-500">No fuel entries yet.</td></tr>}
                    >
                      {(log: any) => (
                        <tr class="hover:bg-slate-700/20">
                          <td class="px-4 py-2.5 text-slate-300 font-mono text-xs">{log.date}</td>
                          <td class="px-4 py-2.5 text-slate-300 font-mono text-xs">{getVehicleName(log.vehicle_id)}</td>
                          <td class="px-4 py-2.5 text-slate-300">{log.liters}L</td>
                          <td class="px-4 py-2.5 text-slate-400">${log.cost_per_liter}</td>
                          <td class="px-4 py-2.5 text-primary font-bold">${log.total_cost?.toFixed(2)}</td>
                          <td class="px-4 py-2.5 text-slate-400 text-xs">{log.station_name ?? '—'}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </div>
          </Show>

          <Show when={activeTab() === 'expense'}>
            <div class="card p-0 overflow-hidden">
              <div class="px-5 py-4 border-b border-slate-700 font-semibold text-slate-200 flex justify-between items-center">
                <span>Expense History</span>
                <span class="text-xs text-slate-500">{(store.expenses as any[]).length} entries</span>
              </div>
              <div class="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table class="w-full text-sm text-left">
                  <thead class="bg-slate-900/50 sticky top-0">
                    <tr class="border-b border-slate-700">
                      {['Date', 'Type', 'Vehicle', 'Amount', 'Description'].map(h => (
                        <th class="px-4 py-2.5 text-xs text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700/40">
                    <For each={(store.expenses as any[]).slice().reverse()}
                      fallback={<tr><td colspan="5" class="px-4 py-6 text-center text-slate-500">No expenses yet.</td></tr>}
                    >
                      {(ex: any) => (
                        <tr class="hover:bg-slate-700/20">
                          <td class="px-4 py-2.5 text-slate-300 font-mono text-xs">{ex.date}</td>
                          <td class="px-4 py-2.5"><span class="px-2 py-0.5 bg-slate-700 text-slate-300 rounded text-xs font-medium">{ex.expense_type}</span></td>
                          <td class="px-4 py-2.5 text-slate-300 font-mono text-xs">{ex.vehicle_id ? getVehicleName(ex.vehicle_id) : '—'}</td>
                          <td class="px-4 py-2.5 text-primary font-bold">${ex.amount?.toFixed(2)}</td>
                          <td class="px-4 py-2.5 text-slate-400 text-xs truncate max-w-[150px]">{ex.description ?? '—'}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
};

export default FuelExpensePanel;
