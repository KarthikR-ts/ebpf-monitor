import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, Bot, User, Loader2, Maximize2, Minimize2, BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';

const AIChatPanel = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Kernel Assistant Online. How can I help you analyze the live system traces?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsLoading(true);

        try {
            const response = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: userMsg })
            });

            if (!response.ok) throw new Error('AI Protocol Failed');
            const data = await response.json();

            setMessages(prev => [...prev, { role: 'ai', text: data.answer }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'ai', text: 'Error: Connection to AI gateway interrupted. Please ensure the kernel server is running with a valid API key.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ x: 400, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 400, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className={cn(
                        "fixed top-6 bottom-6 right-6 z-50 bg-panel/95 backdrop-blur-xl border border-accent/20 rounded-3xl shadow-[0_0_50px_rgba(16,185,129,0.1)] flex flex-col overflow-hidden",
                        isExpanded ? "left-6" : "w-96"
                    )}
                >
                    {/* Header */}
                    <div className="p-6 border-b border-border flex items-center justify-between bg-accent/5">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-accent/10 rounded-xl">
                                <BrainCircuit className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-100">Kernel AI Analyst</h3>
                                <p className="text-[10px] text-accent font-mono uppercase tracking-widest animate-pulse">Live Context Linked</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                            >
                                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-slate-400 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
                    >
                        {messages.map((msg, i) => (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                key={i}
                                className={cn(
                                    "flex gap-4 max-w-[85%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                                    msg.role === 'ai' ? "bg-accent/10 border-accent/20 text-accent" : "bg-slate-800 border-border text-slate-300"
                                )}>
                                    {msg.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                </div>
                                <div className={cn(
                                    "p-4 rounded-2xl text-sm leading-relaxed",
                                    msg.role === 'ai'
                                        ? "bg-slate-800/50 text-slate-200 border border-slate-700/50"
                                        : "bg-accent text-white shadow-lg shadow-accent/10"
                                )}>
                                    {msg.text}
                                </div>
                            </motion.div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-4 max-w-[85%]">
                                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                </div>
                                <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-slate-400 italic text-sm">
                                    Analyzing eBPF traces...
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input Area */}
                    <div className="p-6 bg-background/50 border-t border-border">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Ask about system threads, spikes, or anomalies..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                className="w-full bg-slate-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40 transition-all placeholder:text-slate-600"
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                <Sparkles className="w-5 h-5 text-accent/50" />
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-accent rounded-xl text-white hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 transition-all"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="mt-4 text-[10px] text-center text-slate-600 font-mono tracking-tighter uppercase">
                            AI insight uses live kernel snapshot buffer [0x01-0x50 REV]
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AIChatPanel;
