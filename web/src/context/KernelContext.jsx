import React, { createContext, useContext, useEffect, useState, useRef } from 'react';

const MAX_EVENTS = 100;
const NODE_LIFETIME = 60000;

const KernelContext = createContext(null);

export const useKernel = () => {
    const context = useContext(KernelContext);
    if (!context) {
        throw new Error('useKernel must be used within KernelProvider');
    }
    return context;
};

export const KernelProvider = ({ children }) => {
    const [nodes, setNodes] = useState([]);
    const [links, setLinks] = useState([]);
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);
    const [processStats, setProcessStats] = useState({});

    const nodesMapRef = useRef(new Map());
    const linksSetRef = useRef(new Set());
    const eventCountRef = useRef(0);

    // Auto-prune old nodes
    useEffect(() => {
        const pruneInterval = setInterval(() => {
            const now = Date.now();
            const nodesToRemove = [];

            nodesMapRef.current.forEach((node, pid) => {
                if (pid === 1) return;
                if (now - node.start > NODE_LIFETIME) {
                    nodesToRemove.push(pid);
                }
            });

            if (nodesToRemove.length > 0) {
                nodesToRemove.forEach(pid => nodesMapRef.current.delete(pid));

                const newLinks = Array.from(linksSetRef.current).filter(link => {
                    const sourcePid = typeof link.source === 'object' ? link.source.id : link.source;
                    const targetPid = typeof link.target === 'object' ? link.target.id : link.target;
                    return !nodesToRemove.includes(sourcePid) && !nodesToRemove.includes(targetPid);
                });

                linksSetRef.current = new Set(newLinks);
                setNodes(Array.from(nodesMapRef.current.values()));
                setLinks(newLinks);
            }
        }, 1000);

        return () => clearInterval(pruneInterval);
    }, []);

    // Stats ticker
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date().toLocaleTimeString();
            setStats(prev => {
                const newStats = [...prev, { time: now, count: eventCountRef.current }];
                eventCountRef.current = 0;
                return newStats.slice(-60);
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // WebSocket connection
    useEffect(() => {
        const ws = new WebSocket('ws://localhost:8080/ws');

        ws.onopen = () => {
            console.log('Connected to eBPF Monitor');
            setIsConnected(true);
        };

        ws.onmessage = (message) => {
            try {
                const msg = JSON.parse(message.data);

                if (msg.type === 'STATS_UPDATE') {
                    setProcessStats(msg.stats);
                    return;
                }

                const event = msg;
                eventCountRef.current++;

                setEvents(prev => [event, ...prev].slice(0, MAX_EVENTS));

                if (event.type === 'EXEC') {
                    if (!nodesMapRef.current.has(event.ppid)) {
                        const ghostNode = {
                            id: event.ppid,
                            name: `Ghost-${event.ppid}`,
                            start: Date.now(),
                            type: 'ghost'
                        };
                        nodesMapRef.current.set(event.ppid, ghostNode);
                    }

                    if (!nodesMapRef.current.has(event.pid)) {
                        const newNode = {
                            id: event.pid,
                            name: event.comm,
                            start: Date.now(),
                            type: 'EXEC'
                        };
                        nodesMapRef.current.set(event.pid, newNode);

                        const linkKey = `${event.ppid}-${event.pid}`;
                        const newLink = { source: event.ppid, target: event.pid, id: linkKey };
                        linksSetRef.current.add(newLink);

                        setNodes(Array.from(nodesMapRef.current.values()));
                        setLinks(Array.from(linksSetRef.current));
                    }
                } else if (event.type === 'EXIT') {
                    if (nodesMapRef.current.has(event.pid)) {
                        nodesMapRef.current.delete(event.pid);

                        const newLinks = Array.from(linksSetRef.current).filter(link => {
                            const sourcePid = typeof link.source === 'object' ? link.source.id : link.source;
                            const targetPid = typeof link.target === 'object' ? link.target.id : link.target;
                            return sourcePid !== event.pid && targetPid !== event.pid;
                        });

                        linksSetRef.current = new Set(newLinks);
                        setNodes(Array.from(nodesMapRef.current.values()));
                        setLinks(newLinks);
                    }
                }
            } catch (e) {
                console.error("Error parsing WS message", e);
            }
        };

        ws.onerror = () => setIsConnected(false);
        ws.onclose = () => setIsConnected(false);

        return () => ws.close();
    }, []);

    const clearEvents = () => setEvents([]);

    const value = {
        nodes,
        links,
        events,
        stats,
        isConnected,
        selectedEntity,
        setSelectedEntity,
        clearEvents,
        processStats,
    };

    return (
        <KernelContext.Provider value={value}>
            {children}
        </KernelContext.Provider>
    );
};
