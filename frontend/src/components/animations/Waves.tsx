
import React, { useEffect, useRef } from 'react';
import { useThemeContext } from '../../contexts/ThemeContext';
import styles from './Waves.module.css';

interface WavesProps {
  paused?: boolean;
}

interface Wave {
  amplitude: number;
  frequency: number;
  speed: number;
  baseHeight: number;
  offset: number;
}

export const Waves: React.FC<WavesProps> = ({ paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const { currentTheme } = useThemeContext();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // PDC branded wave layers
    const waves: Wave[] = [
      {
        amplitude: 10,
        frequency: 0.008,
        speed: 0.01,
        baseHeight: 0.8,
        offset: 0
      },
      {
        amplitude: 15,
        frequency: 0.006,
        speed: 0.015,
        baseHeight: 0.85,
        offset: 0
      },
      {
        amplitude: 20,
        frequency: 0.004,
        speed: 0.02,
        baseHeight: 0.9,
        offset: 0
      },
    ];

    // PDC corporate colors
    const getWaveColors = () => {
      if (currentTheme === 'Dark') {
        return [
          'rgba(255, 121, 0, 0.22)',
          'rgba(152, 193, 61, 0.25)',
          'rgba(48, 85, 27, 0.45)',
        ];
      }

      // Approved PDC light theme colors
      return [
        'rgba(255, 121, 0, 0.35)',
        'rgba(210, 230, 155, 0.75)',
        'rgba(135, 160, 80, 0.50)',
      ];
    };

    let time = 0;

    const drawWave = (wave: Wave, color: string) => {
      ctx.beginPath();
      ctx.moveTo(0, canvas.height);

      for (let x = 0; x <= canvas.width; x++) {
        const y =
          wave.baseHeight * canvas.height +
          wave.amplitude *
            Math.sin(x * wave.frequency + wave.offset);

        ctx.lineTo(x, y);
      }

      ctx.lineTo(canvas.width, canvas.height);
      ctx.lineTo(0, canvas.height);
      ctx.closePath();

      ctx.fillStyle = color;
      ctx.fill();
    };

    const animate = () => {
      if (paused) {
        animationFrameRef.current =
          requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const colors = getWaveColors();

      waves.forEach((wave, index) => {
        wave.offset = time * wave.speed;
        drawWave(wave, colors[index]);
      });

      time += 1;

      animationFrameRef.current =
        requestAnimationFrame(animate);
    };

    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!prefersReducedMotion) {
      animate();
    } else {
      const colors = getWaveColors();

      waves.forEach((wave, index) => {
        drawWave(wave, colors[index]);
      });
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [paused, currentTheme]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.wavesCanvas}
      aria-hidden="true"
    />
  );
};
