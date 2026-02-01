
import React from 'react';
import { Box, Cylinder } from '@react-three/drei';
import { SimulationState } from '../../types';
import { SubstationTransformer, SubstationCircuitBreaker, SubstationIsolator, SubstationLightningArrester } from './SubstationParts';

interface RenewableProps {
    type: 'solar' | 'wind';
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

interface RenewablePartProps {
    setActiveComponentName: (name: string | null) => void;
    position?: [number, number, number];
    simulationState?: SimulationState;
}

const SolarFarm: React.FC<{simulationState: SimulationState, setActiveComponentName: (name: string | null) => void}> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_SOLAR';
    const isIsolated = simulationState === 'ISOLATION_SOLAR';
    
    let substationState: SimulationState = simulationState;
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    return (
        <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Solar Farm'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {Array.from({ length: 5 }).map((_, row) =>
                Array.from({ length: 4 }).map((_, col) => (
                    <SolarPanel key={`${row}-${col}`} position={[col * 8, 0, row * 5]} setActiveComponentName={setActiveComponentName} />
                ))
            )}
            <BatteryStorage position={[12, 0, -5]} setActiveComponentName={setActiveComponentName}/>

            {/* Solar Farm Substation */}
            <group position={[15, 0, -15]}>
                <SubstationTransformer position={[0, 0, 0]} size={[8, 5, 5]} setActiveComponentName={setActiveComponentName}/>
                <SubstationCircuitBreaker position={[8, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationIsolator position={[13, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationLightningArrester position={[6, 0, 0]} setActiveComponentName={setActiveComponentName}/>
            </group>
        </group>
    );
};

const SolarPanel: React.FC<RenewablePartProps> = ({position, setActiveComponentName}) => (
    <group position={position} rotation={[-Math.PI / 6, 0, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Solar Panel'); }}
        onPointerOut={() => { setActiveComponentName('Solar Farm'); }}
    >
        <Box args={[6, 3, 0.2]} position={[0, 0.2, 0]} castShadow>
            <meshStandardMaterial color="#0D47A1" />
        </Box>
        <Box args={[6.3, 3.3, 0.3]} position={[0, 0.1, 0]}>
            <meshStandardMaterial color="gray" />
        </Box>
    </group>
);

const WindFarm: React.FC<{simulationState: SimulationState, setActiveComponentName: (name: string | null) => void}> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_WIND';
    const isIsolated = simulationState === 'ISOLATION_WIND';
    
    let substationState: SimulationState = simulationState;
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    return (
         <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Wind Farm'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
         >
            {/* Turbines */}
            {Array.from({ length: 3 }).map((_, row) =>
                Array.from({ length: 3 }).map((_, col) => (
                    <WindTurbine key={`${row}-${col}`} position={[col * 12, 0, row * 12]} setActiveComponentName={setActiveComponentName} />
                ))
            )}
            <BatteryStorage position={[12, 0, -8]} setActiveComponentName={setActiveComponentName}/>

            {/* New Wind Farm Substation */}
            <group position={[15, 0, -15]}>
                <SubstationTransformer position={[0, 0, 0]} size={[8, 5, 5]} setActiveComponentName={setActiveComponentName}/>
                <SubstationCircuitBreaker position={[8, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationIsolator position={[13, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationLightningArrester position={[6, 0, 0]} setActiveComponentName={setActiveComponentName}/>
            </group>
        </group>
    );
};


const WindTurbine: React.FC<RenewablePartProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Wind Turbine'); }}
        onPointerOut={() => { setActiveComponentName('Wind Farm'); }}
    >
        {/* Tower */}
        <Cylinder args={[0.6, 0.9, 15, 16]} position={[0, 7.5, 0]} castShadow>
            <meshStandardMaterial color="#BDBDBD" />
        </Cylinder>
        {/* Nacelle */}
        <Box args={[2, 1.5, 1.5]} position={[0, 15.5, 0]} castShadow>
             <meshStandardMaterial color="#EEEEEE" />
        </Box>
        {/* Blades */}
        {[0, 1, 2].map(i => (
            <group key={i} rotation={[0, 0, (i * 2 * Math.PI) / 3]}>
                <Box args={[0.5, 4, 0.2]} position={[0, 15.5, 1.5]} rotation={[Math.PI / 12, 0, 0]} castShadow>
                    <meshStandardMaterial color="#EEEEEE" />
                </Box>
            </group>
        ))}
    </group>
);

const BatteryStorage: React.FC<RenewablePartProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Battery Storage Unit'); }}
        onPointerOut={() => { setActiveComponentName('Solar Farm'); }} // Assume parent is a farm
    >
        <Box args={[8, 4, 4]} position={[0, 2, 0]} castShadow>
            <meshStandardMaterial color="#37474F" />
        </Box>
    </group>
);


export const RenewableComponents: React.FC<RenewableProps> = ({ type, simulationState, setActiveComponentName }) => {
    switch (type) {
        case 'solar':
            return (
                <>
                    {/* Solar Farm 1 */}
                    <group position={[-60, 0, 20]}><SolarFarm simulationState={simulationState} setActiveComponentName={setActiveComponentName}/></group>
                    {/* Solar Farm 2 */}
                    <group position={[-85, 0, 20]}><SolarFarm simulationState={simulationState} setActiveComponentName={setActiveComponentName}/></group>
                </>
            );
        case 'wind':
            return (
                <>
                    {/* Wind Farm 1 */}
                    <group position={[60, 0, 20]}><WindFarm simulationState={simulationState} setActiveComponentName={setActiveComponentName}/></group>
                    {/* Wind Farm 2 */}
                    <group position={[85, 0, 20]}><WindFarm simulationState={simulationState} setActiveComponentName={setActiveComponentName}/></group>
                </>
            );
        default: return null;
    }
};
