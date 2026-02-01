
import React from 'react';

interface TooltipProps {
    name: string | null;
    position: { x: number; y: number };
}

export const Tooltip: React.FC<TooltipProps> = ({ name, position }) => {
    if (!name) {
        return null;
    }

    return (
        <div
            className="absolute z-50 px-3 py-1.5 text-sm font-semibold text-white bg-gray-900/80 rounded-md shadow-lg pointer-events-none backdrop-blur-sm border border-gray-700"
            style={{
                left: `${position.x + 15}px`,
                top: `${position.y + 15}px`,
                transform: 'translate(-50%, -100%)',
                whiteSpace: 'nowrap',
            }}
        >
            {name}
        </div>
    );
};
