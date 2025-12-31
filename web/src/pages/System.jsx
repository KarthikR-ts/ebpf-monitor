import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Cpu, Zap, Activity, PieChart as PieIcon, Layers, BarChart3 } from 'lucide-react';
import { useKernel } from '../context/KernelContext';

const COLORS = {
    EXEC: '#10b981',    // emerald-500
    OPEN: '#f59e0b',    // amber-500
    CONNECT: '#a855f7', // purple-500
    EXIT: '#ef4444',    // red-500
};

const System = () => {
    const { stats, events, nodes } = useKernel();

    // Process data for the distribution pie chart
    const distributionData = useMemo(() => {
        const counts = { EXEC: 0, OPEN: 0, CONNECT: 0, EXIT: 0 };
        events.forEach(e => {
            if (counts[e.type] !== undefined) counts[e.type]++;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [events]);

    const currentEps = stats.length > 0 ? stats[stats.length - 1].count : 0;
    const avgEps = stats.length > 0
        ? (stats.reduce((acc, s) => acc + s.count, 0) / stats.length).toFixed(1)
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex flex-col gap-6"
        >
            {/* Top Header Metrics */}
            <div className="grid grid-cols-4 gap-6">
                <MetricCard
                    icon={<Zap className="text-accent" />}
                    label="Current Throughput"
                    value={`${currentEps} eps`}
                    subValue="Events per second"
                />
                <MetricCard
                    icon={<Activity className="text-blue-400" />}
                    label="Average EPS"
                    value={`${avgEps}`}
                    subValue="Last 60 seconds"
                />
                <MetricCard
                    icon={<Cpu className="text-purple-400" />}
                    label="Active Nodes"
                    value={nodes.length}
                    subValue="Live kernel processes"
                />
                <MetricCard
                    icon={<Layers className="text-amber-400" />}
                    label="Buffer Fill"
                    value={`${events.length}%`}
                    subValue="Ring terminal capacity"
                />
            </div>

            <div className="grid grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Main Throughput Chart */}
                <div className="col-span-2 bg-panel rounded-3xl border border-border p-6 flex flex-col gap-4 shadow-xl overflow-hidden relative group">
                    <div className="flex items-center justify-between z-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-accent/10 rounded-lg">
                                <BarChart3 className="w-5 h-5 text-accent" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-100 tracking-tight">Event Throughput (EPS)</h3>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Live Telemetry</span>
                    </div>

                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats}>
                                <defs>
                                    <linearGradient id="colorEps" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis
                                    dataKey="time"
                                    hide={true}
                                />
                                <YAxis
                                    stroke="#475569"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                    itemStyle={{ color: '#10b981', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorEps)"
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Event Type Distribution */}
                <div className="col-span-1 bg-panel rounded-3xl border border-border p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden group">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <PieIcon className="w-5 h-5 text-purple-400" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-100 tracking-tight">Signal Distribution</h3>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center -mt-8">
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={distributionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {distributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name]} stroke="transparent" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="grid grid-cols-2 gap-4 w-full mt-4 bg-background/30 p-4 rounded-2xl border border-border/50">
                            {distributionData.map((item) => (
                                <div key={item.name} className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[item.name] }} />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">{item.name}</span>
                                        <span className="text-sm font-mono text-slate-100">{item.value}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Footer */}
            <div className="p-4 bg-panel/30 rounded-2xl border border-border flex items-center justify-between text-[10px] text-slate-600 font-mono uppercase tracking-widest">
                <div className="flex items-center gap-6">
                    <span className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                        eBPF_STREAM_HEALTH: OPTIMAL
                    </span>
                    <span className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        METRIC_LATENCY: &lt;10ms
                    </span>
                </div>
                <span>Kernel Visualizer v1.0 // Watcher Layer</span>
            </div>
        </motion.div>
    );
};

const MetricCard = ({ icon, label, value, subValue }) => (
    <div className="bg-panel rounded-3xl border border-border p-6 flex flex-col gap-3 group hover:border-accent/40 transition-all duration-300 relative overflow-hidden">
        <div className="flex items-center justify-between relative z-10">
            <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors">
                {React.cloneElement(icon, { size: 18 })}
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">{label}</span>
        </div>
        <div className="relative z-10">
            <div className="text-3xl font-black text-slate-100 tracking-tight group-hover:text-accent transition-colors">{value}</div>
            <div className="text-[10px] text-slate-600 font-medium uppercase mt-1 tracking-tighter">{subValue}</div>
        </div>
        {/* Animated background hint */}
        <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-accent/5 rounded-full blur-2xl group-hover:bg-accent/10 transition-all duration-500" />
    </div>
);

export default System;
