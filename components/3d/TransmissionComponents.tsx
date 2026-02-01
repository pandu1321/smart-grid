
import React, { useRef } from 'react';
import { Box, Cylinder } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SimulationState } from '../../types';

interface TransmissionProps {
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

const InsulatorDisc: React.FC = () => (
    <group>
        {/* The main disc with a slight bevel to give a more detailed, filleted look */}
        <Cylinder args={[0.4, 0.38, 0.15, 16]}>
            <meshStandardMaterial color="#F5F5F5" roughness={0.3} metalness={0.1} />
        </Cylinder>
        {/* Metal cap on top */}
        <Cylinder args={[0.2, 0.2, 0.05, 16]} position={[0, 0.1, 0]}>
            <meshStandardMaterial color="#9E9E9E" roughness={0.4} metalness={0.8}/>
        </Cylinder>
    </group>
);

const InsulatorString: React.FC<{ count: number }> = ({ count }) => (
    <group>
        {[...Array(count)].map((_, i) => (
            <group key={i} position={[0, -i * 0.35, 0]}>
                <InsulatorDisc />
            </group>
        ))}
    </group>
);

const TransmissionTower: React.FC<{ height: number, insulators: number, base: number, setActiveComponentName: (name: string | null) => void }> = ({ height, insulators, base, setActiveComponentName }) => (
    <group
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Transmission Tower'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        {[...Array(Math.floor(height/4))].map((_, i) => {
            const shrink = (base/2) * (i / (height/4));
            return (
            <group key={i} position={[0, i * 4, 0]}>
                <Box args={[0.3, 4.2, 0.3]} position={[-(base/2) + shrink, 2, -(base/2) + shrink]} rotation={[0,0,0.1]}><meshStandardMaterial color="#424242" /></Box>
                <Box args={[0.3, 4.2, 0.3]} position={[(base/2) - shrink, 2, -(base/2) + shrink]} rotation={[0,0,-0.1]}><meshStandardMaterial color="#424242" /></Box>
                <Box args={[0.3, 4.2, 0.3]} position={[-(base/2) + shrink, 2, (base/2) - shrink]} rotation={[0.1,0,0]}><meshStandardMaterial color="#424242" /></Box>
                <Box args={[0.3, 4.2, 0.3]} position={[(base/2) - shrink, 2, (base/2) - shrink]} rotation={[-0.1,0,0]}><meshStandardMaterial color="#424242" /></Box>
            </group>
        )})}
        {/* Cross-arms */}
        <Box args={[8, 0.3, 0.3]} position={[0, height - 2, 0]}><meshStandardMaterial color="#424242" /></Box>
        <Box args={[10, 0.3, 0.3]} position={[0, height - 4, 0]}><meshStandardMaterial color="#424242" /></Box>
        
        <group position={[-4, height - 2, 0]}><InsulatorString count={insulators} /></group>
        <group position={[4, height - 2, 0]}><InsulatorString count={insulators} /></group>
        <group position={[-5, height - 4, 0]}><InsulatorString count={insulators} /></group>
        <group position={[5, height - 4, 0]}><InsulatorString count={insulators} /></group>

    </group>
);

const IotSensor: React.FC<{position: THREE.Vector3, setActiveComponentName: (name: string | null) => void}> = ({position, setActiveComponentName}) => (
    <Box args={[1,1,1]} position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('IoT Grid Sensor'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        <meshStandardMaterial color="purple" emissive="purple" emissiveIntensity={1} />
    </Box>
);

const PowerFlowArrow = ({ start, end, state }: { start: THREE.Vector3; end: THREE.Vector3; state: SimulationState }) => {
    const ref = useRef<THREE.Mesh>(null!);
    const speed = 15;
    const direction = end.clone().sub(start).normalize();
    const distance = start.distanceTo(end);

    useFrame((_, delta) => {
        if (!ref.current) return;
        
        let currentPos = ref.current.position.clone();
        currentPos.add(direction.clone().multiplyScalar(speed * delta));
        
        if (start.distanceTo(currentPos) >= distance) {
            ref.current.position.copy(start);
        } else {
            ref.current.position.copy(currentPos);
        }
    });
    
    // No power flow on faulted, isolated, or downed lines.
    if (state === 'ISOLATION' || state === 'BLACKOUT' || state === 'GRID_LOCKOUT' || state === 'FAULT') return null;
    
    const flowColor = '#FFFF00'; // Standard flow color
    
    return (
        <mesh ref={ref} position={start} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), direction)}>
             <coneGeometry args={[0.5, 1, 8]} />
             <meshStandardMaterial color={flowColor} emissive={flowColor} emissiveIntensity={2} />
        </mesh>
    );
};

