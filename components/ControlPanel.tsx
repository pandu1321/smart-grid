
import React, { useState } from 'react';
import { SimulationState } from '../types';
import { PlayIcon, BoltIcon, DownloadIcon, ChevronDownIcon, StopIcon, ShieldExclamationIcon } from './icons/Icons';

interface ControlPanelProps {
    simulationState: SimulationState;
    setSimulationState: (state: SimulationState) => void;
    onExport: (format: 'glb' | 'obj' | 'stl') => void;
    simulateZ1Failure: boolean;
    setSimulateZ1Failure: (value: boolean) => void;
    simulateZ2Failure: boolean;
    setSimulateZ2Failure: (value: boolean) => void;
}

const exportButtons = [
  { format: 'glb', label: 'GLB' },
  { format: 'obj', label: 'OBJ' },
  { format: 'stl', label: 'STL' },
];

const faultOptions = [
    { state: 'FAULT_THERMAL', label: 'Thermal Plant Line' },
    { state: 'FAULT_HYDRO', label: 'Hydro Plant Line' },
    { state: 'FAULT_NUCLEAR', label: 'Nuclear Plant Line' },
    { state: 'FAULT_SOLAR', label: 'Solar Farm Line' },
    { state: 'FAULT_WIND', label: 'Wind Farm Line' },
];

export const ControlPanel: React.FC<ControlPanelProps> = ({
    simulationState,
    setSimulationState,
    onExport,
    simulateZ1Failure,
    setSimulateZ1Failure,
    simulateZ2Failure,
    setSimulateZ2Failure,
}) => {
    const [showFaults, setShowFaults] = useState(false);

    const isFaultActive = simulationState.startsWith('FAULT_');
    const isBlackout = simulationState === 'BLACKOUT';
    const isGridLockout = simulationState === 'GRID_LOCKOUT';
    const isSimulating = simulationState !== 'NORMAL' && simulationState !== 'GRID_LOCKOUT';

    const handleFaultSelection = (state: SimulationState) => {
        setSimulationState(state);
        setShowFaults(false);
    }
    
    if (isGridLockout) {
        return (
             <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900/80 backdrop-blur-sm z-10 flex justify-center items-center gap-4 border-t-2 border-red-500 shadow-lg">
                <div className="flex flex-col items-center gap-2 p-3 bg-red-900/60 rounded-lg shadow-md text-center border border-red-700">
                    <span className="font-bold text-lg text-red-300">UNRECOVERABLE FAULT - GRID LOCKOUT</span>
                    <span className="text-sm text-gray-300">A persistent fault was not isolated in time, causing a cascading failure.</span>
                    <button
                        onClick={() => setSimulationState('NORMAL')}
                        className="mt-2 px-6 py-2 text-md font-medium text-white bg-green-600 hover:bg-green-700 rounded-md flex items-center gap-2 transition-all duration-200 ring-2 ring-offset-2 ring-offset-gray-800 ring-white"
                    >
                        <PlayIcon className="w-5 h-5" />
                        Reset Grid
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900/80 backdrop-blur-sm z-10 flex justify-center items-center gap-4 border-t border-gray-700">
            {/* Simulation Controls */}
            <div className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg shadow-md">
                <span className="font-semibold mr-2 text-gray-300">Simulation:</span>
                
                <button
                    onClick={() => setSimulationState('NORMAL')}
                    disabled={isSimulating}
                    className={`px-4 py-2 text-sm font-medium text-white rounded-md flex items-center gap-2 transition-all duration-200 ${
                        simulationState === 'NORMAL' ? 'bg-green-600 ring-2 ring-offset-2 ring-offset-gray-800 ring-white' : 'bg-gray-700 hover:bg-green-700'
                    } ${isSimulating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <PlayIcon className="w-5 h-5" />
                    Normal
                </button>

                <button
                    onClick={() => setSimulationState('BLACKOUT')}
                    disabled={isSimulating}
                    className={`px-4 py-2 text-sm font-medium text-white rounded-md flex items-center gap-2 transition-all duration-200 ${
                        isBlackout ? 'bg-black ring-2 ring-offset-2 ring-offset-gray-800 ring-white' : 'bg-gray-700 hover:bg-black'
                    } ${isSimulating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <StopIcon className="w-5 h-5" />
                    Blackout
                </button>

                <div className="relative">
                    <button
                        onClick={() => setShowFaults(!showFaults)}
                        disabled={isBlackout || isSimulating}
                        className={`px-4 py-2 text-sm font-medium text-white rounded-md flex items-center gap-2 transition-all duration-200 ${
                            isFaultActive ? 'bg-red-600 ring-2 ring-offset-2 ring-offset-gray-800 ring-white animate-pulse' : 'bg-red-600 hover:bg-red-700'
                        } ${(isBlackout || isSimulating) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <BoltIcon className="w-5 h-5" />
                        <span>Trigger Fault</span>
                        <ChevronDownIcon className={`w-5 h-5 transition-transform ${showFaults ? 'rotate-180' : ''}`} />
                    </button>
                    {showFaults && (
                        <div className="absolute bottom-full mb-2 w-full bg-gray-700 rounded-md shadow-lg overflow-hidden">
                            {faultOptions.map(({state, label}) => (
                                <button key={state} onClick={() => handleFaultSelection(state)} className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-600">
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

             {/* Protection Failure Simulation */}
            <div className="flex items-center gap-3 p-2 bg-gray-800 rounded-lg shadow-md">
                <div className="flex items-center gap-2">
                     <ShieldExclamationIcon className="w-5 h-5 text-yellow-400"/>
                     <span className="font-semibold text-gray-300">Relay Failure:</span>
                </div>
                <label className="flex items-center space-x-2 cursor-pointer text-sm text-white">
                    <input type="checkbox" checked={simulateZ1Failure} onChange={(e) => setSimulateZ1Failure(e.target.checked)} disabled={isSimulating} className="form-checkbox h-4 w-4 rounded bg-gray-700 border-gray-600 text-yellow-500 focus:ring-yellow-500 disabled:opacity-50"/>
                    <span>Simulate Z1 Fail</span>
                </label>
                 <label className="flex items-center space-x-2 cursor-pointer text-sm text-white">
                    <input type="checkbox" checked={simulateZ2Failure} onChange={(e) => setSimulateZ2Failure(e.target.checked)} disabled={isSimulating || !simulateZ1Failure} className="form-checkbox h-4 w-4 rounded bg-gray-700 border-gray-600 text-yellow-500 focus:ring-yellow-500 disabled:opacity-50"/>
                    <span>Simulate Z2 Fail</span>
                </label>
            </div>

            {/* Export Controls */}
            <div className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg shadow-md">
                <span className="font-semibold mr-2 text-gray-300">Export:</span>
                {exportButtons.map(({ format, label }) => (
                   <button
                       key={format}
                       onClick={() => onExport(format as 'glb' | 'obj' | 'stl')}
                       className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md flex items-center gap-2 transition-all duration-200"
                   >
                       <DownloadIcon className="w-5 h-5" />
                       {label}
                   </button>
                ))}
            </div>
        </div>
    );
};
