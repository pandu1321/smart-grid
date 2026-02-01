
import React from 'react';
import { SimulationState } from '../types';

interface SCADAPanelProps {
    simulationState: SimulationState;
    protectionLog: string[];
}

// --- SVG SYMBOL COMPONENTS ---

const getStatusColors = (status: 'normal' | 'fault' | 'isolated' | 'off') => {
    switch (status) {
        case 'normal': return { line: '#4ade80', fill: '#166534' }; // green
        case 'fault': return { line: '#f87171', fill: '#b91c1c' }; // red
        case 'isolated': return { line: '#facc15', fill: '#a16207' }; // yellow
        case 'off': return { line: '#9ca3af', fill: '#4b5563' }; // gray
    }
};

const BreakerSymbol: React.FC<{ x?: number, y: number, status: 'normal' | 'fault' | 'isolated' | 'off' }> = ({ x = 50, y, status }) => {
    const { line, fill } = getStatusColors(status === 'normal' ? 'normal' : 'fault');
    const isOpen = status !== 'normal';
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x="-10" y="-10" width="20" height="20" fill={fill} stroke={line} strokeWidth="1.5" />
            <line x1="-15" y1="0" x2="-10" y2="0" stroke={line} strokeWidth="2" />
            <line x1="10" y1="0" x2="15" y2="0" stroke={line} strokeWidth="2" />
            {isOpen && <line x1="5" y1="-5" x2="-5" y2="5" stroke="#fff" strokeWidth="1.5" />}
        </g>
    );
};

const TransformerSymbol: React.FC<{ x?: number, y: number, status: 'normal' | 'fault' | 'isolated' | 'off' }> = ({ x = 50, y, status }) => {
    const { line } = getStatusColors(status);
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle cx="0" cy="-8" r="10" stroke={line} strokeWidth="1.5" fill="none" />
            <circle cx="0" cy="8" r="10" stroke={line} strokeWidth="1.5" fill="none" />
        </g>
    );
};

const GeneratorSymbol: React.FC<{ y: number, status: 'normal' | 'fault' | 'isolated' | 'off' }> = ({ y, status }) => {
    const { line, fill } = getStatusColors(status);
    return (
        <g transform={`translate(50 ${y})`}>
            <circle cx="0" cy="0" r="12" stroke={line} strokeWidth="1.5" fill={fill} />
            <path d="M -5 -5 L 0 0 L -5 5 M 5 -5 L 0 0 L 5 5" stroke="#fff" strokeWidth="1.5" fill="none" transform="rotate(45)" />
        </g>
    );
};

const RenewableSymbol: React.FC<{ x: number, y: number, type: 'solar' | 'wind', status: 'normal' | 'fault' | 'isolated' | 'off' }> = ({ x, y, type, status }) => {
    const { line, fill } = getStatusColors(status);
    const icon = type === 'solar'
        ? (
            <g transform="scale(0.8) translate(-12,-12)">
                <circle cx="12" cy="12" r="4" fill="#facc15" />
                <path d="M12 2V4 M12 20v2 M4 12H2 M22 12h-2 M18.36 5.64l-1.41 1.41 M7.05 17.05l-1.41 1.41 M18.36 18.36l-1.41-1.41 M7.05 7.05L5.64 5.64" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
            </g>
        ) : (
             <g transform="scale(0.8) translate(-12, -12) rotate(45 12 12)">
                <path d="M12 4.5A7.5 7.5 0 0119.5 12H15a3 3 0 00-3-3V4.5z" fill="#60a5fa" />
                <path d="M12 19.5A7.5 7.5 0 004.5 12H9a3 3 0 013 3v4.5z" fill="#60a5fa" />
                <path d="M4.5 12A7.5 7.5 0 0112 4.5V9a3 3 0 00-3 3H4.5z" fill="#60a5fa" />
                <path d="M19.5 12A7.5 7.5 0 0012 19.5V15a3 3 0 013-3h4.5z" fill="#60a5fa" />
            </g>
        );

    return (
        <g transform={`translate(${x} ${y})`}>
            <circle cx="0" cy="0" r="12" stroke={line} strokeWidth="1.5" fill={fill} />
            {icon}
        </g>
    );
};


