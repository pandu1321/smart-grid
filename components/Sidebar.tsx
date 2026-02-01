
import React, { useState } from 'react';
import { ComponentConfig, ComponentKey } from '../types';
import { EyeIcon, EyeSlashIcon, ChevronDownIcon, ChevronUpIcon, GenerationIcon, RenewableIcon, TransmissionIcon, SubstationIcon, DistributionIcon, ConsumersIcon, ControlIcon, PlatformIcon } from './icons/Icons';

interface SidebarProps {
    componentConfig: ComponentConfig;
    setComponentConfig: React.Dispatch<React.SetStateAction<ComponentConfig>>;
}

const componentGroups = {
    'platform': { name: 'Base Platform', keys: ['basePlatform'], icon: PlatformIcon },
    'generation': { name: 'Generation', keys: ['thermal', 'hydro', 'nuclear', 'gas'], icon: GenerationIcon },
    'renewables': { name: 'Renewables', keys: ['solar', 'wind'], icon: RenewableIcon },
    'transmission': { name: 'Transmission', keys: ['transmission'], icon: TransmissionIcon },
    'substation': { name: 'Substation', keys: ['substation'], icon: SubstationIcon },
    'distribution': { name: 'Distribution', keys: ['distribution'], icon: DistributionIcon },
    'consumers': { name: 'Consumers', keys: ['consumers'], icon: ConsumersIcon },
    'control': { name: 'Control', keys: ['control'], icon: ControlIcon },
};

const componentDetails: Record<ComponentKey, string> = {
    basePlatform: "Base Board",
    thermal: "Thermal Plant",
    hydro: "Hydro Plant",
    nuclear: "Nuclear Plant",
    gas: "Gas & Diesel Plant",
    solar: "Solar Panels",
    wind: "Wind Turbines",
    transmission: "Transmission Lines",
    substation: "Grid Substations",
    distribution: "Distribution Network",
    consumers: "Consumers",
    control: "SCADA & Control",
}

export const Sidebar: React.FC<SidebarProps> = ({ componentConfig, setComponentConfig }) => {
    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
        Object.keys(componentGroups).reduce((acc, key) => ({...acc, [key]: true}), {})
    );

    const toggleComponent = (key: ComponentKey) => {
        setComponentConfig(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleGroup = (groupKey: string) => {
        setExpandedGroups(prev => ({...prev, [groupKey]: !prev[groupKey]}));
    };

    const isGroupVisible = (keys: ComponentKey[]) => keys.some(key => componentConfig[key]);
    
    const toggleGroupVisibility = (keys: ComponentKey[]) => {
      const currentlyVisible = isGroupVisible(keys);
      setComponentConfig(prev => {
        const newConfig = {...prev};
        keys.forEach(key => {
          newConfig[key] = !currentlyVisible;
        });
        return newConfig;
      });
    };

    return (
        <aside className="w-80 bg-gray-900 p-4 overflow-y-auto z-10 shadow-lg border-r border-gray-700">
            <h2 className="text-lg font-semibold text-white mb-4">Scene Components</h2>
            <div className="space-y-2">
                {Object.entries(componentGroups).map(([groupKey, group]) => (
                    <div key={groupKey} className="bg-gray-800 rounded-lg">
                        <button onClick={() => toggleGroup(groupKey)} className="w-full flex justify-between items-center p-3 text-left font-semibold text-gray-200 hover:bg-gray-700 rounded-t-lg">
                            <div className="flex items-center">
                                <group.icon className="w-5 h-5 mr-3 text-blue-400" />
                                <span>{group.name}</span>
                            </div>
                            <div className="flex items-center">
                               <button onClick={(e) => { e.stopPropagation(); toggleGroupVisibility(group.keys as ComponentKey[]); }} className="mr-3 p-1 rounded-full hover:bg-gray-600">
                                  {isGroupVisible(group.keys as ComponentKey[]) ? <EyeIcon className="w-5 h-5"/> : <EyeSlashIcon className="w-5 h-5"/>}
                               </button>
                               {expandedGroups[groupKey] ? <ChevronUpIcon className="w-5 h-5"/> : <ChevronDownIcon className="w-5 h-5"/>}
                            </div>
                        </button>
                        {expandedGroups[groupKey] && (
                            <div className="p-3 border-t border-gray-700">
                                {group.keys.map(key => (
                                    <label key={key} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-gray-700 rounded">
                                        <input
                                            type="checkbox"
                                            className="form-checkbox h-5 w-5 rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-blue-500"
                                            checked={componentConfig[key as ComponentKey]}
                                            onChange={() => toggleComponent(key as ComponentKey)}
                                        />
                                        <span className="text-gray-300">{componentDetails[key as ComponentKey]}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </aside>
    );
};