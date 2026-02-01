
import React, { useState, useEffect } from 'react';
import { SimulationState } from '../types';
import { getComponentData, ComponentData } from '../lib/componentData';
import { InformationCircleIcon, BoltIcon, ClockIcon, WrenchScrewdriverIcon, XCircleIcon } from './icons/Icons';

interface InfoPanelProps {
    componentName: string | null;
    simulationState: SimulationState;
    onClose: () => void;
}

const Section: React.FC<{ title: string; icon: React.FC<React.SVGProps<SVGSVGElement>>; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
    <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center border-b border-gray-700 pb-1">
            <Icon className="w-4 h-4 mr-2 text-blue-400" />
            {title}
        </h3>
        {children}
    </div>
);

export const InfoPanel: React.FC<InfoPanelProps> = ({ componentName, simulationState, onClose }) => {
    const [data, setData] = useState<ComponentData | null>(null);

    useEffect(() => {
        let intervalId: number | null = null;
        if (componentName) {
            setData(getComponentData(componentName, simulationState));
            intervalId = window.setInterval(() => {
                 setData(getComponentData(componentName, simulationState));
            }, 1000);
        } else {
            setData(null);
        }
        
        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [componentName, simulationState]);
    
    if (!componentName || !data) {
        return null;
    }

    return (
        <aside className="w-80 bg-gray-900 p-4 overflow-y-auto z-10 shadow-lg border-r border-gray-700 flex flex-col animate-slide-in">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-white truncate">{componentName}</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full">
                    <XCircleIcon className="w-6 h-6" />
                </button>
            </div>
            
            <div className="flex-1">
                {data.telemetry.length > 0 && (
                     <Section title="Real-Time Telemetry" icon={BoltIcon}>
                        <div className="space-y-2 text-sm">
                            {data.telemetry.map(item => (
                                <div key={item.label} className="flex justify-between items-center bg-gray-800 p-2 rounded-md">
                                    <span className="text-gray-400">{item.label}</span>
                                    <span className="font-mono font-semibold text-white">{item.value} <span className="text-gray-500">{item.unit}</span></span>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}
               
                {data.assetInfo.length > 0 && (
                     <Section title="Asset Information" icon={InformationCircleIcon}>
                         <div className="space-y-2 text-sm">
                            {data.assetInfo.map(item => (
                                <div key={item.label} className="flex justify-between items-center p-1">
                                    <span className="text-gray-400">{item.label}</span>
                                    <span className="text-gray-200">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}
                
                {data.history.length > 0 && (
                    <Section title="Maintenance & Event Log" icon={ClockIcon}>
                        <ul className="space-y-2 text-xs text-gray-400">
                             {data.history.map((item, index) => (
                                <li key={index} className="flex items-start">
                                    <WrenchScrewdriverIcon className="w-3 h-3 mr-2 mt-0.5 text-gray-500 flex-shrink-0" />
                                    <div>
                                        <span className="font-semibold mr-2">{item.date}:</span>
                                        <span>{item.event}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Section>
                )}
            </div>
        </aside>
    );
};