const BusBar: React.FC<{ y: number, status: 'normal' | 'fault' | 'isolated' | 'off', text: string }> = ({ y, status, text }) => {
    const { line } = getStatusColors(status);
    return (
        <g>
            <line x1="10" y1={y} x2="90" y2={y} stroke={line} strokeWidth="4" />
            <text x="100" y={y+4} fill="#e5e7eb" fontSize="10" fontFamily="monospace">{text}</text>
        </g>
    );
};

const RelaySymbol: React.FC<{ y: number }> = ({ y }) => (
    <g transform={`translate(65 ${y})`}>
        <path d="M 0 0 C 10 0, 10 10, 0 10 C -10 10, -10 0, 0 0" stroke="#60a5fa" fill="#1e3a8a" />
        <text x="-6" y="7" fill="#e5e7eb" fontSize="6" fontFamily="monospace">Z</text>
    </g>
);

const Line: React.FC<{x1?: number, y1: number, x2?:number, y2: number, status: 'normal' | 'fault' | 'isolated' | 'off'}> = ({ x1 = 50, y1, x2 = 50, y2, status }) => {
    const { line } = getStatusColors(status);
    const isFaulted = status === 'fault';
    return (
        <g>
             <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={line} strokeWidth="2">
                {isFaulted && (
                    <animate attributeName="stroke" values={`${line};#fff;${line}`} dur="0.5s" repeatCount="indefinite" />
                )}
             </line>
        </g>
    )
};


