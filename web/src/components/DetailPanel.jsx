import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cpu, Terminal, Network, Clock, Shield, ArrowRight, Activity, Zap } from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';

const DetailPanel = () => {
    const { selectedEntity, setSelectedEntity, events, nodes } = useKernel();

    const relatedEvents = useMemo(() => {
        if (!selectedEntity) return [];
        return events.filter(e => e.pid === selectedEntity.id || e.ppid === selectedEntity.id);
    }, [selectedEntity, events]);

    const findNode = (id) => nodes.find(n => n.id === id);

    if (!selectedEntity) return null;

    const isProcess = !!selectedEntity.comm || !!selectedEntity.name;

    return (
        <AnimatePresence>
            {selectedEntity && (
                <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed top-0 right-0 w-96 h-screen bg-panel/95 backdrop-blur-xl border-l border-border z-50 shadow-2xl flex flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-border flex items-center justify-between bg-slate-900/50">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-accent/10 rounded-lg">
                                {selectedEntity.type === 'CONNECT' ? <Network className="w-5 h-5 text-purple-400" /> : <Cpu className="w-5 h-5 text-accent" />}
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-100 truncate w-48">
                                    {selectedEntity.comm || selectedEntity.name || 'Unknown Entity'}
                                </h2>
                                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                                    {selectedEntity.type || 'KERNEL_NODE'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSelectedEntity(null)}
                            className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-slate-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
                        {/* Identity Section */}
                        <section className="space-y-3">
                            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Shield className="w-3 h-3 text-accent" /> Identity Context
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                <DetailItem label="Process PID" value={selectedEntity.id || selectedEntity.pid} mono />
                                <DetailItem label="Parent PPID" value={selectedEntity.ppid || 'N/A'} mono />
                                <DetailItem label="User UID" value="1000" mono />
                                <DetailItem label="Status" value="ACTIVE" accent />
                            </div>
                        </section>

                        {/* Ancestry Visualization */}
                        {isProcess && (
                            <section className="space-y-3">
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Activity className="w-3 h-3 text-blue-400" /> Process Genealogy
                                </h3>
                                <div className="p-4 bg-background/50 rounded-2xl border border-border flex flex-col gap-4 relative">
                                    <div className="flex items-center gap-3 opacity-50">
                                        <div className="w-2 h-2 rounded-full bg-slate-500" />
                                        <span className="text-xs font-mono text-slate-400">Parent: {selectedEntity.ppid}</span>
                                    </div>
                                    <div className="ml-4 h-6 w-px bg-slate-700 relative">
                                        <div className="absolute bottom-0 left-0 w-4 h-px bg-slate-700" />
                                    </div>
                                    <div className="ml-6 p-2 bg-accent/10 border border-accent/20 rounded-lg flex items-center gap-3 shadow-lg shadow-accent/5">
                                        <Zap className="w-4 h-4 text-accent" />
                                        <span className="text-sm font-bold text-slate-200 truncate">
                                            {selectedEntity.comm || selectedEntity.name}
                                        </span>
                                    </div>
                                    <div className="absolute top-8 left-4 bottom-8 w-px bg-slate-700/50 -z-10" />
                                </div>
                            </section>
                        )}

                        {/* Activity Timeline */}
                        <section className="space-y-3">
                            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3 text-purple-400" /> Activity Pulse
                            </h3>
                            <div className="space-y-2">
                                {relatedEvents.length === 0 ? (
                                    <div className="text-center py-8 bg-background/20 rounded-2xl border border-dashed border-border flex flex-col items-center gap-2">
                                        <Activity className="w-8 h-8 text-slate-800" />
                                        <p className="text-xs text-slate-600 italic">No historical traces captured...</p>
                                    </div>
                                ) : (
                                    relatedEvents.map((event, i) => (
                                        <div key={i} className="p-3 bg-background/50 rounded-xl border border-border flex items-center gap-3 group hover:border-slate-700 transition-colors">
                                            <div className={cn(
                                                "w-1.5 h-1.5 rounded-full",
                                                event.type === 'EXEC' ? "bg-accent" :
                                                    event.type === 'OPEN' ? "bg-amber-500" :
                                                        event.type === 'CONNECT' ? "bg-purple-500" : "bg-red-500"
                                            )} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-0.5">
                                                    <span className="text-[10px] font-bold text-slate-300">{event.type}</span>
                                                    <span className="text-[9px] font-mono text-slate-500">{event.time}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-500 truncate font-mono italic">
                                                    {event.filename || (event.dest_ip ? `${event.dest_ip}:${event.dest_port}` : 'KERNEL_SIGNAL')}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-border bg-slate-900/50 flex flex-col gap-3">
                        <button className="w-full py-3 bg-accent text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors shadow-lg shadow-accent/20">
                            Capture Profile
                            <ArrowRight className="w-4 h-4" />
                        </button>
                        <p className="text-[9px] text-center text-slate-600 font-mono uppercase tracking-tighter">
                            eBPF Session: TRACE_NODE_0x{selectedEntity.id?.toString(16).toUpperCase()}
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

const DetailItem = ({ label, value, mono, accent }) => (
    <div className="bg-background/80 p-3 rounded-xl border border-border">
        <div className="text-[8px] text-slate-600 font-bold uppercase mb-1 tracking-widest">{label}</div>
        <div className={cn(
            "text-xs font-bold truncate",
            mono ? "font-mono" : "",
            accent ? "text-accent" : "text-slate-200"
        )}>
            {value}
        </div>
    </div>
);

export default DetailPanel;