const TransmissionLine: React.FC<{ start: THREE.Vector3, end: THREE.Vector3, state: SimulationState, color: string }> = ({ start, end, state, color }) => {
    const materialRef = useRef<THREE.MeshStandardMaterial>(null!);
    
    const direction = end.clone().sub(start);
    const length = direction.length();

    const position = start.clone().add(direction.clone().multiplyScalar(0.5));
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());

    useFrame(({ clock }) => {
        if (state === 'FAULT' && materialRef.current) {
            const intensity = Math.abs(Math.sin(clock.elapsedTime * 10)); // Fast flash
            materialRef.current.emissive.setHex(0xff0000);
            materialRef.current.emissiveIntensity = intensity * 2;
        } else {
            if(materialRef.current) {
                materialRef.current.emissive.setHex(0x000000);
                materialRef.current.emissiveIntensity = 0;
            }
        }
    });

    const getLineColor = () => {
        if (state === 'FAULT') return '#C62828'; // Line is specifically faulted
        if (state === 'BLACKOUT' || state === 'GRID_LOCKOUT' || state === 'ISOLATION') return '#4A5568'; // Line is de-energized
        return color; // Otherwise, show normal phase color
    }

    return (
        <group>
            <Cylinder args={[0.15, 0.15, length, 8]} position={position} quaternion={quaternion}>
                <meshStandardMaterial ref={materialRef} color={getLineColor()} />
            </Cylinder>
            <PowerFlowArrow start={start} end={end} state={state} />
        </group>
    );
};

// New Tower layout for the larger grid
const towerData = {
    // Thermal 400kV Line to EHV Substation
    'T_TH_1': { pos: new THREE.Vector3(-70, 0, 0), height: 28, insulators: 20, base: 4 },
    'T_TH_2': { pos: new THREE.Vector3(-40, 0, 5), height: 28, insulators: 20, base: 4 },
    'T_EHV_IN_400': { pos: new THREE.Vector3(-10, 0, 10), height: 28, insulators: 20, base: 4 },

    // Nuclear 765kV Line to EHV Substation
    'T_NU_1': { pos: new THREE.Vector3(25, 0, 0), height: 35, insulators: 25, base: 5 },
    'T_NU_2': { pos: new THREE.Vector3(10, 0, 5), height: 35, insulators: 25, base: 5 },
    'T_EHV_IN_765': { pos: new THREE.Vector3(0, 0, 10), height: 35, insulators: 25, base: 5 },

    // Hydro 220kV Line to EHV Substation
    'T_HY_1': { pos: new THREE.Vector3(-25, 0, -5), height: 22, insulators: 12, base: 4 },
    'T_HY_2': { pos: new THREE.Vector3(-15, 0, 5), height: 22, insulators: 12, base: 4 },

    // Gas 132kV Line to Primary Substation
    'T_GAS_1': { pos: new THREE.Vector3(70, 0, 0), height: 18, insulators: 8, base: 4 },
    'T_GAS_2': { pos: new THREE.Vector3(45, 0, 10), height: 18, insulators: 8, base: 4 },
    'T_PRI_IN_132': { pos: new THREE.Vector3(25, 0, 25), height: 18, insulators: 8, base: 4 },

    // EHV to Primary Substation (220kV)
    'T_EHV_OUT_220': { pos: new THREE.Vector3(5, 0, 15), height: 22, insulators: 12, base: 4 },
    'T_PRI_IN_220': { pos: new THREE.Vector3(15, 0, 25), height: 22, insulators: 12, base: 4 },
    
    // Primary to Distribution
    'T_PRI_OUT_DIST': { pos: new THREE.Vector3(20, 0, 35), height: 18, insulators: 8, base: 4 },

    // Renewable connections
    'T_SO_1': { pos: new THREE.Vector3(-60, 0, 25), height: 18, insulators: 8, base: 4 },
    'T_WI_1': { pos: new THREE.Vector3(60, 0, 25), height: 18, insulators: 8, base: 4 },
    // New renewable towers
    'T_SF2_1': { pos: new THREE.Vector3(-85, 0, 10), height: 18, insulators: 8, base: 4 },
    'T_WF2_1': { pos: new THREE.Vector3(85, 0, 10), height: 18, insulators: 8, base: 4 },
};

