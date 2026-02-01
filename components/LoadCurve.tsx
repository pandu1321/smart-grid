
import React, { useState, useEffect, useMemo } from 'react';
import { SimulationState } from '../types';

interface LoadCurveProps {
    simulationState: SimulationState;
}

const MAX_MW = 1200;
const MIN_MW = 200;
const NORMAL_BASE = 800;
const FAULT_BASE = 300;
const HEALING_BASE = 600;

const generateData = (state: SimulationState) => {
    const dataPoints = 60;
    
    let baseLoad = NORMAL_BASE;
    if (state.startsWith('FAULT_') || state.startsWith('ISOLATION_')) {
        baseLoad = FAULT_BASE;
    } else if (state === 'SELF_HEALING') {
        baseLoad = HEALING_BASE;
    } else if (state === 'BLACKOUT' || state === 'GRID_LOCKOUT') {
        baseLoad = MIN_MW;
    }

    return Array.from({ length: dataPoints }, () => {
        const randomFluctuation = (Math.random() - 0.5) * 150;
        return Math.max(MIN_MW, Math.min(MAX_MW, baseLoad + randomFluctuation));
    });
};

// Function to scale MW value to SVG Y coordinate
const scaleValue = (value: number) => {
    const scaled = 100 - ((value - MIN_MW) / (MAX_MW - MIN_MW)) * 90; // Use 90 to leave margin
    return Math.max(5, Math.min(95, scaled)); // Clamp to keep within view
};


export const LoadCurve: React.FC<LoadCurveProps> = ({ simulationState }) => {
    const [data, setData] = useState<number[]>(() => generateData('NORMAL'));

    useEffect(() => {
        // Initial data generation for state change
        setData(generateData(simulationState));
        
        const interval = setInterval(() => {
           setData(currentData => {
               if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') {
                   return Array.from({ length: 60 }, () => MIN_MW);
               }
               const nextData = [...currentData];
               nextData.shift();
               
               const lastValue = currentData[currentData.length -1] || NORMAL_BASE;
               
               let baseLoad = NORMAL_BASE;
                if (simulationState.startsWith('FAULT_') || simulationState.startsWith('ISOLATION_')) {
                    baseLoad = FAULT_BASE;
                } else if (simulationState === 'SELF_HEALING') {
                    baseLoad = HEALING_BASE;
                }
               
               // Move towards the base load for the current state
               const drift = (baseLoad - lastValue) * 0.1;
               const randomFluctuation = (Math.random() - 0.5) * 50;
               const newValue = lastValue + drift + randomFluctuation;
               
               const clampedValue = Math.max(MIN_MW, Math.min(MAX_MW, newValue));
               
               nextData.push(clampedValue);
               return nextData;
           })
        }, 200);

        return () => clearInterval(interval);
    }, [simulationState]);

    const pathData = useMemo(() => 
        "M 0 " + data.map((d, i) => `${(i / (data.length - 1)) * 300} ${scaleValue(d)}`).join(" L ")
    , [data]);
    
    const currentMw = data[data.length - 1] || 0;

    const getStatusInfo = () => {
        if(simulationState === 'GRID_LOCKOUT') return { text: 'GRID LOCKOUT', color: 'text-red-400', stroke: '#ef4444' };
        if(simulationState === 'BLACKOUT') return { text: 'GRID DOWN', color: 'text-gray-400', stroke: '#9ca3af' };
        if(simulationState.startsWith('FAULT_')) return { text: 'FAULT DETECTED', color: 'text-red-400', stroke: '#f87171' };
        if(simulationState.startsWith('ISOLATION_')) return { text: 'PLANT ISOLATED', color: 'text-yellow-400', stroke: '#facc15' };
        if(simulationState === 'SELF_HEALING') return { text: 'GRID RECOVERING', color: 'text-blue-400', stroke: '#60a5fa' };
        return { text: 'NOMINAL', color: 'text-green-400', stroke: '#4ade80' };
    };

    const status = getStatusInfo();

    return (
        <div className="absolute top-4 right-4 w-80 h-48 bg-gray-900/80 backdrop-blur-sm rounded-lg p-3 border border-gray-700 shadow-xl z-10 flex flex-col font-mono">
            <div className="flex justify-between items-baseline">
                <h3 className="text-sm font-semibold text-gray-200">Real-Time Load</h3>
                <div className="text-lg font-bold text-white">
                    {currentMw.toFixed(0)} <span className="text-sm font-normal text-gray-400">MW</span>
                </div>
            </div>
            <div className="flex-1 relative">
                <svg width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="none">
                    {/* Y-Axis Labels */}
                    <text x="0" y="10" fill="#a0aec0" fontSize="10">{MAX_MW} MW</text>
                    <text x="0" y="98" fill="#a0aec0" fontSize="10">{MIN_MW} MW</text>
                    
                    {/* Dashed grid lines */}
                    <line x1="30" x2="300" y1={scaleValue(MAX_MW)} stroke="#4a5568" strokeWidth="0.5" strokeDasharray="2,2" />
                    <line x1="30" x2="300" y1={scaleValue(MIN_MW)} stroke="#4a5568" strokeWidth="0.5" strokeDasharray="2,2" />
                    <line x1="30" x2="300" y1={scaleValue((MAX_MW + MIN_MW) / 2)} stroke="#4a5568" strokeWidth="0.5" strokeDasharray="2,2" />
                    
                    {/* The actual load curve */}
                    <path d={pathData} stroke={status.stroke} strokeWidth="2" fill="none" />
                </svg>
            </div>
            <div className="text-xs text-center mt-2">
                <span className="font-bold">STATUS: </span>
                <span className={status.color}>{status.text}</span>
            </div>
        </div>
    );
};