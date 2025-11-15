"use client";

import { useEffect, useRef, useState } from 'react';

type Scene = 'dawn' | 'spring' | 'shepherd' | 'meeting' | 'hearts';

export default function HomePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [scene, setScene] = useState<Scene>('dawn');
  const [caption, setCaption] = useState('????????? ??????...');

  useEffect(() => {
    let raf = 0;
    let start = performance.now();

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    const DPR = Math.min(2, window.devicePixelRatio || 1);
    function resize() {
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.floor(clientWidth * DPR);
      canvas.height = Math.floor(clientHeight * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    const sheepPositions = Array.from({ length: 6 }).map((_, i) => ({
      x: 80 + i * 40 + Math.random() * 20,
      y: 220 + (i % 2) * 8,
      phase: Math.random() * Math.PI * 2
    }));

    function drawMountain(yBase: number, color: string) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-50, yBase);
      for (let x = -50; x <= canvas.clientWidth + 50; x += 20) {
        const h = 60 + 40 * Math.sin(x * 0.01);
        ctx.lineTo(x, yBase - h);
      }
      ctx.lineTo(canvas.clientWidth + 50, yBase);
      ctx.closePath();
      ctx.fill();
    }

    function drawSpring(t: number) {
      // Water pool
      ctx.fillStyle = '#5ec2f0';
      ctx.beginPath();
      ctx.ellipse(280, 260, 90, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flow ripples
      for (let i = 0; i < 4; i++) {
        const w = 70 + i * 18 + 5 * Math.sin(t * 0.003 + i);
        ctx.strokeStyle = `rgba(255,255,255,${0.5 - i * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(280, 260, w, 12 + i * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stream
      ctx.fillStyle = '#7fd0f5';
      ctx.beginPath();
      ctx.moveTo(240, 255);
      ctx.quadraticCurveTo(220, 280, 200, 300);
      ctx.quadraticCurveTo(170, 320, 120, 330);
      ctx.quadraticCurveTo(80, 340, 20, 360);
      ctx.lineTo(20, 380);
      ctx.lineTo(300, 380);
      ctx.lineTo(300, 300);
      ctx.closePath();
      ctx.fill();
    }

    function drawGirl(t: number, progress: number) {
      const x = 520 - progress * 280;
      const y = 230 - 4 * Math.sin(t * 0.01);

      // dress
      ctx.fillStyle = '#d45a7b';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 16, y + 40);
      ctx.lineTo(x + 16, y + 40);
      ctx.closePath();
      ctx.fill();

      // head
      ctx.fillStyle = '#ffddb8';
      ctx.beginPath();
      ctx.arc(x, y - 10, 8, 0, Math.PI * 2);
      ctx.fill();

      // hair scarf
      ctx.strokeStyle = '#7c3f58';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 10, 9, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();

      // jug
      ctx.fillStyle = '#c28a52';
      ctx.beginPath();
      ctx.ellipse(x - 12, y + 10, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawShepherd(t: number, progress: number) {
      const x = 40 + progress * 160;
      const y = 235 + 2 * Math.sin(t * 0.01);

      // body
      ctx.fillStyle = '#4b6b3c';
      ctx.fillRect(x - 6, y, 12, 28);

      // head
      ctx.fillStyle = '#ffddb8';
      ctx.beginPath();
      ctx.arc(x, y - 8, 7, 0, Math.PI * 2);
      ctx.fill();

      // staff
      ctx.strokeStyle = '#7b5a39';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 2);
      ctx.lineTo(x + 8, y - 20);
      ctx.stroke();

      // sheep
      sheepPositions.forEach((s, i) => {
        const sx = s.x + 6 * Math.sin(t * 0.003 + s.phase + i);
        const sy = s.y + 2 * Math.sin(t * 0.005 + s.phase);
        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(sx + 8, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawHearts(t: number, centerX: number, centerY: number) {
      const N = 18;
      for (let i = 0; i < N; i++) {
        const k = (t * 0.001 + i / N) % 1;
        const a = k * Math.PI * 2;
        const r = 10 + 40 * k;
        const x = centerX + r * Math.cos(a);
        const y = centerY - r * Math.sin(a) - 30 * k;
        const alpha = 1 - k;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.scale(0.6 + 0.8 * k, 0.6 + 0.8 * k);
        ctx.fillStyle = `rgba(220, 70, 110, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(-8, -18, -22, -2, 0, 14);
        ctx.bezierCurveTo(22, -2, 8, -18, 0, -6);
        ctx.fill();
        ctx.restore();
      }
    }

    function setSceneByTime(t: number) {
      const elapsed = (t - start) / 1000; // seconds
      if (elapsed < 4) {
        setScene('dawn');
        setCaption('???????? ??? ????????? ???????...');
      } else if (elapsed < 9) {
        setScene('spring');
        setCaption('???? ?????? ???? ???? ?? ?? ???? ???.');
      } else if (elapsed < 14) {
        setScene('shepherd');
        setCaption('??? ????? ?? ???? ???????? ????? ?? ?? ???.');
      } else if (elapsed < 20) {
        setScene('meeting');
        setCaption('??????? ??? ????? ????? ?????.');
      } else {
        setScene('hearts');
        setCaption('????? ???? ????? ??? ????? ??.');
      }
    }

    function frame(t: number) {
      if (!isPlaying) {
        raf = requestAnimationFrame(frame);
        return;
      }
      setSceneByTime(t);

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      // sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.clientHeight);
      grad.addColorStop(0, scene === 'dawn' ? '#ffe0b3' : '#a7def5');
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      // distant mountains
      drawMountain(180, '#d1e6f3');
      drawMountain(210, '#b7d7eb');

      // ground
      ctx.fillStyle = '#cfe3c7';
      ctx.fillRect(0, 260, canvas.clientWidth, 140);

      // spring
      drawSpring(t);

      // characters per scene
      if (scene === 'spring') {
        const p = Math.min(1, (t - start - 4000) / 5000);
        drawGirl(t, Math.max(0, p));
      }
      if (scene === 'shepherd') {
        const p = Math.min(1, (t - start - 9000) / 5000);
        drawShepherd(t, Math.max(0, p));
      }
      if (scene === 'meeting' || scene === 'hearts') {
        drawGirl(t, 1);
        drawShepherd(t, 1);
      }
      if (scene === 'hearts') {
        drawHearts(t, 260, 200);
      }

      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [isPlaying]);

  return (
    <main className="container">
      <div className="content">
        <h1>??? ?? ??????</h1>
        <p className="subtitle">?????? ????? ????? ???? ? ??? ?????? ?? ???? ????</p>
        <div className="stage">
          <canvas ref={canvasRef} className="canvas" />
          <div className="caption">{caption}</div>
          <div className="controls">
            <button onClick={() => setIsPlaying((p) => !p)}>
              {isPlaying ? '????' : '???'}
            </button>
            <a className="btn" href="#about">?????? ??????</a>
          </div>
        </div>
        <section id="about" className="about">
          <h2>?????</h2>
          <p>
            ??? ??????? ??????? ?? ????? ?? ????? ?????????? ?????? ????? ??? ????
            ????? ?? ???? ????? ?? ?? ???? ?????? ? ???? ????? ?? ?? ???????.
          </p>
        </section>
      </div>
    </main>
  );
}
