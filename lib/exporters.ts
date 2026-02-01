
import { Scene } from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';

const saveString = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const link = document.createElement('a');
    link.style.display = 'none';
    document.body.appendChild(link);
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    document.body.removeChild(link);
};

const saveArrayBuffer = (buffer: ArrayBuffer, filename: string) => {
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.style.display = 'none';
    document.body.appendChild(link);
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    document.body.removeChild(link);
};

export const exportToGLB = (scene: Scene) => {
    const exporter = new GLTFExporter();
    exporter.parse(
        scene,
        (result) => {
            if (result instanceof ArrayBuffer) {
                saveArrayBuffer(result, 'scene.glb');
            }
        },
        (error) => {
            console.error('An error happened during GLB export:', error);
        },
        { binary: true }
    );
};

export const exportToOBJ = (scene: Scene) => {
    const exporter = new OBJExporter();
    const result = exporter.parse(scene);
    saveString(result, 'scene.obj');
};

export const exportToSTL = (scene: Scene) => {
    const exporter = new STLExporter();
    const result = exporter.parse(scene, { binary: true });
    saveArrayBuffer(result.buffer, 'scene.stl');
};
