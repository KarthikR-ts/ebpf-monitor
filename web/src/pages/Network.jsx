import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, Globe, ShieldAlert, Activity, Search, ShieldCheck } from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';

const NetworkView = () => {
    const { events, selectedEntity, setSelectedEntity } = useKernel();

    const networkEvents = useMemo(() => {
        return events.filter(e => e.type === 'CONNECT');
    }, [events]);

    const getPortBadge = (port) => {
        if (port === 80 || port === 443) {
            return (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
                    WEB/S
                </span>
            );
        }
        if (port === 53) {
            return (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold border border-blue-500/20">
                    DNS
                </span>
            );
        }
        if ([22, 23, 6667, 31337].includes(port)) {
            return (
                <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 text-[10px] font-bold border border-red-500/20 animate-pulse">
                    SUSPICIOUS
                </span>
            );
        }
        return (
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold border border-slate-700">
                OTHER
            </span>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full flex flex-col space-y-6"
        >
            {/* Header Area */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                        <Network className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Outbound Traffic Monitor</h1>
                        <p className="text-sm text-slate-500 font-mono uppercase tracking-widest">eBPF Socket Connect Tracing</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="bg-panel border border-border px-4 py-2 rounded-xl flex items-center gap-3">
                        <Globe className="w-4 h-4 text-slate-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-600 font-bold uppercase">Active Connections</span>
                            <span className="text-sm font-mono text-purple-400 font-bold">{networkEvents.length}</span>
                        </div>
                    </div>
                    <div className="bg-panel border border-border px-4 py-2 rounded-xl flex items-center gap-3">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-600 font-bold uppercase">Filter Status</span>
                            <span className="text-sm font-mono text-emerald-400 font-bold">ALL_PASS</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 bg-panel rounded-3xl border border-border overflow-hidden flex flex-col shadow-2xl">
                {networkEvents.length > 0 ? (
                    <div className="flex-1 overflow-auto scrollbar-hide">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-panel/80 backdrop-blur-md z-10">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Time</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Process</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Destination IP</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Port</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Class</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-border">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence initial={false}>
                                    {networkEvents.map((event, idx) => (
                                        <motion.tr
                                            key={`${event.time}-${event.pid}-${idx}`}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            onClick={() => setSelectedEntity({ ...event, id: event.pid, name: event.comm })}
                                            className={cn(
                                                "cursor-pointer hover:bg-slate-800/30 transition-colors group border-b border-border/50",
                                                selectedEntity && selectedEntity.id === event.pid ? "bg-accent/5 border-accent/20" : ""
                                            )}
                                        >
                                            <td className="px-6 py-4 text-xs font-mono text-slate-500 group-hover:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    {selectedEntity && selectedEntity.id === event.pid && <div className="w-1 h-1 rounded-full bg-accent animate-ping" />}
                                                    {event.time}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-200">{event.comm}</span>
                                                    <span className="text-[10px] text-slate-500 font-mono">PID: {event.pid}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Globe className="w-3 h-3 text-purple-500/50" />
                                                    <span className="text-sm font-mono font-bold text-slate-300">{event.dest_ip}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-mono text-purple-400 font-bold">{event.dest_port}</td>
                                            <td className="px-6 py-4">{getPortBadge(event.dest_port)}</td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-bold text-emerald-500/60 uppercase tracking-tighter bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10">Captured</span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center relative">
                        {/* Radar Animation */}
                        <div className="relative w-64 h-64 flex items-center justify-center">
                            {/* Concentric Circles */}
                            {[1, 2, 3].map((i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1.5, opacity: [0, 0.4, 0] }}
                                    transition={{ duration: 3, repeat: Infinity, delay: i - 1 }}
                                    className="absolute w-full h-full rounded-full border border-purple-500/20"
                                />
                            ))}

                            {/* Radar Sweeper */}
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                className="absolute w-full h-full rounded-full border-t-2 border-purple-500/40 z-10"
                                style={{ background: 'conic-gradient(from 0deg, rgba(168, 85, 247, 0.1) 0%, transparent 40%)' }}
                            />

                            <div className="flex flex-col items-center gap-3 relative z-20">
                                <div className="p-4 bg-slate-900 rounded-full border border-slate-800 shadow-2xl">
                                    <Search className="w-8 h-8 text-purple-500 animate-pulse" />
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Listening for Traffic</p>
                                    <p className="text-[10px] font-mono text-slate-600 mt-1 uppercase tracking-tighter">Scanning Socket Gateways...</p>
                                </div>
                            </div>
                        </div>

                        {/* Decoration Background */}
                        <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
                            <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500 rounded-full blur-[100px]" />
                            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-500 rounded-full blur-[100px]" />
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Info */}
            <div className="flex items-center justify-between text-[10px] text-slate-600 font-mono px-2">
                <div className="flex gap-4">
                    <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> AF_INET_TRACE</span>
                    <span className="flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> ANOMALY_DETECTION_OFF</span>
                </div>
                <div className="uppercase">Monitor: 0x99_NETPROBE_STABLE</div>
            </div>
        </motion.div>
    );
};

export default NetworkView;