const connections: [keyof typeof towerData, keyof typeof towerData][] = [
    ['T_TH_1', 'T_TH_2'], ['T_TH_2', 'T_EHV_IN_400'],
    ['T_NU_1', 'T_NU_2'], ['T_NU_2', 'T_EHV_IN_765'],
    ['T_HY_1', 'T_HY_2'], ['T_HY_2', 'T_EHV_IN_400'], // Assuming hydro feeds into 400kV bus
    ['T_GAS_1', 'T_GAS_2'], ['T_GAS_2', 'T_PRI_IN_132'],
    ['T_EHV_OUT_220', 'T_PRI_IN_220'],
    ['T_PRI_IN_220', 'T_PRI_OUT_DIST'],
    ['T_SO_1', 'T_TH_2'], // Solar farm connects to thermal line
    ['T_WI_1', 'T_GAS_2'], // Wind farm connects to gas line
    // New renewable connections
    ['T_SF2_1', 'T_TH_1'],
    ['T_WF2_1', 'T_GAS_1'],
];

const phaseColors = ['#FF0000', '#FFFF00', '#0000FF']; // Red, Yellow, Blue

const plantConnectionMap: { [key: string]: [string, string][] } = {
    THERMAL: [['T_TH_1', 'T_TH_2'], ['T_TH_2', 'T_EHV_IN_400']],
    NUCLEAR: [['T_NU_1', 'T_NU_2'], ['T_NU_2', 'T_EHV_IN_765']],
    HYDRO: [['T_HY_1', 'T_HY_2'], ['T_HY_2', 'T_EHV_IN_400']],
    GAS: [['T_GAS_1', 'T_GAS_2'], ['T_GAS_2', 'T_PRI_IN_132']],
    SOLAR: [['T_SO_1', 'T_TH_2'], ['T_SF2_1', 'T_TH_1']],
    WIND: [['T_WI_1', 'T_GAS_2'], ['T_WF2_1', 'T_GAS_1']],
};

export const TransmissionComponents: React.FC<TransmissionProps> = ({simulationState, setActiveComponentName}) => {
    const faultedPlant = simulationState.startsWith('FAULT_') ? simulationState.split('_')[1] : null;
    const isolatedPlant = simulationState.startsWith('ISOLATION_') ? simulationState.split('_')[1] : null;

    const isConnectionAffected = (startKey: string, endKey: string, plant: string | null) => {
        if (!plant) return false;
        const affectedSegments = plantConnectionMap[plant] || [];
        return affectedSegments.some(segment =>
            (segment[0] === startKey && segment[1] === endKey) ||
            (segment[0] === endKey && segment[1] === startKey)
        );
    };

    return (
        <group>
            {Object.entries(towerData).map(([key, tower]) => (
                <group key={key} position={tower.pos}>
                    <TransmissionTower height={tower.height} insulators={tower.insulators} base={tower.base} setActiveComponentName={setActiveComponentName} />
                </group>
            ))}
            {connections.map(([startKey, endKey], i) => {
                const tower1 = towerData[startKey];
                const tower2 = towerData[endKey];
                
                const yOffset1 = tower1.height - 4 - (tower1.insulators * 0.35);
                const yOffset2 = tower2.height - 4 - (tower2.insulators * 0.35);

                const startPoints = [
                    new THREE.Vector3(-5, yOffset1, 0).add(tower1.pos),
                    new THREE.Vector3(0, yOffset1, 0).add(tower1.pos),
                    new THREE.Vector3(5, yOffset1, 0).add(tower1.pos),
                ];

                const endPoints = [
                    new THREE.Vector3(-5, yOffset2, 0).add(tower2.pos),
                    new THREE.Vector3(0, yOffset2, 0).add(tower2.pos),
                    new THREE.Vector3(5, yOffset2, 0).add(tower2.pos),
                ];

                let connectionState: SimulationState = 'NORMAL';
                if (simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT') {
                    connectionState = 'BLACKOUT';
                } else if (isConnectionAffected(startKey, endKey, faultedPlant)) {
                    connectionState = 'FAULT';
                } else if (isConnectionAffected(startKey, endKey, isolatedPlant)) {
                    connectionState = 'ISOLATION';
                } else if (simulationState === 'SELF_HEALING') {
                    connectionState = 'SELF_HEALING';
                }
                
                return (
                    <React.Fragment key={i}>
                        {startPoints.map((startPoint, index) => (
                            <TransmissionLine
                                key={index}
                                start={startPoint}
                                end={endPoints[index]}
                                state={connectionState}
                                color={phaseColors[index]}
                            />
                        ))}
                    </React.Fragment>
                );
            })}
             <IotSensor position={new THREE.Vector3(-10, towerData['T_EHV_IN_400'].height - 5, 12)} setActiveComponentName={setActiveComponentName} />
        </group>
    );
};
