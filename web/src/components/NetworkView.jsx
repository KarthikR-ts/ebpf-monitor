import React from 'react';
import { Network } from 'lucide-react';

export const NetworkView = () => {
    return (
        <div className="h-full flex items-center justify-center bg-slate-950">
            <div className="text-center space-y-4">
                <Network className="w-16 h-16 text-slate-700 mx-auto" />
                <h2 className="text-2xl font-bold text-slate-400">Network Traffic</h2>
                <p className="text-slate-500">Coming soon...</p>
            </div>
        </div>
    );
};
