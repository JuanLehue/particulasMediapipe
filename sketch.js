// sketch.js (VERSIÓN FINAL CORREGIDA)
// sketch.js (Versión Integrada con Partículas)

// ******************************************************
// ** 1. IMPORTACIONES (NUEVAS: Ball y numBalls) **
// ******************************************************

// Importación de MediaPipe (dinámica, se queda dentro de 'init')

// Importa las variables y la clase Ball desde el archivo ball.js
import { Ball, numBalls } from './ball.js'; 

// Variables globales para la instancia de p5
let capture;
let poseLandmarker;
let lastWebcamTime = -1;
let results = null;

// NUEVA: Array para las partículas
let balls = []; 

// Rutas de las conexiones del esqueleto (se mantiene igual)
const POSE_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], 
    [5, 6], [6, 8], [9, 10], [11, 12], [11, 13], [13, 15], 
    [15, 17], [15, 19], [15, 21], [17, 19], [12, 14], [14, 16], 
    [16, 18], [16, 20], [16, 22], [18, 20], [11, 23], [12, 24], 
    [23, 24], [23, 25], [24, 26], [25, 27], [26, 28], [27, 29], 
    [28, 30], [29, 31], [30, 32], [31, 32]
];

// 2. Define una función de "sketch" para la instancia de p5.js
const p5Sketch = (p) => {
    
    // Función de inicialización asíncrona para importar MediaPipe
    const init = async () => {
        // ... (código de importación y carga de MediaPipe)
        const { PoseLandmarker, FilesetResolver } = await import(
             "https://unpkg.com/@mediapipe/tasks-vision@0.10.9"
        );
        
        const vision = await FilesetResolver.forVisionTasks(
            "https://unpkg.com/@mediapipe/tasks-vision@0.10.9/wasm"
        );
        
        poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
                delegate: "GPU"
            },
            runningMode: "VIDEO", 
            numPoses: 1
        });
        
        console.log("Pose Landmarker cargado y listo.");
    };
    
    // --- FUNCIÓN DE SETUP (MODIFICADA) ---
    p.setup = () => {
        p.createCanvas(640, 480);
        
        capture = p.createCapture(p.VIDEO);
        capture.size(p.width, p.height);
        capture.hide(); 
        
        // ******************************************************
        // ** NUEVO: Inicializar el array de Partículas **
        // ******************************************************
        for (let i = 0; i < numBalls; i++) {
            balls[i] = new Ball(
                p.random(p.width),
                p.random(p.height),
                p.random(5, 15), // Diámetro para efecto partícula
                i,
                balls,
                p // Pasamos la instancia de p5
            );
        }
        
        // Llamamos a la inicialización asíncrona de MediaPipe
        init();
    };

    // --- FUNCIÓN DE DIBUJO (MODIFICADA) ---
    p.draw = () => {
        // 1. Mostrar la cámara y limpiar fondo
        p.push();
        p.translate(p.width, 0);
        p.scale(-1, 1);
        p.image(capture, 0, 0, p.width, p.height);
        p.pop();

        // 2. Detección de MediaPipe
        let currentLandmarks = null;
        if (poseLandmarker && capture.loadedmetadata) {
            const now = p.millis();
            if (now > lastWebcamTime) {
                results = poseLandmarker.detectForVideo(capture.elt, now);
                lastWebcamTime = now;
            }
            if (results && results.landmarks.length > 0) {
                 currentLandmarks = results.landmarks[0];
            }
        }
        
        // ******************************************************
        // ** NUEVO: Simulación de Partículas y Colisión **
        // ******************************************************
        balls.forEach(ball => {
            if (currentLandmarks) {
                // Colisión con el cuerpo detectado (si hay landmarks)
                ball.collideWithPose(p, currentLandmarks); 
            }
            
            ball.collide(p); // Colisión entre partículas
            ball.move(p);
            ball.display(p);
        });

        // 3. Dibujar el esqueleto (Opcional, para debug)
        if (currentLandmarks) {
            // drawSkeleton(p, currentLandmarks); // Descomentar si quieres ver el esqueleto
        }
    };
    
    // --- Funciones Auxiliares ---

    // Dibuja el esqueleto usando la instancia 'p'
    // (Se mantiene, pero se recomienda no llamarla en p.draw si quieres solo las partículas)
    const drawSkeleton = (p, landmarks) => {
        // ... (código de dibujo del esqueleto)
        p.push();
        p.translate(p.width, 0);
        p.scale(-1, 1);
        p.stroke(255, 0, 0); p.strokeWeight(3);
        for (const connection of POSE_CONNECTIONS) {
            const start = landmarks[connection[0]];
            const end = landmarks[connection[1]];
            p.line(start.x * p.width, start.y * p.height, end.x * p.width, end.y * p.height);
        }
        p.noStroke(); p.fill(0, 255, 0); 
        for (const landmark of landmarks) {
            p.circle(landmark.x * p.width, landmark.y * p.height, 8);
        }
        p.pop();
    };
};

// 4. Inicializar el sketch de p5.js.
new p5(p5Sketch);