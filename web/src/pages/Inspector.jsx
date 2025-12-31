import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, Database, Network, Activity, Shield, User, ChevronRight, Zap } from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';

const typeConfig = {
    EXEC: { color: 'border-emerald-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    OPEN: { color: 'border-amber-500', text: 'text-amber-500', bg: 'bg-amber-500/10' },
    CONNECT: { color: 'border-purple-500', text: 'text-purple-500', bg: 'bg-purple-500/10' },
    EXIT: { color: 'border-red-500', text: 'text-red-500', bg: 'bg-red-500/10' },
};

const Inspector = () => {
    const { events } = useKernel();
    const [selectedEvent, setSelectedEvent] = useState(null);

    // Auto-select first event if none selected
    useEffect(() => {
        if (!selectedEvent && events.length > 0) {
            setSelectedEvent(events[0]);
        }
    }, [events, selectedEvent]);

    const getSyscallName = (type) => {
        switch (type) {
            case 'EXEC': return 'sys_enter_execve';
            case 'OPEN': return 'sys_enter_openat';
            case 'CONNECT': return 'sys_enter_connect';
            case 'EXIT': return 'sched_process_exit';
            default: return 'unknown_syscall';
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full grid grid-cols-3 gap-6"
        >
            {/* Left Column: The Feed */}
            <div className="col-span-1 flex flex-col gap-4 overflow-hidden">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-emerald-500" />
                        <h2 className="text-lg font-bold text-slate-100 uppercase tracking-widest">Live Stream</h2>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">BUFFER_LIMIT: 50</span>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide space-y-3">
                    <AnimatePresence initial={false} mode="popLayout">
                        {events.slice(0, 50).map((event, idx) => {
                            const config = typeConfig[event.type] || typeConfig.EXEC;
                            const isSelected = selectedEvent === event;

                            return (
                                <motion.div
                                    key={`${event.pid}-${event.time}-${idx}`}
                                    layout
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    onClick={() => setSelectedEvent(event)}
                                    className={cn(
                                        "cursor-pointer p-4 rounded-xl bg-panel border transition-all duration-200",
                                        isSelected ? "border-slate-600 ring-1 ring-accent shadow-xl bg-slate-800" : "border-border hover:border-slate-700",
                                        config.color,
                                        "border-l-4"
                                    )}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <div className={cn("text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter", config.bg, config.text)}>
                                            {event.type}
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-500">{event.time}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-slate-200 truncate">{event.comm}</div>
                                            <div className="text-[10px] text-slate-500 font-mono">PID: {event.pid}</div>
                                        </div>
                                        <ChevronRight className={cn("w-4 h-4 transition-transform", isSelected ? "text-accent translate-x-1" : "text-slate-700")} />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>

            {/* Right Column: The Microscope */}
            <div className="col-span-2 flex flex-col gap-4 overflow-hidden">
                <div className="flex items-center gap-2 px-2">
                    <Database className="w-5 h-5 text-purple-500" />
                    <h2 className="text-lg font-bold text-slate-100 uppercase tracking-widest">The Microscope</h2>
                </div>

                {selectedEvent ? (
                    <motion.div
                        layoutId="inspector-card"
                        className="flex-1 bg-panel rounded-3xl border border-border shadow-2xl p-8 flex flex-col gap-8 relative overflow-hidden"
                    >
                        {/* Header: Circuit Board Aesthetic */}
                        <div className="relative">
                            <div className="absolute -top-4 -left-4 w-12 h-12 border-t-2 border-l-2 border-accent/30 rounded-tl-2xl" />
                            <div className="text-xs font-mono text-accent mb-2 flex items-center gap-2">
                                <Zap className="w-3 h-3" /> TRACE_SUCCESS
                            </div>
                            <h3 className="text-4xl font-black font-mono text-slate-100 tracking-tighter flex items-baseline gap-3">
                                {getSyscallName(selectedEvent.type)}
                                <span className="text-xs font-mono text-slate-500 animate-pulse">0x80_INT</span>
                            </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-8 flex-1">
                            {/* Section 1: Context */}
                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <User className="w-3 h-3 text-accent" /> Process Context
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-background/50 p-4 rounded-2xl border border-border">
                                            <div className="text-[9px] text-slate-600 font-mono mb-1">PID</div>
                                            <div className="text-lg font-bold text-slate-200">{selectedEvent.pid}</div>
                                        </div>
                                        <div className="bg-background/50 p-4 rounded-2xl border border-border">
                                            <div className="text-[9px] text-slate-600 font-mono mb-1">PPID</div>
                                            <div className="text-lg font-bold text-slate-200">{selectedEvent.ppid}</div>
                                        </div>
                                        <div className="bg-background/50 p-4 rounded-2xl border border-border">
                                            <div className="text-[9px] text-slate-600 font-mono mb-1">UID</div>
                                            <div className="text-lg font-bold text-slate-200">1000</div>
                                        </div>
                                        <div className="bg-background/50 p-4 rounded-2xl border border-border flex flex-col justify-center">
                                            <div className="text-[9px] text-slate-600 font-mono mb-1">COMM</div>
                                            <div className="text-sm font-bold text-accent truncate">{selectedEvent.comm}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 3: Ring Transition Visual */}
                                <div className="bg-background/30 rounded-2xl border border-border/50 p-6 space-y-4 relative overflow-hidden">
                                    <div className="flex flex-col items-center gap-6 relative z-10">
                                        <div className="px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 w-full text-center">
                                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center justify-center gap-2">
                                                <User className="w-3 h-3" /> Ring 3 (User Space)
                                            </span>
                                        </div>

                                        <div className="h-20 w-px bg-gradient-to-b from-blue-500 via-accent to-purple-500 relative">
                                            <motion.div
                                                animate={{ y: [0, 80] }}
                                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                                className="absolute -left-1 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_#fff] z-20"
                                            />
                                            <div className="absolute top-1/2 -left-12 -translate-y-1/2 text-[9px] font-mono text-accent bg-background px-2 py-0.5 border border-accent/30 rounded">
                                                SYSCALL
                                            </div>
                                        </div>

                                        <div className="px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 w-full text-center">
                                            <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest flex items-center justify-center gap-2">
                                                <Shield className="w-3 h-3" /> Ring 0 (Kernel Space)
                                            </span>
                                        </div>
                                    </div>
                                    {/* Circuit lines background */}
                                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                                        <div className="absolute top-0 left-1/4 h-full w-px bg-slate-500" />
                                        <div className="absolute top-0 right-1/4 h-full w-px bg-slate-500" />
                                        <div className="absolute top-1/4 left-0 w-full h-px bg-slate-500" />
                                        <div className="absolute bottom-1/4 left-0 w-full h-px bg-slate-500" />
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: The Payload */}
                            <div className="flex flex-col gap-4">
                                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Database className="w-3 h-3 text-purple-500" /> Kernel Payload Data
                                </h4>
                                <div className="flex-1 bg-slate-950/80 rounded-2xl border border-slate-800 p-6 font-mono text-[11px] relative group overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]" />

                                    <div className="space-y-4 relative z-10">
                                        <div className="flex items-start gap-4">
                                            <span className="text-slate-600 select-none">ADDR_0x10</span>
                                            <div className="flex-1 text-slate-300 break-all leading-relaxed bg-slate-900 px-3 py-2 rounded border border-slate-800">
                                                {selectedEvent.filename || (selectedEvent.dest_ip ? `${selectedEvent.dest_ip}:${selectedEvent.dest_port}` : "NO_DATA_BLOB")}
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <span className="text-slate-600 select-none">TYPE_TAG</span>
                                            <div className="text-accent uppercase font-bold">{selectedEvent.type}</div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-800/50 space-y-1 opacity-50 text-[9px]">
                                            <div className="text-slate-700">00000000  7f 45 4c 46 02 01 01 00  00 00 00 00 00 00 00 00  |.ELF............|</div>
                                            <div className="text-slate-700">00000010  03 00 3e 00 01 00 00 00  b0 9a 01 00 00 00 00 00  |..&gt;.............|</div>
                                            <div className="text-slate-700">00000020  40 00 00 00 00 00 00 00  e0 d3 03 00 00 00 00 00  |@...............|</div>
                                            <div className="text-slate-700 italic text-accent/50 mt-2">// RAW_EBPF_HEX_END</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="flex-1 bg-panel/20 rounded-3xl border border-border border-dashed flex items-center justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] group-hover:bg-[size:12px_12px] transition-all duration-500" />
                        <div className="flex flex-col items-center gap-4 relative z-10">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="p-4 bg-slate-900 rounded-full border border-slate-800"
                            >
                                <Terminal className="w-8 h-8 text-slate-700" />
                            </motion.div>
                            <div className="text-center space-y-1">
                                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Select an event to inspect</p>
                                <p className="text-[10px] font-mono text-slate-700">MONITOR_ID: 0xFD2A_OFFLINE</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Inspector;
