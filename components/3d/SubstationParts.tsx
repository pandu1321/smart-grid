
import React from 'react';
import { Box, Cylinder, Torus, RoundedBox } from '@react-three/drei';
import { SimulationState } from '../../types';

interface SubstationPartProps {
    position: [number, number, number];
    setActiveComponentName: (name: string | null) => void;
    size?: [number, number, number];
    state?: SimulationState;
    length?: number;
    height?: number;
}

export const SubstationTransformer: React.FC<SubstationPartProps> = ({ position, size = [10,6,6], setActiveComponentName }) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Power Transformer'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        <RoundedBox args={size} radius={0.5} position={[0, size[1]/2, 0]} castShadow>
            <meshStandardMaterial color="#9E9E9E" />
        </RoundedBox>
        <Box args={[0.5, size[1]+1, size[2]-2]} position={[-size[0]/2 - 0.25, (size[1]+1)/2, 0]}><meshStandardMaterial color="#757575" /></Box>
        <Box args={[0.5, size[1]+1, size[2]-2]} position={[size[0]/2 + 0.25, (size[1]+1)/2, 0]}><meshStandardMaterial color="#757575" /></Box>
        <group position={[-size[0]/4, size[1], 0]}>
            <Cylinder args={[0.5, 0.5, 3, 16]} position={[0, 1.5, 0]}><meshStandardMaterial color="#FAFAFA" /></Cylinder>
        </group>
        <group position={[0, size[1], 0]}>
            <Cylinder args={[0.5, 0.5, 3, 16]} position={[0, 1.5, 0]}><meshStandardMaterial color="#FAFAFA" /></Cylinder>
        </group>
        <group position={[size[0]/4, size[1], 0]}>
            <Cylinder args={[0.5, 0.5, 3, 16]} position={[0, 1.5, 0]}><meshStandardMaterial color="#FAFAFA" /></Cylinder>
        </group>
    </group>
);

export const SubstationCircuitBreaker: React.FC<SubstationPartProps> = ({ position, state = 'NORMAL', height = 6, setActiveComponentName }) => {
    const isEnergized = state === 'NORMAL' || state === 'SELF_HEALING';
    const color = isEnergized ? '#2E7D32' : '#C62828';
    return (
        <group position={position}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Circuit Breaker'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            {[ -3, 0, 3].map(x => (
                <Cylinder key={x} args={[0.8, 0.8, height, 16]} position={[x, height/2, 0]} castShadow>
                    <meshStandardMaterial color={color} />
                </Cylinder>
            ))}
        </group>
    );
};

export const SubstationIsolator: React.FC<SubstationPartProps> = ({ position, state = 'NORMAL', setActiveComponentName }) => {
    const openAngle = state === 'ISOLATION' || state === 'BLACKOUT' || state === 'GRID_LOCKOUT' || state === 'FAULT' ? Math.PI / 2 : 0;
    return (
        <group position={position}
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Isolator Switch'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            <Cylinder args={[0.3, 0.3, 2, 16]} position={[0, 1, 0]} />
             <group position={[0,2,0]} rotation={[0,0,openAngle]}>
                <Box args={[2.5, 0.3, 0.3]} position={[1.25, 0, 0]} />
            </group>
             <group position={[5,2,0]} rotation={[0,0,-openAngle]}>
                <Box args={[2.5, 0.3, 0.3]} position={[-1.25, 0, 0]} />
            </group>
             <Cylinder args={[0.3, 0.3, 2, 16]} position={[5, 1, 0]} />
        </group>
    );
};

export const SubstationCT: React.FC<SubstationPartProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Current Transformer (CT)'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        <Torus args={[1.6, 0.4, 8, 32]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#F57C00" />
        </Torus>
    </group>
);

export const SubstationPT: React.FC<SubstationPartProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Potential Transformer (PT)'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        <Box args={[2, 4, 2]} position={[0, 2, 0]}>
            <meshStandardMaterial color="#6A1B9A" />
        </Box>
    </group>
);

export const SubstationLightningArrester: React.FC<SubstationPartProps> = ({position, height = 6, setActiveComponentName}) => (
    <group
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Lightning Arrester'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        <Cylinder args={[0.4, 0.4, height, 16]} position={[position[0], position[1] + height/2, position[2]]}>
            <meshStandardMaterial color="#D84315" />
        </Cylinder>
    </group>
);

export const SubstationBusBar: React.FC<SubstationPartProps> = ({position, length = 20, state = 'NORMAL', setActiveComponentName}) => {
    // Per the simulation requirements, the bus bar is orange when in a NORMAL state.
    // For all other states (FAULT, ISOLATION, etc.), it is red to indicate a non-normal condition.
    const busColor = state === 'NORMAL' ? '#FF8F00' : '#C62828';

    return (
        <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Bus Bar'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            <Box args={[length, 1, 1]} position={position}>
                <meshStandardMaterial color={busColor} />
            </Box>
        </group>
    );
};