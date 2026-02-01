
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Scene } from 'three';
import { Sidebar } from './components/Sidebar';
import { Viewer } from './components/Viewer';
import { ControlPanel } from './components/ControlPanel';
import { SimulationState, ComponentConfig } from './types';
import { exportToGLB, exportToOBJ, exportToSTL } from './lib/exporters';
import { LogoIcon } from './components/icons/Icons';
import { LoadCurve } from './components/LoadCurve';
import { Tooltip } from './components/Tooltip';
import { SCADAPanel } from './components/SCADAPanel';
import { InfoPanel } from './components/InfoPanel';

const initialComponentConfig: ComponentConfig = {
    basePlatform: true,
    thermal: true,
    hydro: true,
    nuclear: true,
    gas: true,
    solar: true,
    wind: true,
    transmission: true,
    substation: true,
    distribution: true,
    consumers: true,
    control: true,
};

const App: React.FC = () => {
    const [componentConfig, setComponentConfig] = useState<ComponentConfig>(initialComponentConfig);
    const [simulationState, setSimulationState] = useState<SimulationState>('NORMAL');
    const [activeComponentName, setActiveComponentName] = useState<string | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
    const [protectionLog, setProtectionLog] = useState<string[]>([]);
    const [simulateZ1Failure, setSimulateZ1Failure] = useState(false);
    const [simulateZ2Failure, setSimulateZ2Failure] = useState(false);
    
    const sceneRef = useRef<Scene | null>(null);
    const simulationTimerRef = useRef<number | null>(null);

    useEffect(() => {
        if (simulationTimerRef.current) {
            clearTimeout(simulationTimerRef.current);
            simulationTimerRef.current = null;
        }

        const addLog = (message: string) => {
            const timestamp = new Date().toLocaleTimeString();
            setProtectionLog(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 100)); // Keep log to 100 entries
        };

        if (simulationState.startsWith('FAULT_')) {
            const plant = simulationState.split('_')[1];
            addLog(`Fault detected on ${plant} transmission line.`);

            if (!simulateZ1Failure) {
                addLog(`Zone-1 protection relay activated for ${plant} line.`);
                simulationTimerRef.current = window.setTimeout(() => {
                    addLog(`Zone-1 Trip: Breaker opened. Isolating ${plant}.`);
                    setSimulationState(`ISOLATION_${plant}`);
                }, 1000); // 1s for visual effect
                return;
            }
            
            addLog(`WARNING: Zone-1 protection failed for ${plant}.`);
            
            if (!simulateZ2Failure) {
                addLog(`Zone-2 protection relay activated for ${plant} line (0.4s delay).`);
                 simulationTimerRef.current = window.setTimeout(() => {
                    addLog(`Zone-2 Trip: Breaker opened. Isolating ${plant}.`);
                    setSimulationState(`ISOLATION_${plant}`);
                }, 4000); // 4s for demo (real is ~0.4s)
                return;
            }

            addLog(`WARNING: Zone-2 protection failed for ${plant}.`);
            addLog(`Zone-3 remote backup protection activated for ${plant} line (1.0s delay).`);
            simulationTimerRef.current = window.setTimeout(() => {
                addLog(`Zone-3 Trip: Remote backup breaker opened. Isolating ${plant}.`);
                setSimulationState(`ISOLATION_${plant}`);
            }, 8000); // 8s for demo (real is ~1s)
            
        } else if (simulationState.startsWith('ISOLATION_')) {
            addLog(`Faulted section isolated. Initiating self-healing sequence.`);
            simulationTimerRef.current = window.setTimeout(() => {
                addLog(`Self-Healing: Rerouting power. Grid stabilizing.`);
                setSimulationState('SELF_HEALING');
            }, 3000);
        } else if (simulationState === 'SELF_HEALING') {
             addLog(`Power successfully rerouted. Grid returning to normal operation.`);
             simulationTimerRef.current = window.setTimeout(() => {
                addLog(`Grid status: NOMINAL.`);
                setSimulationState('NORMAL');
            }, 4000);
        }

        return () => {
            if (simulationTimerRef.current) {
                clearTimeout(simulationTimerRef.current);
            }
        };
    }, [simulationState, simulateZ1Failure, simulateZ2Failure]);


    const handleExport = useCallback((format: 'glb' | 'obj' | 'stl') => {
        if (sceneRef.current) {
            switch (format) {
                case 'glb':
                    exportToGLB(sceneRef.current);
                    break;
                case 'obj':
                    exportToOBJ(sceneRef.current);
                    break;
                case 'stl':
                    exportToSTL(sceneRef.current);
                    break;
            }
        } else {
            console.error("Scene reference is not set.");
        }
    }, []);

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        setTooltipPosition({ x: event.clientX, y: event.clientY });
    };

    return (
        <div className="flex flex-col h-screen bg-gray-800" onMouseMove={handleMouseMove}>
            <header className="bg-gray-900 text-white p-3 flex items-center shadow-lg z-20 border-b border-gray-700">
                 <LogoIcon className="w-8 h-8 mr-3 text-blue-400" />
                <h1 className="text-xl font-bold">Industrial Power System CAD Simulator</h1>
            </header>
            <div className="flex flex-1 overflow-hidden">
                <Sidebar componentConfig={componentConfig} setComponentConfig={setComponentConfig} />
                <InfoPanel 
                    componentName={activeComponentName}
                    simulationState={simulationState}
                    onClose={() => setActiveComponentName(null)}
                />
                <main className="flex-1 flex flex-row relative">
                    <div className="flex-1 flex flex-col relative">
                        <Viewer 
                            componentConfig={componentConfig} 
                            simulationState={simulationState} 
                            sceneRef={sceneRef}
                            setActiveComponentName={setActiveComponentName}
                        />
                        <LoadCurve simulationState={simulationState} />
                        <Tooltip name={activeComponentName} position={tooltipPosition} />
                        <ControlPanel 
                            simulationState={simulationState} 
                            setSimulationState={setSimulationState}
                            onExport={handleExport}
                            simulateZ1Failure={simulateZ1Failure}
                            setSimulateZ1Failure={setSimulateZ1Failure}
                            simulateZ2Failure={simulateZ2Failure}
                            setSimulateZ2Failure={setSimulateZ2Failure}
                        />
                    </div>
                    <SCADAPanel simulationState={simulationState} protectionLog={protectionLog} />
                </main>
            </div>
        </div>
    );
};

export default App;
