
import { SimulationState } from '../types';

export interface ComponentData {
    telemetry: { label: string; value: string; unit: string }[];
    assetInfo: { label: string; value: string }[];
    history: { date: string; event: string }[];
}

const formatDate = (date: Date) => date.toISOString().split('T')[0];
const today = new Date();
const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 15);
const lastYear = new Date(today.getFullYear() - 1, 6, 20);

const fluctuate = (base: number, amount: number) => (base + (Math.random() - 0.5) * amount).toFixed(2);

const DATA_TEMPLATES: Record<string, (state: SimulationState) => ComponentData> = {
    'Power Transformer': (state) => {
        const isFaultNearby = state.startsWith('FAULT_') || state.startsWith('ISOLATION_');
        const isDown = state === 'BLACKOUT' || state === 'GRID_LOCKOUT';
        return {
            telemetry: [
                { label: 'Primary Voltage', value: isDown ? '0.00' : fluctuate(isFaultNearby ? 395.5 : 400.1, 1.5), unit: 'kV' },
                { label: 'Secondary Voltage', value: isDown ? '0.00' : fluctuate(isFaultNearby ? 218.2 : 220.3, 1), unit: 'kV' },
                { label: 'Load', value: isDown ? '0' : fluctuate(isFaultNearby ? 45 : 85, 5), unit: '%' },
                { label: 'Current (Pri)', value: isDown ? '0.0' : fluctuate(isFaultNearby ? 1500 : 950, 100), unit: 'A' },
                { label: 'Power Factor', value: isDown ? '1.00' : fluctuate(0.98, 0.02), unit: '' },
                { label: 'Oil Temperature', value: isDown ? '25.0' : fluctuate(isFaultNearby ? 88.5 : 75.2, 2), unit: '°C' },
            ],
            assetInfo: [
                { label: 'Model', value: 'Siemens S-XL-400' },
                { label: 'Serial No.', value: 'SN-789-CDE' },
                { label: 'Rating', value: '500 MVA' },
                { label: 'Installed', value: formatDate(new Date('2018-03-10')) },
            ],
            history: [
                { date: formatDate(lastMonth), event: 'Oil quality test passed.' },
                { date: formatDate(lastYear), event: 'Routine maintenance performed.' },
            ],
        };
    },
    'Circuit Breaker': (state) => {
        const isOpen = !['NORMAL', 'SELF_HEALING'].includes(state);
        return {
             telemetry: [
                { label: 'Status', value: isOpen ? 'OPEN' : 'CLOSED', unit: '' },
                { label: 'Trip Count', value: '14', unit: '' },
                { label: 'SF6 Pressure', value: fluctuate(5.2, 0.1), unit: 'bar' },
            ],
            assetInfo: [
                { label: 'Type', value: 'SF6 High Voltage' },
                { label: 'Voltage Rating', value: '420 kV' },
                { label: 'Interrupting Capacity', value: '50 kA' },
            ],
            history: [
                { date: formatDate(lastYear), event: 'Last trip due to lightning strike.' },
            ],
        };
    },
    'Transmission Tower': () => ({
         telemetry: [
            { label: 'Calculated Sag', value: fluctuate(8.5, 0.5), unit: 'm' },
            { label: 'Wind Load', value: fluctuate(25, 10), unit: 'km/h' },
            { label: 'Insulator Temp', value: fluctuate(45, 5), unit: '°C' },
        ],
        assetInfo: [
            { label: 'Design', value: 'Lattice Steel' },
            { label: 'Height', value: '35 m' },
            { label: 'Voltage Level', value: '765 kV' },
        ],
        history: [
            { date: formatDate(lastYear), event: 'Annual structural inspection completed.' },
        ],
    }),
    'Generator': (state) => {
        const isFaultNearby = state.startsWith('FAULT_THERMAL') || state.startsWith('ISOLATION_THERMAL');
        const isDown = state === 'BLACKOUT' || state === 'GRID_LOCKOUT' || isFaultNearby;
        return {
            telemetry: [
                 { label: 'Output', value: isDown ? '0' : fluctuate(350, 20), unit: 'MW' },
                 { label: 'Frequency', value: isDown ? '0.00' : fluctuate(50.0, 0.05), unit: 'Hz' },
                 { label: 'Rotor Speed', value: isDown ? '0' : '3000', unit: 'RPM' },
                 { label: 'Stator Temp', value: isDown ? '30' : fluctuate(95, 3), unit: '°C' },
            ],
            assetInfo: [
                { label: 'Type', value: 'Steam Turbine Generator' },
                { label: 'Capacity', value: '500 MW' },
            ],
            history: [
                { date: formatDate(lastMonth), event: 'Vibration analysis normal.' },
            ],
        };
    },
    'Solar Panel': (state) => {
         const isDown = state === 'BLACKOUT' || state === 'GRID_LOCKOUT' || state.includes('SOLAR');
         return {
            telemetry: [
                { label: 'Irradiance', value: fluctuate(850, 50), unit: 'W/m²' },
                { label: 'Panel Temp', value: fluctuate(55, 5), unit: '°C' },
                { label: 'DC Output', value: isDown ? '0.0' : fluctuate(320, 10), unit: 'W' },
            ],
            assetInfo: [
                { label: 'Type', value: 'Monocrystalline Silicon' },
                { label: 'Efficiency', value: '22.5%' },
            ],
            history: [
                { date: formatDate(lastYear), event: 'Panel cleaning performed.' },
            ],
         }
    },
     'Default': () => ({
        telemetry: [],
        assetInfo: [
            { label: 'Status', value: 'Operational' },
            { label: 'ID', value: 'N/A' }
        ],
        history: [
            { date: formatDate(today), event: 'No events logged.' }
        ]
    })
};

export const getComponentData = (componentName: string, state: SimulationState): ComponentData => {
    const key = Object.keys(DATA_TEMPLATES).find(k => componentName.includes(k)) || 'Default';
    return DATA_TEMPLATES[key](state);
};
