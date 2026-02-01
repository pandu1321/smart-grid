
import React from 'react';
import * as THREE from 'three';
import { Cylinder, Box, Sphere } from '@react-three/drei';
import { SimulationState } from '../../types';
import { SubstationTransformer, SubstationCircuitBreaker, SubstationIsolator, SubstationBusBar, SubstationCT, SubstationPT, SubstationLightningArrester } from './SubstationParts';

interface PowerPlantProps {
    type: 'thermal' | 'hydro' | 'nuclear' | 'gas';
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

interface PlantSpecificProps {
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

const ThermalPlant: React.FC<PlantSpecificProps> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_THERMAL';
    const isIsolated = simulationState === 'ISOLATION_THERMAL';
    
    let substationState: SimulationState = 'NORMAL';
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    return (
        <group position={[-70, 0, -20]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Thermal Power Plant'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {/* Main Plant */}
            <group>
                {/* Boiler Drum */}
                <group position={[0, 6, 0]}
                    onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Boiler Unit'); }}
                    onPointerOut={() => { setActiveComponentName('Thermal Power Plant'); }}
                >
                    <Cylinder args={[3, 3, 12, 32]} castShadow>
                        <meshStandardMaterial color="#616161" />
                    </Cylinder>
                    {/* External pipes */}
                    <Cylinder args={[0.3, 0.3, 8, 16]} position={[3.2, 4, 0]} rotation={[0,0,Math.PI/2]}><meshStandardMaterial color="#757575"/></Cylinder>
                </group>

                {/* Coal Handling */}
                <group
                     onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Coal Handling'); }}
                     onPointerOut={() => { setActiveComponentName('Thermal Power Plant'); }}
                >
                    <Box args={[4,6,4]} position={[-12,3,-5]}><meshStandardMaterial color="#4E342E"/></Box>
                    <Box args={[12, 1, 1]} position={[-6, 6, -5]} rotation={[0,0, -Math.PI/8]}><meshStandardMaterial color="#A1887F"/></Box>
                </group>

                {/* Steam Turbine */}
                <group position={[8, 2, 0]}
                    onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Steam Turbine Hall'); }}
                    onPointerOut={() => { setActiveComponentName('Thermal Power Plant'); }}
                >
                    <Cylinder args={[2, 2, 8, 32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                        <meshStandardMaterial color="#37474F" />
                    </Cylinder>
                </group>
                {/* Generator */}
                <group
                    onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Generator'); }}
                    onPointerOut={() => { setActiveComponentName('Thermal Power Plant'); }}
                >
                    <Box args={[6, 4, 4]} position={[16, 2, 0]} castShadow>
                        <meshStandardMaterial color="#1E88E5" />
                    </Box>
                </group>
            </group>
            {/* In-built Substation (400kV) */}
            <group position={[0, 0, 15]}>
                <SubstationTransformer position={[0,0,0]} size={[10,6,6]} setActiveComponentName={setActiveComponentName}/>
                <SubstationCircuitBreaker position={[10, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationIsolator position={[15, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationBusBar position={[10, 7, 0]} length={20} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationCT position={[18, 1, 0]} setActiveComponentName={setActiveComponentName}/>
                <SubstationPT position={[22, 0, 0]} setActiveComponentName={setActiveComponentName}/>
                <SubstationLightningArrester position={[25, 0, 0]} setActiveComponentName={setActiveComponentName}/>
            </group>
        </group>
    );
};

const HydroPlant: React.FC<PlantSpecificProps> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_HYDRO';
    const isIsolated = simulationState === 'ISOLATION_HYDRO';

    let substationState: SimulationState = 'NORMAL';
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    const damShape = new THREE.Shape();
    damShape.moveTo(-2, 0); // Base width of 4m
    damShape.lineTo(2, 0);
    damShape.lineTo(1.5, 10);
    damShape.lineTo(-1.5, 10);
    damShape.closePath();
    const extrudeSettings = { depth: 18, bevelEnabled: false };
    const damGeometry = new THREE.ExtrudeGeometry(damShape, extrudeSettings);
    damGeometry.center();

    return (
        <group position={[-25, 5, -25]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Hydro Power Plant'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            <mesh geometry={damGeometry} castShadow
                onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Gravity Dam'); }}
                onPointerOut={() => { setActiveComponentName('Hydro Power Plant'); }}
            >
                 <meshStandardMaterial color="#546E7A" />
            </mesh>
            {/* Penstock */}
            <group position={[0, -3, 9]} rotation={[Math.PI / 4, 0, 0]}
                 onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Penstock'); }}
                 onPointerOut={() => { setActiveComponentName('Hydro Power Plant'); }}
            >
                <Cylinder args={[1.2, 1.2, 10, 32]} castShadow>
                    <meshStandardMaterial color="#0277BD" />
                </Cylinder>
            </group>
            {/* Turbine */}
            <group
                onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Francis Turbine'); }}
                onPointerOut={() => { setActiveComponentName('Hydro Power Plant'); }}
            >
                <Cylinder args={[2,2,2,32]} position={[0, -4, 15]} castShadow>
                    <meshStandardMaterial color="#455A64" />
                </Cylinder>
            </group>
            {/* In-built Substation (220kV) */}
            <group position={[15, -5, 0]}>
                <SubstationTransformer position={[0,0,0]} size={[8,5,5]} setActiveComponentName={setActiveComponentName}/>
                <SubstationCircuitBreaker position={[8, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationIsolator position={[13, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationBusBar position={[10, 6, -2]} length={15} state={substationState} setActiveComponentName={setActiveComponentName} />
                <SubstationBusBar position={[10, 6, 2]} length={15} state={substationState} setActiveComponentName={setActiveComponentName} />
                <SubstationLightningArrester position={[6,0,0]} setActiveComponentName={setActiveComponentName}/>
            </group>
        </group>
    );
};

const NuclearPlant: React.FC<PlantSpecificProps> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_NUCLEAR';
    const isIsolated = simulationState === 'ISOLATION_NUCLEAR';

    let substationState: SimulationState = 'NORMAL';
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    return (
        <group position={[25, 0, -20]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Nuclear Power Plant'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {/* Reactor Containment */}
            <group position={[0, 0, 0]}
                 onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Reactor Containment'); }}
                 onPointerOut={() => { setActiveComponentName('Nuclear Power Plant'); }}
            >
                <mesh castShadow>
                    <sphereGeometry args={[5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#ECEFF1" side={THREE.DoubleSide}/>
                </mesh>
            </group>
            {/* Cooling Towers */}
            <group
                 onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Cooling Tower'); }}
                 onPointerOut={() => { setActiveComponentName('Nuclear Power Plant'); }}
            >
                <Cylinder args={[2, 3, 12, 32]} position={[-12, 6, 0]} castShadow>
                    <meshStandardMaterial color="#CFD8DC" />
                </Cylinder>
                <Cylinder args={[2, 3, 12, 32]} position={[12, 6, 0]} castShadow>
                    <meshStandardMaterial color="#CFD8DC" />
                </Cylinder>
            </group>
            {/* In-built Substation (765kV) */}
            <group position={[0, 0, 15]}>
                <SubstationTransformer position={[0,0,0]} size={[12,8,8]} setActiveComponentName={setActiveComponentName}/>
                <SubstationCircuitBreaker position={[-10, 0, 0]} state={substationState} height={8} setActiveComponentName={setActiveComponentName}/>
                <SubstationIsolator position={[-15, 0, 0]} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationBusBar position={[10, 9, 0]} length={25} state={substationState} setActiveComponentName={setActiveComponentName}/>
                <SubstationLightningArrester position={[-8,0,0]} height={8} setActiveComponentName={setActiveComponentName}/>
                <SubstationLightningArrester position={[8,0,0]} height={8} setActiveComponentName={setActiveComponentName}/>
            </group>
        </group>
    );
};

const GasDieselPlant: React.FC<PlantSpecificProps> = ({ simulationState, setActiveComponentName }) => {
    const isFaulted = simulationState === 'FAULT_GAS';
    const isIsolated = simulationState === 'ISOLATION_GAS';

    let substationState: SimulationState = 'NORMAL';
    if (isFaulted) substationState = 'FAULT';
    if (isIsolated) substationState = 'ISOLATION';
    if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') substationState = 'FAULT';

    return (
        <group position={[70, 0, -20]}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Gas & Diesel Plant'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {/* Gas Turbine */}
            <group
                onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Gas Turbine'); }}
                onPointerOut={() => { setActiveComponentName('Gas & Diesel Plant'); }}
            >
                <Cylinder args={[2,2,8,32]} position={[0,2,0]} rotation={[0,0,Math.PI/2]}><meshStandardMaterial color="#455A64"/></Cylinder>
                <Box args={[3,3,3]} position={[-5, 1.5, 0]}><meshStandardMaterial color="#607D8B"/></Box>
                <Cylinder args={[1,1,10,16]} position={[5,5,0]}><meshStandardMaterial color="#78909C"/></Cylinder>
            </group>

             {/* Diesel Generator */}
            <group position={[0, 0, 10]}
                 onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Diesel Generator'); }}
                 onPointerOut={() => { setActiveComponentName('Gas & Diesel Plant'); }}
            >
                 <Box args={[6,3,3]} position={[0,1.5,0]}><meshStandardMaterial color="#37474F"/></Box>
                 <Box args={[2,2,2]} position={[4,1,0]}><meshStandardMaterial color="#1E88E5"/></Box>
            </group>
            
            {/* In-built GIS Substation (132kV) */}
            <group position={[15, 0, 0]}
                 onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('GIS Substation'); }}
                 onPointerOut={() => { setActiveComponentName('Gas & Diesel Plant'); }}
            >
                 <Box args={[12, 5, 8]} position={[0,2.5,0]}>
                    <meshStandardMaterial color="#B0BEC5"/>
                 </Box>
            </group>
        </group>
    );
}


export const PowerPlantComponents: React.FC<PowerPlantProps> = ({ type, simulationState, setActiveComponentName }) => {
    switch(type) {
        case 'thermal': return <ThermalPlant simulationState={simulationState} setActiveComponentName={setActiveComponentName} />;
        case 'hydro': return <HydroPlant simulationState={simulationState} setActiveComponentName={setActiveComponentName} />;
        case 'nuclear': return <NuclearPlant simulationState={simulationState} setActiveComponentName={setActiveComponentName} />;
        case 'gas': return <GasDieselPlant simulationState={simulationState} setActiveComponentName={setActiveComponentName} />;
        default: return null;
    }
};