
export type SimulationState = string;

export interface ComponentConfig {
    basePlatform: boolean;
    thermal: boolean;
    hydro: boolean;
    nuclear: boolean;
    gas: boolean;
    solar: boolean;
    wind: boolean;
    transmission: boolean;
    substation: boolean;
    distribution: boolean;
    consumers: boolean;
    control: boolean;
}

export type ComponentKey = keyof ComponentConfig;