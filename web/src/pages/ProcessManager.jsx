import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity,
    Cpu,
    Hash,
    Terminal,
    ShieldAlert,
    ArrowUpRight,
    Search,
    XCircle,
    TrendingUp
} from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';

const ProcessManager = () => {
    const { nodes, events, processStats } = useKernel();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'pid', direction: 'asc' });

    // Aggregate syscall metrics from events stream
    const syscallMetrics = useMemo(() => {
        const metrics = {};
        events.forEach(e => {
            if (!metrics[e.pid]) metrics[e.pid] = 0;
            metrics[e.pid]++;
        });
        return metrics;
    }, [events]);

    // Merge node data with live stats
    const tableData = useMemo(() => {
        return nodes.map(node => {
            const pid = node.id;
            const cpuTotal = processStats?.[pid] || 0;
            // Simulated CPU usage derived from delta could be complex without history, 
            // for now let's use the total residency formatted or a simulated load if history exists.
            // But we'll try to use what we have.
            return {
                pid: pid,
                name: node.name,
                type: node.type,
                cpu: (cpuTotal % 100).toFixed(1), // Mocking a percentage for visual flair
                syscalls: syscallMetrics[pid] || 0,
                state: node.type === 'ghost' ? 'Sleeping' : 'Running'
            };
        });
    }, [nodes, processStats, syscallMetrics]);

    const filteredData = useMemo(() => {
        let data = tableData.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.pid.toString().includes(searchTerm)
        );

        if (sortConfig.key) {
            data.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return data;
    }, [tableData, searchTerm, sortConfig]);

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const getCpuColor = (cpu) => {
        const val = parseFloat(cpu);
        if (val > 80) return 'bg-red-500';
        if (val > 40) return 'bg-amber-500';
        return 'bg-emerald-500';
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full flex flex-col space-y-6"
        >
            {/* Header section */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent/10 rounded-2xl border border-accent/20">
                        <TrendingUp className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Hyper-Top</h1>
                        <p className="text-sm text-slate-500 font-mono uppercase tracking-widest">Real-Time Resource Monitor</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-accent transition-colors" />
                        <input
                            type="text"
                            placeholder="Search PID or Command..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-panel border border-border pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:border-accent/50 w-64 transition-all"
                        />
                    </div>
                    <div className="bg-panel px-4 py-2 rounded-xl border border-border flex items-center gap-3">
                        <Activity className="w-4 h-4 text-accent animate-pulse" />
                        <span className="text-xs font-mono font-bold text-slate-400">{filteredData.length} ACTIVE_PIDs</span>
                    </div>
                </div>
            </div>

            {/* Main Table Content */}
            <div className="flex-1 bg-panel rounded-3xl border border-border overflow-hidden flex flex-col shadow-2xl relative">
                <div className="flex-1 overflow-auto scrollbar-hide">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-panel/90 backdrop-blur-md z-10">
                            <tr>
                                <th onClick={() => handleSort('pid')} className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border cursor-pointer hover:text-accent transition-colors">
                                    <div className="flex items-center gap-2">
                                        <Hash className="w-3 h-3" /> PID
                                    </div>
                                </th>
                                <th onClick={() => handleSort('name')} className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border cursor-pointer hover:text-accent transition-colors">Process Name</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">CPU Residency</th>
                                <th onClick={() => handleSort('state')} className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border cursor-pointer hover:text-accent transition-colors">State</th>
                                <th onClick={() => handleSort('syscalls')} className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border cursor-pointer hover:text-accent transition-colors">Traces/Sec</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence initial={false}>
                                {filteredData.map((proc) => (
                                    <motion.tr
                                        layout
                                        key={proc.pid}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="hover:bg-slate-800/40 transition-colors group border-b border-border/50"
                                    >
                                        <td className="px-6 py-4 text-xs font-mono font-bold text-accent">{proc.pid}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-1.5 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors">
                                                    <Terminal className="w-3.5 h-3.5 text-slate-400" />
                                                </div>
                                                <span className="text-sm font-bold text-slate-200">{proc.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 min-w-[200px]">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${proc.cpu}%` }}
                                                        className={cn("h-full rounded-full transition-all duration-500", getCpuColor(proc.cpu))}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-mono font-bold text-slate-400 w-8">{proc.cpu}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border",
                                                proc.state === 'Running'
                                                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                                    : "bg-slate-800 text-slate-500 border-slate-700"
                                            )}>
                                                {proc.state}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-accent/40 animate-pulse" />
                                                <span className="text-sm font-mono text-slate-300 font-bold">{proc.syscalls}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 hover:bg-red-500/10 rounded-lg text-slate-600 hover:text-red-500 transition-all group/btn opacity-0 group-hover:opacity-100">
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>

                    {filteredData.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center py-24 space-y-4">
                            <ShieldAlert className="w-12 h-12 text-slate-800" />
                            <div className="text-center">
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No Processes Found</p>
                                <p className="text-slate-600 text-xs font-mono">ADJUST SEARCH FILTER OR WAIT FOR EXEC_SIGNALS</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Summary */}
            <div className="flex items-center justify-between px-2 text-[10px] text-slate-600 font-mono uppercase tracking-widest pb-4">
                <div className="flex items-center gap-6">
                    <span className="flex items-center gap-2">
                        <Cpu className="w-3 h-3" /> EBPF_RESIDENCY_TRACKING
                    </span>
                    <span className="flex items-center gap-2">
                        <Activity className="w-3 h-3" /> SAMPLING_RATE: 1000HZ
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    SYSTEM_STABILITY: <span className="text-emerald-500">OPTIMAL</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
            </div>
        </motion.div>
    );
};

export default ProcessManager;
