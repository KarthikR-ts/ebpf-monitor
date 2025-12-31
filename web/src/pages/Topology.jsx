import React, { useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { motion } from 'framer-motion';
import { Activity, Zap, Cpu, Clock, Terminal } from 'lucide-react';
import { useKernel } from '../context/KernelContext';
import { cn } from '../lib/utils';

const NEW_NODE_THRESHOLD = 5000; // 5 seconds

const Topology = () => {
    const { nodes, links, stats, events, selectedEntity, setSelectedEntity } = useKernel();
    const graphData = useMemo(() => ({ nodes, links }), [nodes, links]);

    // Calculate events per second from stats
    const eventsPerSec = stats.length > 0 ? stats[stats.length - 1].count : 0;

    // Get latest spawned process
    const latestProcess = useMemo(() => {
        const execEvents = events.filter(e => e.type === 'EXEC');
        return execEvents.length > 0 ? execEvents[0] : null;
    }, [events]);

    const nodeCanvasObject = (node, ctx, globalScale) => {
        const label = node.name;
        const fontSize = 12 / globalScale;
        ctx.font = `${fontSize}px Sans-Serif`;

        let color = '#94a3b8'; // slate-400 (Stable)
        let radius = 5;
        let alpha = 1.0;

        // Visual feedback for selection
        const isSelected = selectedEntity && selectedEntity.id === node.id;
        const isDimmed = selectedEntity && !isSelected;

        if (node.type === 'ghost') {
            color = '#334155'; // slate-700 (Ghost)
            radius = 4;
            alpha = isDimmed ? 0.1 : 0.5;
        } else {
            const age = Date.now() - node.start;
            if (age < NEW_NODE_THRESHOLD) {
                color = '#34d399'; // emerald-400 (New)
                if (!isDimmed) {
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = '#34d399';
                }
            }
        }

        if (isSelected) {
            color = '#10b981'; // emerald-500
            radius = 8;
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#10b981';
        }

        ctx.globalAlpha = isDimmed ? 0.15 : alpha;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isDimmed ? 'rgba(71, 85, 105, 0.2)' : (node.type === 'ghost' ? '#475569' : '#f1f5f9');
        ctx.fillText(label, node.x, node.y + (isSelected ? 16 : 12));
        ctx.globalAlpha = 1.0;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="h-full grid grid-cols-4 gap-6"
        >
            {/* Main Graph Card */}
            <div className="col-span-3 bg-panel rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col relative">
                <div className="px-8 py-6 border-b border-border flex items-center justify-between bg-panel/50 backdrop-blur-md z-10">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-accent/10 rounded-2xl">
                            <Activity className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-100 tracking-tight">Live Process Topology</h2>
                            <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">Real-time eBPF execution mapping</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 relative bg-black/10">
                    <ForceGraph2D
                        graphData={graphData}
                        backgroundColor="rgba(0,0,0,0)"
                        nodeCanvasObject={nodeCanvasObject}
                        onNodeClick={(node) => setSelectedEntity(node)}
                        onBackgroundClick={() => setSelectedEntity(null)}
                        linkColor={(link) => {
                            const sourcePid = typeof link.source === 'object' ? link.source.id : link.source;
                            const targetPid = typeof link.target === 'object' ? link.target.id : link.target;

                            const isSelected = selectedEntity && (selectedEntity.id === sourcePid || selectedEntity.id === targetPid);
                            const isDimmed = selectedEntity && !isSelected;

                            if (isDimmed) return 'rgba(51, 65, 85, 0.05)';

                            const source = typeof link.source === 'object' ? link.source : { type: '' };
                            return source.type === 'ghost' ? 'rgba(51, 65, 85, 0.3)' : (isSelected ? 'rgba(16, 185, 129, 0.6)' : 'rgba(16, 185, 129, 0.2)');
                        }}
                        linkDashArray={link => {
                            const source = typeof link.source === 'object' ? link.source : { type: '' };
                            return source.type === 'ghost' ? [2, 2] : null;
                        }}
                        nodeRelSize={6}
                        linkDirectionalParticles={selectedEntity ? 4 : 2}
                        linkDirectionalParticleSpeed={() => 0.005}
                        cooldownTicks={100}
                        d3AlphaDecay={0.01}
                        d3VelocityDecay={0.3}
                    />
                </div>

                {/* Graph Overlay Hint */}
                <div className="absolute bottom-6 left-6 p-4 bg-background/80 backdrop-blur-lg rounded-2xl border border-border flex gap-4 items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-accent" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Active Probe</span>
                    </div>
                    <div className="w-px h-3 bg-slate-800" />
                    <div className="text-[10px] text-slate-500 font-mono tracking-tighter">CO-RE BPF_RING_BUF RUNNING</div>
                </div>
            </div>

            {/* Right Stats Panel */}
            <div className="col-span-1 flex flex-col gap-6">
                {/* Active Nodes Card */}
                <div className="bg-panel rounded-3xl border border-border p-6 flex flex-col gap-4 group hover:border-accent/30 transition-colors">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Cpu className="w-5 h-5 text-blue-400" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nodes</span>
                    </div>
                    <div>
                        <div className="text-4xl font-black text-slate-100 mb-1 group-hover:text-blue-400 transition-colors">
                            {nodes.length}
                        </div>
                        <p className="text-xs text-slate-500">Currently tracked PIDs</p>
                    </div>
                </div>

                {/* Events/Sec Card */}
                <div className="bg-panel rounded-3xl border border-border p-6 flex flex-col gap-4 group hover:border-accent/30 transition-colors">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-accent/10 rounded-lg">
                            <Zap className="w-5 h-5 text-accent" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Throughput</span>
                    </div>
                    <div>
                        <div className="text-4xl font-black text-slate-100 mb-1 group-hover:text-accent transition-colors">
                            {eventsPerSec}
                        </div>
                        <p className="text-xs text-slate-500 font-mono italic">eps (events per second)</p>
                    </div>
                </div>

                {/* Latest Process Card */}
                <div className="bg-panel rounded-3xl border border-border p-6 flex flex-col gap-4 flex-1 group hover:border-accent/30 transition-colors">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Clock className="w-5 h-5 text-purple-400" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Activity Pulse</span>
                    </div>
                    {latestProcess ? (
                        <div className="space-y-4">
                            <div>
                                <div className="text-xs text-slate-600 font-bold uppercase mb-2">Latest Spawn</div>
                                <div className="p-4 bg-slate-950/50 rounded-2xl border border-border">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Terminal className="w-4 h-4 text-accent" />
                                        <span className="text-sm font-bold text-slate-200 truncate">{latestProcess.comm}</span>
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-500">PID: {latestProcess.pid}</div>
                                    <div className="text-[10px] font-mono text-slate-600 mt-2 truncate italic">{latestProcess.filename}</div>
                                </div>
                            </div>
                            <div className="mt-auto pt-4 border-t border-slate-800/50">
                                <div className="flex items-center justify-between text-[10px] text-slate-600 font-mono">
                                    <span>PPID RECON</span>
                                    <span>{latestProcess.ppid}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-700 italic text-sm">
                            Waiting for execution...
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default Topology;
