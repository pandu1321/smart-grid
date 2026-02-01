
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, Grid, Stats } from '@react-three/drei';
import { Scene as ThreeScene } from 'three';
import { ComponentConfig, SimulationState } from '../types';
import { PowerPlantComponents } from './3d/PowerPlantComponents';
import { RenewableComponents } from './3d/RenewableComponents';
import { TransmissionComponents } from './3d/TransmissionComponents';
import { GridSubstations } from './3d/SubstationComponents';
import { GridComponents } from './3d/GridComponents';
import { BasePlatform } from './3d/BasePlatform';
import { DistributionComponents } from './3d/DistributionComponents';

interface ViewerProps {
    componentConfig: ComponentConfig;
    simulationState: SimulationState;
    sceneRef: React.MutableRefObject<ThreeScene | null>;
    setActiveComponentName: (name: string | null) => void;
}

export const Viewer: React.FC<ViewerProps> = ({ componentConfig, simulationState, sceneRef, setActiveComponentName }) => {
    return (
        <div className="flex-1 bg-gray-700">
            <Canvas
                shadows
                camera={{ position: [50, 50, 50], fov: 45 }}
                onCreated={({ scene }) => {
                    sceneRef.current = scene;
                }}
            >
                <Suspense fallback={null}>
                    <Stage environment="city" intensity={0.5} shadows={{ type: 'contact', opacity: 0.5, blur: 2 }}>
                        {componentConfig.basePlatform && <BasePlatform setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.thermal && <PowerPlantComponents type="thermal" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.hydro && <PowerPlantComponents type="hydro" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.nuclear && <PowerPlantComponents type="nuclear" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.gas && <PowerPlantComponents type="gas" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.solar && <RenewableComponents type="solar" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.wind && <RenewableComponents type="wind" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.transmission && <TransmissionComponents simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.substation && <GridSubstations simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.distribution && <DistributionComponents simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.consumers && <GridComponents type="consumers" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                        {componentConfig.control && <GridComponents type="control" simulationState={simulationState} setActiveComponentName={setActiveComponentName} />}
                    </Stage>
                </Suspense>
                
                <Grid
                    position={[0, -0.5, 0]}
                    infiniteGrid
                    cellSize={2}
                    cellThickness={1}
                    sectionSize={10}
                    sectionThickness={1.5}
                    sectionColor={"#4A5568"}
                    cellColor={"#2D3748"}
                    fadeDistance={250}
                />
                
                <OrbitControls makeDefault minDistance={5} maxDistance={500} />
                {/* <Stats /> */}
            </Canvas>
        </div>
    );
};