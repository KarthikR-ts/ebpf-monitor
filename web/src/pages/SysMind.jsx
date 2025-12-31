import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BrainCircuit,
    Send,
    Sparkles,
    Zap,
    ShieldAlert,
    Activity,
    Terminal,
    Bot,
    User,
    Loader2,
    ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';

const SysMind = () => {
    const [messages, setMessages] = useState([
        { role: 'ai', text: "Hello! I am SysMind, your real-time eBPF kernel assistant. I've analyzed your system traces—is there anything specific you'd like to investigate?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);

    const quickActions = [
        "Why is my system slow?",
        "Analyze Network Traffic",
        "Detect Suspicious Activity",
        "Summarize active PIDs"
    ];

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSend = async (text) => {
        const prompt = text || input;
        if (!prompt.trim() || isLoading) return;

        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: prompt }]);
        setIsLoading(true);

        try {
            const response = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });

            if (!response.ok) throw new Error('AI Protocol Error');
            const data = await response.json();

            setMessages(prev => [...prev, { role: 'ai', text: data.answer }]);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'ai',
                text: "⚠️ Connection to kernel advisor interrupted. Please verify the backend is running with a valid GEMINI_API_KEY."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col bg-background relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none" />

            {/* Header */}
            <header className="flex items-center justify-between p-6 border-b border-border bg-panel/30 backdrop-blur-md sticky top-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent/10 rounded-2xl border border-accent/20">
                        <BrainCircuit className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-100 tracking-tight">SysMind</h1>
                        <p className="text-[10px] text-accent font-mono uppercase tracking-widest flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                            </span>
                            Linked to Ring-0 Traces
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Model</span>
                    <span className="text-xs font-bold text-slate-300">Gemini 2.5 Flash</span>
                </div>
            </header>

            {/* Chat Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
            >
                <AnimatePresence initial={false}>
                    {messages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-6 max-w-4xl",
                                msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                            )}
                        >
                            <div className={cn(
                                "w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center border shadow-lg",
                                msg.role === 'ai'
                                    ? "bg-panel border-accent/30 text-accent"
                                    : "bg-slate-800 border-border text-slate-400"
                            )}>
                                {msg.role === 'ai' ? <Bot className="w-6 h-6" /> : <User className="w-5 h-5" />}
                            </div>

                            <div className={cn(
                                "flex flex-col gap-2",
                                msg.role === 'user' ? "items-end" : ""
                            )}>
                                <div className={cn(
                                    "p-5 rounded-3xl text-sm leading-relaxed shadow-xl",
                                    msg.role === 'ai'
                                        ? "bg-panel/50 border border-slate-800 text-slate-200"
                                        : "bg-accent text-white font-medium"
                                )}>
                                    {msg.text}
                                </div>
                                <span className="text-[10px] font-mono text-slate-600 px-2 uppercase tracking-tighter">
                                    {msg.role === 'ai' ? "SysMind_v1" : "Local_System_Admin"}
                                </span>
                            </div>
                        </motion.div>
                    ))}

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-6 max-w-4xl"
                        >
                            <div className="w-10 h-10 rounded-2xl bg-panel border border-accent/30 text-accent flex items-center justify-center shadow-lg">
                                <Loader2 className="w-6 h-6 animate-spin" />
                            </div>
                            <div className="p-5 rounded-3xl bg-panel/30 border border-slate-800/50 flex items-center gap-2">
                                <div className="flex gap-1">
                                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0 }} className="w-1.5 h-1.5 rounded-full bg-accent" />
                                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-accent" />
                                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-accent" />
                                </div>
                                <span className="text-xs text-slate-500 font-mono italic">Thinking through the kernel pool...</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Input & Quick Actions Container */}
            <div className="p-8 pt-0 bg-gradient-to-t from-background to-transparent z-10">
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Quick Action Chips */}
                    <div className="flex flex-wrap gap-2 justify-center">
                        {quickActions.map((action, i) => (
                            <button
                                key={i}
                                onClick={() => handleSend(action)}
                                className="px-4 py-2 rounded-full bg-slate-800/50 hover:bg-slate-700/50 border border-border text-xs text-slate-400 hover:text-accent transition-all flex items-center gap-2 group"
                            >
                                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                {action}
                            </button>
                        ))}
                    </div>

                    {/* Main Input */}
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-accent/20 via-blue-500/10 to-accent/20 rounded-[32px] blur opacity-25 group-focus-within:opacity-100 transition duration-1000 group-focus-within:duration-200" />
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about your system threads, residency spikes, or connectivity..."
                                className="w-full bg-panel border-2 border-border/50 rounded-[28px] pl-14 pr-16 py-5 text-sm focus:outline-none focus:border-accent/40 shadow-2xl transition-all"
                            />
                            <div className="absolute left-6 text-slate-600 group-focus-within:text-accent transition-colors">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <button
                                onClick={() => handleSend()}
                                disabled={!input.trim() || isLoading}
                                className="absolute right-3 p-3 bg-accent rounded-full text-white hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 transition-all shadow-lg active:scale-95"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-8 text-[10px] text-slate-600 font-mono tracking-widest uppercase">
                        <span className="flex items-center gap-2"><Zap className="w-3 h-3 text-accent" /> 1Hz Telemetry Buffer</span>
                        <span className="flex items-center gap-2"><ShieldAlert className="w-3 h-3" /> Security Contextualized</span>
                        <span className="flex items-center gap-2"><Activity className="w-3 h-3" /> Ring-0 Precision</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SysMind;
