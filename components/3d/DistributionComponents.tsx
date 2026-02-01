
import React from 'react';
import { Box, RoundedBox } from '@react-three/drei';
import { SimulationState } from '../../types';

interface DistributionPartProps {
    position: [number, number, number];
    setActiveComponentName: (name: string | null) => void;
}

const Distribution: React.FC<DistributionPartProps> = ({position, setActiveComponentName}) => (
    <group position={position}
        onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Distribution Pole'); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
    >
        {/* Pole */}
        <mesh position={[0, 5, 0]}>
            <cylinderGeometry args={[0.3, 0.4, 10, 12]}/>
            <meshStandardMaterial color="#5D4037"/>
        </mesh>
        {/* Distribution Transformer */}
        <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Distribution Transformer'); }}
            onPointerOut={() => { setActiveComponentName('Distribution Pole'); }}
        >
            <RoundedBox args={[5, 4, 4]} radius={0.3} position={[0, 9, 0]}>
                <meshStandardMaterial color="#90A4AE" />
            </RoundedBox>
        </group>
        {/* RMU */}
        <group
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Ring Main Unit (RMU)'); }}
            onPointerOut={() => { setActiveComponentName('Distribution Pole'); }}
        >
            <Box args={[4, 3, 2]} position={[5, 1.5, 0]}>
                <meshStandardMaterial color="#455A64" />
            </Box>
        </group>
    </group>
);

const distributionGrid = [
    // Original points near consumers
    [23, 30], 
    [33, 30],
    [23, 40], 
    [33, 40],
    // Additional strategic points
    [28, 25], // Centrally located in the consumer area
    [15, 28], // Nearer to the main substation
    [40, 38], // On the eastern outskirts of the consumer block
    [18, 45], // On the northern outskirts
    // Five new points for enhanced coverage
    [15, 35], // West of consumer block, towards substation
    [20, 25], // South-west of consumer block
    [30, 20], // South, closer to substation
    [45, 30], // Further east
    [30, 45], // North of consumer block
];

interface DistributionProps {
    simulationState: SimulationState;
    setActiveComponentName: (name: string | null) => void;
}

export const DistributionComponents: React.FC<DistributionProps> = ({ simulationState, setActiveComponentName }) => {
    return (
        <>
            {distributionGrid.map(([x, z], i) => (
                <Distribution key={i} position={[x, 0, z]} setActiveComponentName={setActiveComponentName} />
            ))}
        </>
    );
};