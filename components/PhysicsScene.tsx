import { useEffect, useRef, useCallback } from 'react';
import Matter from 'matter-js';

interface PhysicsSceneProps {
  message: string;
  isRecording?: boolean;
  onCollision?: (char: string) => void;
}

export default function PhysicsScene({ message, isRecording, onCollision }: PhysicsSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const charsRef = useRef<Matter.Body[]>([]);
  const onCollisionRef = useRef(onCollision);

  // Keep the ref in sync with the latest callback without triggering re-renders
  useEffect(() => {
    onCollisionRef.current = onCollision;
  }, [onCollision]);

  const setupPhysics = useCallback(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const { width, height } = containerRef.current.getBoundingClientRect();

    // Matter.js setup
    const engine = Matter.Engine.create();
    engineRef.current = engine;

    const render = Matter.Render.create({
      canvas: canvasRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
      },
    });
    renderRef.current = render;

    const runner = Matter.Runner.create();
    runnerRef.current = runner;

    // Boundaries
    const ground = Matter.Bodies.rectangle(width / 2, height + 50, width, 100, { 
      isStatic: true, 
      label: 'ground' 
    });
    const leftWall = Matter.Bodies.rectangle(-50, height / 2, 100, height, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(width + 50, height / 2, 100, height, { isStatic: true });

    // Obstacles - Branded Pegs and Shelves
    const googleColors = ['#4285F4', '#DB4437', '#F4B400', '#0F9D58'];
    const obstacles: Matter.Body[] = [];
    
    // Decorative Shelves (Slanted platforms)
    const shelfCount = 4;
    for (let i = 0; i < shelfCount; i++) {
      const isLeft = i % 2 === 0;
      const x = isLeft ? width * 0.25 : width * 0.75;
      const y = (height * 0.2) + (i * (height * 0.15));
      const w = width * 0.35;
      
      const obstacle = Matter.Bodies.rectangle(x, y, w, 12, {
        isStatic: true,
        angle: isLeft ? 0.2 : -0.2,
        render: { fillStyle: '#1f1f1f10' }, // Very subtle dark for shelf
        label: 'obstacle'
      });
      obstacles.push(obstacle);
    }

    // Interactive Pegs (Bouncy circles)
    for (let i = 0; i < 6; i++) {
      const x = (width * 0.2) + (Math.random() * width * 0.6);
      const y = (height * 0.3) + (Math.random() * height * 0.4);
      const bumper = Matter.Bodies.circle(x, y, 18, {
        isStatic: true,
        restitution: 1.5, // High bounce
        render: { fillStyle: googleColors[i % 4] },
        label: 'bumper'
      });
      obstacles.push(bumper);
    }

    Matter.Composite.add(engine.world, [ground, leftWall, rightWall, ...obstacles]);

    // Mouse control
    const mouse = Matter.Mouse.create(render.canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false
        }
      }
    });

    Matter.Composite.add(engine.world, mouseConstraint);

    // Keep the mouse in sync with rendering
    render.mouse = mouse;

    // Collision sounds
    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;
        
        // Find if one of these is a character
        const charBody = [bodyA, bodyB].find(b => (b as any).label === 'character');
        if (charBody && onCollisionRef.current) {
          onCollisionRef.current((charBody as any).char);
        }
      });
    });

    Matter.Render.run(render);
    Matter.Runner.run(runner, engine);

    return () => {
      Matter.Render.stop(render);
      Matter.Engine.clear(engine);
      Matter.Runner.stop(runner);
    };
  }, []);

  useEffect(() => {
    const cleanup = setupPhysics();
    return cleanup;
  }, [setupPhysics]);

  // Drop characters when message changes
  useEffect(() => {
    if (!engineRef.current || !containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();

    // Clear old characters
    charsRef.current.forEach(char => Matter.Composite.remove(engineRef.current!.world, char));
    charsRef.current = [];

    const chars = message.split('');
    const charWidth = 24;
    const totalWidth = chars.length * charWidth;
    const startX = (width - totalWidth) / 2;

    chars.forEach((char, i) => {
      if (char === ' ') return;

      // Random drop position but controlled horizontal
      const x = startX + (i * charWidth) + (Math.random() - 0.5) * 20;
      const y = -100 - (i * 60);

      const googleColors = ['#4285F4', '#DB4437', '#F4B400', '#0F9D58'];
      const body = Matter.Bodies.rectangle(x, y, charWidth - 4, 30, {
        label: 'character',
        restitution: 0.6,
        friction: 0.1,
        chamfer: { radius: 4 },
        render: {
          fillStyle: googleColors[i % 4],
        }
      });

      (body as any).char = char;
      (body as any).targetX = startX + (i * charWidth);
      (body as any).targetY = height - 40;
      charsRef.current.push(body);
      Matter.Composite.add(engineRef.current!.world, body);
    });

    // Add a constraint or force to pull them to targets after a few seconds
    const interval = setInterval(() => {
      charsRef.current.forEach(body => {
        const targetX = (body as any).targetX;
        const targetY = (body as any).targetY;
        
        // Gentle pull towards target
        const dx = targetX - body.position.x;
        const dy = targetY - body.position.y;
        
        if (body.position.y > height * 0.7) {
           Matter.Body.applyForce(body, body.position, {
             x: dx * 0.0002,
             y: dy * 0.0001
           });
        }
      });
    }, 16);

    return () => clearInterval(interval);
  }, [message]);

  // Custom Rendering Loop for the characters' text
  useEffect(() => {
     let animId: number;
     const ctx = canvasRef.current?.getContext('2d');
     
     const renderLoop = () => {
       if (ctx && canvasRef.current && renderRef.current) {
         // Render.run handles the physics bodies, but we want to draw text over them
         // Actually, let's just use the render loop from Matter and add a callback
         // But it's easier to just draw in a separate rAF
         
         const { width, height } = canvasRef.current;
         // Note: We don't clear the background here because Matter.Render handles it
         
         ctx.font = '700 24px monospace';
         ctx.textAlign = 'center';
         ctx.textBaseline = 'middle';
         
         charsRef.current.forEach(body => {
           const { x, y } = body.position;
           const angle = body.angle;
           const char = (body as any).char;
           
         ctx.save();
         ctx.translate(x, y);
         ctx.rotate(angle);
         
         // Subtle shadow for depth
         ctx.shadowColor = 'rgba(0,0,0,0.2)';
         ctx.shadowBlur = 4;
         ctx.shadowOffsetY = 2;
         
         ctx.fillStyle = '#FFFFFF';
         ctx.fillText(char, 0, 0);
         ctx.restore();
         });
       }
       animId = requestAnimationFrame(renderLoop);
     };

     animId = requestAnimationFrame(renderLoop);
     return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div ref={containerRef} className="w-full h-[60vh] bg-[#f5f5f5] rounded-xl overflow-hidden relative border border-[#141414]/10 shadow-inner">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
