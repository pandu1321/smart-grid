
import React from 'react';
import { Edges } from '@react-three/drei';

interface BasePlatformProps {
    setActiveComponentName: (name: string | null) => void;
}

export const BasePlatform: React.FC<BasePlatformProps> = ({ setActiveComponentName }) => {
    return (
        <group 
            onPointerOver={(e) => { e.stopPropagation(); setActiveComponentName('Base Platform'); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setActiveComponentName(null); document.body.style.cursor = 'auto'; }}
        >
            <mesh position={[0, -0.5, 0]} receiveShadow>
                <boxGeometry args={[180, 1, 80]} />
                <meshStandardMaterial color="#E0E0E0" />
                 <Edges scale={1} threshold={15} color="gray" />
            </mesh>
        </group>
    );
};