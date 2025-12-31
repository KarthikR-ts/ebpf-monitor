import React, { useRef, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Activity,
    Terminal,
    Network,
    Cpu,
    Shield,
    Box,
    LayoutGrid,
    Trash2,
    Zap,
    BrainCircuit,
    Sparkles
} from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';
import DetailPanel from './DetailPanel';
import AIChatPanel from './AIChatPanel';

const navItems = [
    { path: '/topology', label: 'Live Topology', icon: Activity },
    { path: '/inspector', label: 'Syscall Inspector', icon: Terminal },
    { path: '/network', label: 'Network Traffic', icon: Network },
    { path: '/system', label: 'System Resource', icon: Cpu },
    { path: '/processes', label: 'Process Manager', icon: LayoutGrid },
    { path: '/sysmind', label: 'SysMind AI', icon: BrainCircuit },
];

export const Layout = ({ children }) => {
    const { events, isConnected, setSelectedEntity, clearEvents, stats } = useKernel();
    const [isAIChatOpen, setIsAIChatOpen] = useState(false);
    const location = useLocation();
    const terminalRef = useRef(null);

    // Auto-scroll terminal to bottom
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [events]);

    // Calculate pulse speed based on EPS
    const currentEps = stats.length > 0 ? stats[stats.length - 1].count : 0;
    const pulseDuration = currentEps > 100 ? '0.5s' : currentEps > 10 ? '1s' : '2s';

    return (
        <div className="flex h-screen w-screen bg-background text-slate-200 font-sans antialiased overflow-hidden relative">
            {/* Global Scanline Overlay */}
            <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] overflow-hidden">
                <div className="w-full h-1 bg-white animate-scanline" />
            </div>

            {/* Sidebar */}
            <aside className="w-64 bg-panel border-r border-border flex flex-col z-30 shadow-2xl">
                <div className="p-6 flex items-center gap-3 border-b border-border">
                    <div className="p-2 bg-accent/10 rounded-lg">
                        <Shield className="w-6 h-6 text-accent" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight">
                        Kernel<span className="text-accent">Visualizer</span>
                    </h1>
                </div>

                <nav className="flex-1 py-6 px-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-slate-800 text-accent border-l-4 border-accent shadow-lg shadow-accent/5"
                                        : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
                                )}
                            >
                                <Icon className={cn("w-5 h-5", isActive ? "text-accent" : "text-slate-400 group-hover:text-slate-300")} />
                                <span className="font-medium">{item.label}</span>
                                {isActive && (
                                    <div className="absolute right-4 w-1 h-1 rounded-full bg-accent animate-ping" />
                                )}
                            </Link>
                        );
                    })}

                    <div className="pt-4 mt-4 border-t border-border/50">
                        <button
                            onClick={() => setIsAIChatOpen(true)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                                isAIChatOpen
                                    ? "bg-accent/10 text-accent border-l-4 border-accent"
                                    : "text-slate-500 hover:bg-accent/5 hover:text-accent"
                            )}
                        >
                            <BrainCircuit className={cn("w-5 h-5", isAIChatOpen ? "text-accent" : "text-slate-400 group-hover:text-accent")} />
                            <span className="font-bold">AI Assistant</span>
                            {!isAIChatOpen && (
                                <Sparkles className="w-3 h-3 text-accent absolute right-4 animate-bounce" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-r from-accent/0 via-accent/5 to-accent/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        </button>
                    </div>
                </nav>

                <div className="p-6 border-t border-border">
                    <div className="flex items-center justify-between p-3 bg-background/50 rounded-xl border border-border group">
                        <div className="flex items-center gap-2">
                            <div
                                className={cn("w-2 h-2 rounded-full", isConnected ? "bg-accent" : "bg-danger")}
                                style={{
                                    animation: isConnected ? `pulse ${pulseDuration} cubic-bezier(0.4, 0, 0.6, 1) infinite` : 'none'
                                }}
                            />
                            <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-500">Service</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className={cn("text-[10px] font-mono font-bold", isConnected ? "text-accent" : "text-danger")}>
                                {isConnected ? "ONLINE" : "OFFLINE"}
                            </span>
                            {isConnected && (
                                <span className="text-[8px] text-slate-600 font-mono">{currentEps} EPS</span>
                            )}
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative overflow-hidden">
                {/* Page Content */}
                <main className="flex-1 overflow-auto p-6 relative z-10">
                    {children}
                </main>

                <DetailPanel />
                <AIChatPanel isOpen={isAIChatOpen} onClose={() => setIsAIChatOpen(false)} />

                {/* Floating AI Button when panel is closed */}
                {!isAIChatOpen && (
                    <motion.button
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsAIChatOpen(true)}
                        className="fixed bottom-56 right-8 z-40 p-4 bg-accent rounded-2xl text-white shadow-[0_10px_30px_rgba(16,185,129,0.3)] flex items-center gap-2 group border border-accent-foreground/10"
                    >
                        <Sparkles className="w-5 h-5 animate-pulse" />
                        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold whitespace-nowrap">Ask Kernel AI</span>
                    </motion.button>
                )}

                {/* Terminal Panel */}
                <div className="h-48 bg-black/90 border-t border-border flex flex-col z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                    <div className="px-6 py-2 border-b border-border/50 bg-panel/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-accent" />
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500 whitespace-nowrap">Event Stream Logger</span>
                            <div className="h-1 w-1 bg-slate-700 rounded-full" />
                            <span className="text-[9px] font-mono text-slate-600">{events.length} captured</span>
                        </div>
                        <button
                            onClick={clearEvents}
                            className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-slate-800 text-slate-500 hover:text-danger transition-all group"
                        >
                            <Trash2 className="w-3 h-3 group-hover:scale-110 transition-transform" />
                            <span className="text-[9px] font-bold uppercase tracking-tighter">Clear Traces</span>
                        </button>
                    </div>

                    <div
                        ref={terminalRef}
                        className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed scrollbar-hide selection:bg-accent/20"
                    >
                        {events.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-700 italic gap-2 opacity-50">
                                <Zap className="w-5 h-5 animate-pulse" />
                                <span className="text-[10px] uppercase tracking-widest">Listening for kernel signals...</span>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {events.map((event, i) => (
                                    <div
                                        key={i}
                                        onClick={() => setSelectedEntity({ ...event, id: event.pid, name: event.comm })}
                                        className="flex gap-4 hover:bg-accent/5 px-2 py-0.5 rounded transition-colors group cursor-pointer border-l-2 border-transparent hover:border-accent/40"
                                    >
                                        <span className="text-slate-600 shrink-0 font-light select-none">[{event.time}]</span>
                                        <div className={cn(
                                            "shrink-0 font-bold w-16 text-center rounded text-[9px] flex items-center justify-center h-4 my-auto border",
                                            event.type === 'EXEC' ? "text-accent bg-accent/5 border-accent/20" :
                                                event.type === 'OPEN' ? "text-syscall bg-syscall/5 border-syscall/20" :
                                                    event.type === 'CONNECT' ? "text-purple-400 bg-purple-400/5 border-purple-400/20" :
                                                        "text-danger bg-danger/5 border-danger/20"
                                        )}>
                                            {event.type}
                                        </div>
                                        <span className="text-slate-200 font-bold shrink-0 w-24 truncate group-hover:text-accent transition-colors">{event.comm}</span>
                                        <div className="w-px h-3 bg-slate-800 my-auto shrink-0" />
                                        <span className="text-slate-500 truncate font-medium">
                                            {event.filename || (event.dest_ip ? `${event.dest_ip}:${event.dest_port}` : `PID: ${event.pid}`)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