export const SCADAPanel: React.FC<SCADAPanelProps> = ({ simulationState, protectionLog }) => {

    const getPlantStatus = (plant: string) => {
        if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') return 'off';
        if (simulationState === `FAULT_${plant}`) return 'fault';
        if (simulationState === `ISOLATION_${plant}`) return 'isolated';
        return 'normal';
    };

    const isAnyFault = simulationState.startsWith('FAULT_');
    const isAnyIsolation = simulationState.startsWith('ISOLATION_');
    const isDown = simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT';

    const getBusStatus = (level: '400' | '220' | '132' | 'dist') => {
        if (isDown) return 'off';
        if (isAnyFault || isAnyIsolation) return 'isolated'; // Simplify: any fault causes caution
        return 'normal';
    }

    const solarStatus = getPlantStatus('SOLAR');
    const windStatus = getPlantStatus('WIND');

    return (
        <aside className="w-96 bg-gray-900 flex flex-col border-l border-gray-700">
            <h2 className="text-lg font-semibold text-white p-3 border-b border-gray-700 text-center">SCADA - Single Line Diagram</h2>
            <div className="flex-1 p-2 overflow-y-auto">
                <svg width="100%" height="900" viewBox="0 0 180 900">
                    {/* --- MAIN GENERATION --- */}
                    <GeneratorSymbol y={30} status={getPlantStatus('THERMAL')} />
                    <Line y1={42} y2={60} status={getPlantStatus('THERMAL')} />
                    <TransformerSymbol y={75} status={getPlantStatus('THERMAL')} />
                    <Line y1={90} y2={110} status={getPlantStatus('THERMAL')} />
                    <BreakerSymbol y={120} status={getPlantStatus('THERMAL')} />
                    <Line y1={130} y2={150} status={getPlantStatus('THERMAL')} />
                    
                    {/* --- 400kV BUS --- */}
                    <BusBar y={150} status={getBusStatus('400')} text="400kV BUS" />
                    <Line y1={150} y2={170} status={getBusStatus('400')} />

                    {/* --- SOLAR FARM INFEED (LEFT) --- */}
                    <g>
                        <Line x1={50} y1={150} x2={10} y2={150} status={solarStatus} />
                        <Line x1={10} y1={150} x2={10} y2={170} status={solarStatus} />
                        <BreakerSymbol x={10} y={180} status={solarStatus} />
                        <Line x1={10} y1={190} x2={10} y2={205} status={solarStatus} />
                        <TransformerSymbol x={10} y={220} status={solarStatus} />
                        <Line x1={10} y1={235} x2={10} y2={250} status={solarStatus} />
                        <RenewableSymbol x={10} y={262} type="solar" status={solarStatus} />
                        <text x={-28} y={285} fill="#e5e7eb" fontSize="8" fontFamily="monospace">Solar Farm</text>
                    </g>

                    {/* --- TRANSMISSION LINE --- */}
                    <RelaySymbol y={180} />
                    <Line y1={170} y2={250} status={isAnyFault ? 'fault' : getBusStatus('400')} />
                    
                    {/* --- EHV SUBSTATION --- */}
                    <BreakerSymbol y={260} status={getBusStatus('400')} />
                    <Line y1={270} y2={290} status={getBusStatus('400')} />
                    <TransformerSymbol y={305} status={getBusStatus('400')} />
                    <Line y1={320} y2={340} status={getBusStatus('220')} />
                    
                    {/* --- 220kV BUS --- */}
                    <BusBar y={340} status={getBusStatus('220')} text="220kV BUS" />
                    <Line y1={340} y2={360} status={getBusStatus('220')} />
                    <BreakerSymbol y={370} status={getBusStatus('220')} />
                    <Line y1={380} y2={400} status={getBusStatus('220')} />
                    <TransformerSymbol y={415} status={getBusStatus('220')} />
                    <Line y1={430} y2={450} status={getBusStatus('132')} />

                    {/* --- 132kV BUS --- */}
                    <BusBar y={450} status={getBusStatus('132')} text="132kV BUS" />
                     <Line y1={450} y2={470} status={getBusStatus('132')} />
                    <BreakerSymbol y={480} status={getBusStatus('132')} />
                    <Line y1={490} y2={510} status={getBusStatus('132')} />

                    {/* --- WIND FARM INFEED (RIGHT) --- */}
                    <g>
                        <Line x1={50} y1={450} x2={130} y2={450} status={windStatus} />
                        <Line x1={130} y1={450} x2={130} y2={470} status={windStatus} />
                        <BreakerSymbol x={130} y={480} status={windStatus} />
                        <Line x1={130} y1={490} x2={130} y2={505} status={windStatus} />
                        <TransformerSymbol x={130} y={520} status={windStatus} />
                        <Line x1={130} y1={535} x2={130} y2={550} status={windStatus} />
                        <RenewableSymbol x={130} y={562} type="wind" status={windStatus} />
                        <text x={115} y={585} fill="#e5e7eb" fontSize="8" fontFamily="monospace">Wind Farm</text>
                    </g>
                    
                    {/* --- DISTRIBUTION --- */}
                    <TransformerSymbol y={525} status={getBusStatus('dist')} />
                    <Line y1={540} y2={560} status={getBusStatus('dist')} />
                    <rect x="30" y="560" width="40" height="40" stroke="#9ca3af" strokeWidth="1" fill="#1f2937" />
                    <text x="35" y="585" fill="#e5e7eb" fontSize="10" fontFamily="monospace">Consumers</text>
                </svg>
            </div>
            <div className="h-64 border-t border-gray-700 flex flex-col">
                <h3 className="text-md font-semibold text-white p-2 text-center bg-gray-800">Protection Relay - Alarm Log</h3>
                <div className="flex-1 bg-black p-2 overflow-y-auto font-mono text-xs text-green-400 space-y-1">
                    {protectionLog.map((log, i) => (
                        <p key={i} className={`${log.includes('WARNING') ? 'text-yellow-400' : ''} ${log.includes('Trip') ? 'text-red-400 font-bold' : ''}`}>
                            {log}
                        </p>
                    ))}
                </div>
            </div>
        </aside>
    );
};
