
import React from 'react';
import { SimulationState } from '../../types';
import { SubstationTransformer, SubstationCircuitBreaker, SubstationIsolator, SubstationCT, SubstationPT, SubstationLightningArrester, SubstationBusBar } from './SubstationParts';

interface GridSubstationsProps {
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

const EHVSubstation: React.FC<GridSubstationsProps> = ({ simulationState, setActiveComponentName }) => {
    let localSimState = (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') ? 'FAULT' : 'NORMAL';

    return (
        <group position={[0, 0, 10]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('EHV Substation (400/220kV)'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {/* 400kV Busbars */}
            <SubstationBusBar position={[-15, 8, -5]} length={30} state={localSimState} setActiveComponentName={setActiveComponentName} />
            <SubstationBusBar position={[-15, 8, 5]} length={30} state={localSimState} setActiveComponentName={setActiveComponentName} />
            
            {/* 400/220kV Transformers */}
            <SubstationTransformer position={[-5, 0, 0]} size={[10, 8, 8]} setActiveComponentName={setActiveComponentName} />
            <SubstationTransformer position={[5, 0, 0]} size={[10, 8, 8]} setActiveComponentName={setActiveComponentName} />

            {/* Breakers and Isolators */}
            <SubstationCircuitBreaker position={[-20, 0, 0]} height={7} state={localSimState} setActiveComponentName={setActiveComponentName} />
            <SubstationIsolator position={[-25, 0, 0]} state={localSimState} setActiveComponentName={setActiveComponentName} />

        </group>
    );
};

const PrimarySubstation: React.FC<GridSubstationsProps> = ({ simulationState, setActiveComponentName }) => {
     let localSimState = (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') ? 'FAULT' : 'NORMAL';

    return (
        <group position={[20, 0, 30]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Primary Substation (220/132kV)'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {/* 220kV Bus */}
            <SubstationBusBar position={[0, 7, -5]} length={20} state={localSimState} setActiveComponentName={setActiveComponentName} />
            
            {/* 220/132kV Transformer */}
            <SubstationTransformer position={[0, 0, 0]} size={[8, 6, 6]} setActiveComponentName={setActiveComponentName} />

            {/* 132kV Side */}
            <SubstationCircuitBreaker position={[10, 0, 0]} state={localSimState} setActiveComponentName={setActiveComponentName} />
            <SubstationCT position={[15, 1, 0]} setActiveComponentName={setActiveComponentName} />
            <SubstationPT position={[18, 0, 0]} setActiveComponentName={setActiveComponentName} />
        </group>
    );
};


export const GridSubstations: React.FC<GridSubstationsProps> = ({ simulationState, setActiveComponentName }) => {
    return (
        <>
            <EHVSubstation simulationState={simulationState} setActiveComponentName={setActiveComponentName} />
            <PrimarySubstation simulationState={simulationState} setActiveComponentName={setActiveComponentName} />
        </>
    );
};