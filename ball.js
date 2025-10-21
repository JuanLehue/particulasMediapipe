// ball.js

// Variables de física (usamos const y exportamos)
export const spring = 0.05;
export const gravity = 0.01;
export const friction = -0.9;
export const numBalls = 150; 

// La clase Ball, que maneja la simulación de una sola partícula.
export class Ball {
    constructor(xin, yin, din, idin, oin, p) {
        this.x = xin;
        this.y = yin;
        this.vx = 0;
        this.vy = 0;
        this.diameter = din;
        this.id = idin;
        this.others = oin;
        this.dragging = false;
        this.mass = din * 0.1; 
    }
    
    // Método para colisionar con los Puntos Clave (Landmarks) del cuerpo
    collideWithPose(p, landmarks) {
        for (const landmark of landmarks) {
            
            // 1. Obtener coordenadas del landmark en píxeles (y reflejadas)
            let landmarkX = p.width - (landmark.x * p.width); 
            let landmarkY = landmark.y * p.height; 
            
            // 2. Calcular la distancia y la distancia mínima de colisión
            let dx = landmarkX - this.x;
            let dy = landmarkY - this.y;
            let distance = p.sqrt(dx * dx + dy * dy);
            
            let landmarkRadius = 40; // Radio de la zona de colisión del cuerpo
            let minDist = landmarkRadius / 2 + this.diameter / 2;

            if (distance < minDist) {
                // Hay colisión: aplica un rebote (fuerza de repulsión)
                let angle = p.atan2(dy, dx);
                let targetX = this.x + p.cos(angle) * minDist;
                let targetY = this.y + p.sin(angle) * minDist;
                
                let pushX = (targetX - landmarkX) * 0.1; 
                let pushY = (targetY - landmarkY) * 0.1;

                this.vx -= pushX;
                this.vy -= pushY;
                
                // Mover la partícula fuera del landmark para evitar que se pegue
                this.x -= (minDist - distance) * p.cos(angle);
                this.y -= (minDist - distance) * p.sin(angle);
            }
        }
    }

    // Colisión entre partículas
    collide(p) {
        for (let i = this.id + 1; i < numBalls; i++) {
            let dx = this.others[i].x - this.x;
            let dy = this.others[i].y - this.y;
            let distance = p.sqrt(dx * dx + dy * dy);
            let minDist = this.others[i].diameter / 2 + this.diameter / 2;
            
            if (distance < minDist) {
                let angle = p.atan2(dy, dx);
                let targetX = this.x + p.cos(angle) * minDist;
                let targetY = this.y + p.sin(angle) * minDist;
                let ax = (targetX - this.others[i].x) * spring;
                let ay = (targetY - this.others[i].y) * spring;
                this.vx -= ax;
                this.vy -= ay;
                this.others[i].vx += ax;
                this.others[i].vy += ay;
            }
        }
    }

    // Movimiento (gravedad y colisión con bordes)
    move(p) {
        // Ignoramos la lógica de arrastre con mouse por ahora
        
        this.vy += gravity; // Aplicar gravedad
        this.x += this.vx;
        this.y += this.vy;

        // Colisión con los bordes de la pantalla
        if (this.x + this.diameter / 2 > p.width) {
            this.x = p.width - this.diameter / 2;
            this.vx *= friction;
        } else if (this.x - this.diameter / 2 < 0) {
            this.x = this.diameter / 2;
            this.vx *= friction;
        }
        if (this.y + this.diameter / 2 > p.height) {
            this.y = p.height - this.diameter / 2;
            this.vy *= friction;
        } else if (this.y - this.diameter / 2 < 0) {
            this.y = this.diameter / 2;
            this.vy *= friction;
        }
    }

    // Dibujo
    display(p) {
        let speed = p.sqrt(this.vx * this.vx + this.vy * this.vy);
        let c = p.map(speed, 0, 10, 50, 255); 
        p.fill(c, 255 - c, 255, 180); 
        p.noStroke();
        p.ellipse(this.x, this.y, this.diameter, this.diameter);
    }
}