import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { KernelProvider } from './context/KernelContext';
import { Layout } from './components/Layout';
import Topology from './pages/Topology';
import Inspector from './pages/Inspector';
import Network from './pages/Network';
import System from './pages/System';
import ProcessManager from './pages/ProcessManager';
import SysMind from './pages/SysMind';

function App() {
  return (
    <KernelProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/topology" replace />} />
            <Route path="/topology" element={<Topology />} />
            <Route path="/inspector" element={<Inspector />} />
            <Route path="/network" element={<Network />} />
            <Route path="/system" element={<System />} />
            <Route path="/processes" element={<ProcessManager />} />
            <Route path="/sysmind" element={<SysMind />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </KernelProvider>
  );
}

export default App;
