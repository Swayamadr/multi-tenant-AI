import React, { useState } from 'react';
import AIPlatformMVP from './ai-platform-mvp';
import SyncEngineMVP from './sync-engine-mvp';

function App() {
  const [activeProject, setActiveProject] = useState<'ai' | 'sync'>('ai');

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-8 flex flex-col items-center justify-start space-y-6">
      
      {/* Dynamic Portfolio View Switcher */}
      <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-2xl shadow-xl">
        <button
          onClick={() => setActiveProject('ai')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
            activeProject === 'ai' 
              ? 'bg-blue-600 text-white' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Project 1: Multi-Tenant AI Platform
        </button>
        <button
          onClick={() => setActiveProject('sync')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
            activeProject === 'sync' 
              ? 'bg-blue-600 text-white' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Project 2: Offline Sync Engine
        </button>
      </div>

      {/* Render the selected premium engineering showcase */}
      <div className="w-full">
        {activeProject === 'ai' ? <AIPlatformMVP /> : <SyncEngineMVP />}
      </div>
      
    </div>
  );
}

export default App;