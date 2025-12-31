import React, { useState, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';
import { useKernel } from '../context/KernelContext';

const NODE_WARNING_AGE = 30000;

export const TopologyView = () => {
    const { nodes, links, stats } = useKernel();
    const graphData = useMemo(() => ({ nodes, links }), [nodes, links]);

    const nodeCanvasObject = (node, ctx, globalScale) => {
        const label = node.name;
        const fontSize = 12 / globalScale;
        ctx.font = `${fontSize}px Sans-Serif`;

        let color = '#10b981';
        let radius = 5;
        let alpha = 1.0;

        if (node.type === 'ghost') {
            color = '#666666';
            radius = 4;
            alpha = 0.5;
        } else {
            const age = Date.now() - node.start;
            if (age > NODE_WARNING_AGE) {
                color = '#ef4444';
            } else if (age > NODE_WARNING_AGE / 2) {
                color = '#f59e0b';
            }
        }

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = node.type === 'ghost' ? '#888888' : '#ffffff';
        ctx.fillText(label, node.x, node.y + 10);
        ctx.globalAlpha = 1.0;
    };

    return (
        <div className="h-full flex">
            {/* Stats Panel */}
            <div className="w-80 bg-slate-900 border-r border-slate-800 p-6 space-y-6">
                <div>
                    <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-emerald-500" />
                        Live Statistics
                    </h2>

                    <div className="space-y-4">
                        <div className="bg-slate-800 rounded-lg p-4">
                            <div className="text-sm text-slate-400">Active Nodes</div>
                            <div className="text-3xl font-bold text-emerald-500">{nodes.length}</div>
                        </div>

                        <div className="bg-slate-800 rounded-lg p-4">
                            <div className="text-sm text-slate-400">Active Links</div>
                            <div className="text-3xl font-bold text-amber-500">{links.length}</div>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-slate-400 mb-3">Event Rate</h3>
                    <div className="h-40 bg-slate-800 rounded-lg p-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats}>
                                <XAxis dataKey="time" hide />
                                <YAxis hide domain={[0, 'auto']} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#10b981' }}
                                />
                                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-slate-400 mb-3">Legend</h3>
                    <div className="space-y-2 text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                            <span className="text-slate-400">New (&lt;15s)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                            <span className="text-slate-400">Active (15-30s)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span className="text-slate-400">Dying (&gt;30s)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-500 opacity-50"></div>
                            <span className="text-slate-400">Ghost (orphaned)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Graph Visualizer */}
            <div className="flex-1 relative bg-black">
                <div className="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur px-4 py-2 rounded-lg text-sm text-emerald-400 border border-emerald-900/50">
                    Process Tree Visualization (Auto-prune: 60s)
                </div>
                <ForceGraph2D
                    graphData={graphData}
                    backgroundColor="#000000"
                    nodeLabel="name"
                    nodeCanvasObject={nodeCanvasObject}
                    linkColor={() => '#334155'}
                    nodeRelSize={6}
                    linkDirectionalParticles={2}
                    linkDirectionalParticleSpeed={() => 0.005}
                    cooldownTicks={100}
                />
            </div>
        </div>
    );
};
