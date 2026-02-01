
import React from 'react';
import { Box, RoundedBox } from '@react-three/drei';
import { SimulationState } from '../../types';

interface GridProps {
    type: 'consumers' | 'control';
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

interface ConsumerProps {
    position: [number, number, number];
    setActiveComponentName: (name: string | null) => void;
}

const Consumers: React.FC<ConsumerProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Residential Consumer'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        {/* House */}
        <Box args={[6, 5, 6]} position={[0, 2.5, 0]}>
            <meshStandardMaterial color="#FFFDE7" />
        </Box>
        <mesh position={[0, 5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[4.25, 2, 4]} />
            <meshStandardMaterial color="#A1887F" />
        </mesh>
        {/* Smart Meter */}
        <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Smart Meter'); }}
            onPointerOut={() => { setActiveComponentName('Residential Consumer'); }}
        >
            <Box args={[1.5, 1, 0.5]} position={[3.25, 2, 0]}>
                <meshStandardMaterial color="#263238" />
            </Box>
        </group>
    </group>
);

const Control = ({ simulationState, setActiveComponentName }: { simulationState: SimulationState, setActiveComponentName: (name: string | null) => void }) => {
    const linkColor = simulationState.startsWith('FAULT') || simulationState === 'BLACKOUT' || simulationState === 'GRID_LOCKOUT' ? 'red' : '#00B0FF';
    return (
        <group position={[0, 0, 40]}>
            {/* SCADA Control Center */}
            <group
                onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('SCADA Control Center'); document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
            >
                <Box args={[10, 6, 8]} position={[0, 3, 0]}>
                    <meshStandardMaterial color="#263238" />
                </Box>
            </group>
            {/* AI Server Rack */}
            <group
                onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('AI Server Rack'); document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
            >
                <Box args={[2, 6, 2]} position={[8, 3, 0]}>
                    <meshStandardMaterial color="#1B5E20" />
                </Box>
            </group>
            {/* Communication Links */}
            <mesh rotation={[0,0,Math.PI/2]} position={[0,8,0]}>
                <cylinderGeometry args={[0.1, 0.1, 60, 8]}/>
                <meshStandardMaterial color={linkColor} emissive={linkColor} emissiveIntensity={2}/>
            </mesh>
        </group>
    );
};

const consumerGrid = [
    [25, 25], [35, 25],
    [25, 35], [35, 35],
];

export const GridComponents: React.FC<GridProps> = ({ type, simulationState, setActiveComponentName }) => {
    switch (type) {
        case 'consumers': 
            return <>
                {consumerGrid.map(([x, z], i) => (
                    <Consumers key={i} position={[x, 0, z]} setActiveComponentName={setActiveComponentName} />
                ))}
            </>;
        case 'control': 
            return <Control simulationState={simulationState} setActiveComponentName={setActiveComponentName} />;
        default: return null;
    }
};