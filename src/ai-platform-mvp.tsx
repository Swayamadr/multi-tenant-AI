import React, { useState, useEffect } from 'react';
import { Database, CloudLightning, Wifi, WifiOff, RefreshCw, CheckCircle2, AlertCircle, HardDrive, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

// --- SCHEMAS FOR THE OFFLINE SYNC ENGINE ---
interface TransactionRecord {
  id: string;
  amount: number;
  type: 'Credit' | 'Debit';
  category: string;
  timestamp: string;
  syncStatus: 'Synced' | 'Local_Only' | 'Syncing';
}

const MOCK_LOCAL_DB: TransactionRecord[] = [
  { id: 'tx-101', amount: 12500, type: 'Credit', category: 'SaaS Subscription', timestamp: 'Jul 18, 14:20', syncStatus: 'Synced' },
  { id: 'tx-102', amount: 4200, type: 'Debit', category: 'Cloud Infrastructure', timestamp: 'Jul 18, 15:10', syncStatus: 'Synced' },
];

export default function SyncEngineMVP() {
  // System Architecture States
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [localStore, setLocalStore] = useState<TransactionRecord[]>(MOCK_LOCAL_DB);
  const [cloudStore, setCloudStore] = useState<TransactionRecord[]>([...MOCK_LOCAL_DB]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [inputAmount, setInputAmount] = useState<string>('');
  const [inputCategory, setInputCategory] = useState<string>('Consulting');

  // Network Switcher Simulation
  const toggleNetwork = () => {
    setIsOnline(!isOnline);
  };

  // Local Writer (Simulating write-ahead logging to local SQLite/IndexedDB)
  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputAmount || isNaN(Number(inputAmount))) return;

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      amount: parseFloat(inputAmount),
      type: 'Credit',
      category: inputCategory,
      timestamp: 'Just Now',
      syncStatus: isOnline ? 'Syncing' : 'Local_Only'
    };

    // Commit instantly to local SQLite simulator store
    setLocalStore(prev => [newTx, ...prev]);
    setInputAmount('');

    // If online, immediately trigger a non-blocking background synchronization lifecycle
    if (isOnline) {
      setIsSyncing(true);
      setTimeout(() => {
        setCloudStore(prev => [newTx, ...prev]);
        setLocalStore(currentLocal => 
          currentLocal.map(tx => tx.id === newTx.id ? { ...tx, syncStatus: 'Synced' } : tx)
        );
        setIsSyncing(false);
      }, 1500);
    }
  };

  // Manual Trigger for Sync Reconciliation (Resolving the local queue delta)
  const handleForceSync = () => {
    if (!isOnline || isSyncing) return;
    
    setIsSyncing(true);
    
    setTimeout(() => {
      // Pull missing items that were committed while offline
      const localDeltas = localStore.filter(tx => tx.syncStatus === 'Local_Only');
      
      setCloudStore(prev => [...localDeltas, ...prev]);
      setLocalStore(prev => prev.map(tx => ({ ...tx, syncStatus: 'Synced' })));
      setIsSyncing(false);
    }, 2000);
  };

  // Compute stats for metrics boxes
  const totalLocalCount = localStore.length;
  const pendingSyncCount = localStore.filter(tx => tx.syncStatus === 'Local_Only').length;

  return (
    <div className="w-full max-w-7xl mx-auto bg-[#F4F5F6] text-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 font-sans antialiased">
      
      {/* TOP HEADER NAVIGATION */}
      <div className="px-8 py-5 bg-white border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
            <CloudLightning className="text-slate-900 w-6 h-6 stroke-[1.5]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Chronos Sync Engine
          </h2>
        </div>
        
        {/* Network Status Toggle Panel */}
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleNetwork}
            className={`flex items-center gap-2 text-xs px-4 py-2.5 rounded-xl font-bold border transition-all ${
              isOnline 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm' 
                : 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm'
            }`}
          >
            {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            Simulate: {isOnline ? 'Network Online' : 'Network Offline'}
          </button>

          <button
            onClick={handleForceSync}
            disabled={!isOnline || pendingSyncCount === 0 || isSyncing}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync Delta Queue
          </button>
        </div>
      </div>

      {/* DASHBOARD GRID PIPELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 bg-[#0E131F]">
        
        {/* LEFT PANEL: WRITE-AHEAD TRANSACTION INGESTION (4 COLS) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-md font-bold text-slate-900 flex items-center gap-2 mb-4">
              <HardDrive className="w-5 h-5 text-slate-800" />
              Local Storage Node
            </h3>
            
            <form onSubmit={handleCreateTransaction} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 block uppercase tracking-wider mb-1">Transaction Amount ($)</label>
                <input 
                  type="number"
                  placeholder="e.g. 5200"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-sm font-medium rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block uppercase tracking-wider mb-1">Allocation Allocation</label>
                <select
                  value={inputCategory}
                  onChange={(e) => setInputCategory(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-sm font-medium rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Consulting">Consulting Retainer</option>
                  <option value="Infrastructure">Infrastructure Operations</option>
                  <option value="Marketing">Marketing Systems</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-md"
              >
                Commit to Local Ledger
              </button>
            </form>
          </div>

          {/* Engine Real-Time Monitor State */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-slate-800" />
              Engine Strategy Logs
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-medium">Local Commits</span>
                <span className="text-xs font-bold font-mono text-slate-800">{totalLocalCount} records</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-medium">Outbound Sync Queue</span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full ${pendingSyncCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                  {pendingSyncCount} changes waiting
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: LIVE DISTRIBUTED STORES COMPARISON (8 COLS) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* LOCAL DATABASE NODE STORAGE VIEW */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <ArrowDownLeft className="w-4 h-4 text-blue-500" />
                  Local Device Store (SQLite State)
                </h4>
                
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {localStore.map(tx => (
                    <div key={tx.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold block text-slate-900">${tx.amount.toLocaleString()}</span>
                        <span className="text-slate-400 font-medium">{tx.category}</span>
                      </div>
                      <div>
                        {tx.syncStatus === 'Synced' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            Synced
                          </span>
                        )}
                        {tx.syncStatus === 'Local_Only' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 animate-pulse">
                            Offline Cache
                          </span>
                        )}
                        {tx.syncStatus === 'Syncing' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                            Syncing...
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CLOUD DATABASE CLUSTER VIEW */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                  Remote Engine Cluster (Supabase Cloud State)
                </h4>
                
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {cloudStore.map(tx => (
                    <div key={tx.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold block text-slate-900">${tx.amount.toLocaleString()}</span>
                        <span className="text-slate-400 font-medium">{tx.category}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        Production Cloud
                      </span>
                    </div>
                  ))}
                  {cloudStore.length === 0 && (
                    <div className="text-center text-slate-400 py-8 font-medium">Cloud database empty.</div>
                  )}
                </div>
              </div>

            </div>

            {/* Simulated Architecture Flow Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium text-slate-400">
              <p>Reconciliation Strategy: Write-Ahead Queue, Single-Master Resolution</p>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Engine Active</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}