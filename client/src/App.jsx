import React, { useEffect, useRef } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Projects from "./components/Projects";
import Certifications from "./components/Certifications";
import PrismCustomizer from "./components/PrismCustomizer";
import StackerGame from "./components/StackerGame";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  const bgCanvasRef = useRef(null);

  // Background canvas engine supporting 4 completely different theme loops
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let mouse = { x: -1000, y: -1000 };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // 1. Lavender Theme Data (bubbles)
    let bubbles = [];
    for (let i = 0; i < 18; i++) {
      bubbles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -0.4 - Math.random() * 0.6,
        size: Math.random() * 80 + 40
      });
    }

    // 2. Bunny Theme Data (cute elements)
    const bunnyEmojis = ["🐇", "🌸", "💖", "✨", "🐰", "🍬"];
    let bunnyElements = [];
    for (let i = 0; i < 20; i++) {
      bunnyElements.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -0.3 - Math.random() * 0.5,
        size: Math.random() * 24 + 16,
        emoji: bunnyEmojis[Math.floor(Math.random() * bunnyEmojis.length)],
        wiggleSpeed: 0.02 + Math.random() * 0.03,
        wiggleRange: 0.5 + Math.random() * 1.5,
        angle: Math.random() * Math.PI
      });
    }

    // 3. Hacker Theme Data (matrix code falling rain)
    const codeChars = "0101011001100101100001101111110101111000101";
    let codeRain = [];
    const columns = Math.floor(window.innerWidth / 20) + 5;
    for (let i = 0; i < columns; i++) {
      codeRain.push({
        x: i * 20,
        y: Math.random() * -1000,
        vy: 3 + Math.random() * 4,
        fontSize: Math.random() * 6 + 10,
        chars: Array.from({ length: 15 }, () => codeChars[Math.floor(Math.random() * codeChars.length)])
      });
    }

    // 4. Retro Theme Data (stars and grid scroll)
    let stars = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2.2 + 0.8,
        alpha: Math.random(),
        speed: 0.2 + Math.random() * 0.5
      });
    }
    let gridOffset = 0;

    const render = () => {
      // Query active theme attribute dynamically at 60fps
      const theme = document.documentElement.getAttribute("data-theme") || "lavender";

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (theme === "lavender") {
        // --- LAVENDER THEME BACKDROP (Glass bubbles) ---
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#f3f6fa");
        bgGrad.addColorStop(0.5, "#e3e9f8");
        bgGrad.addColorStop(1, "#fbeffc");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        bubbles.forEach((b) => {
          b.x += b.vx;
          b.y += b.vy;

          if (b.y < -b.size) {
            b.y = canvas.height + b.size;
            b.x = Math.random() * canvas.width;
          }
          if (b.x < -b.size) b.x = canvas.width + b.size;
          if (b.x > canvas.width + b.size) b.x = -b.size;

          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const limitRange = 250;

          if (distance < limitRange) {
            const force = (limitRange - distance) / limitRange;
            b.x += (dx / distance) * force * 3.5;
            b.y += (dy / distance) * force * 3.5;
          }

          const grad = ctx.createRadialGradient(b.x, b.y, b.size * 0.1, b.x, b.y, b.size);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
          grad.addColorStop(0.3, "rgba(255, 255, 255, 0.2)");
          grad.addColorStop(0.8, "rgba(139, 92, 246, 0.08)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
          ctx.fill();
        });

      } else if (theme === "bunny") {
        // --- BUNNY CUTE THEME BACKDROP (Pink & Emojis) ---
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#fff0f3");
        bgGrad.addColorStop(0.5, "#ffccd5");
        bgGrad.addColorStop(1, "#fff0f3");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        bunnyElements.forEach((b) => {
          b.x += b.vx;
          b.y += b.vy;
          b.angle += b.wiggleSpeed;

          // Cute horizontal sway
          b.x += Math.sin(b.angle) * b.wiggleRange * 0.3;

          if (b.y < -b.size) {
            b.y = canvas.height + b.size;
            b.x = Math.random() * canvas.width;
          }
          if (b.x < -b.size) b.x = canvas.width + b.size;
          if (b.x > canvas.width + b.size) b.x = -b.size;

          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 200) {
            const force = (200 - distance) / 200;
            b.x += (dx / distance) * force * 4.0;
            b.y += (dy / distance) * force * 4.0;
          }

          // Draw cute floating emojis
          ctx.save();
          ctx.font = `${b.size}px Fredoka`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          // Add a subtle bubble glow background to emojis
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillText(b.emoji, b.x, b.y);
          ctx.restore();
        });

      } else if (theme === "hacker") {
        // --- HACKER DARK THEME BACKDROP (Green matrix rain) ---
        ctx.fillStyle = "#060913";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "rgba(57, 255, 20, 0.35)";
        ctx.font = "12px JetBrains Mono";

        codeRain.forEach((column) => {
          column.y += column.vy;
          if (column.y > canvas.height) {
            column.y = Math.random() * -300;
            column.vy = 3 + Math.random() * 4;
          }

          // Draw falling code columns
          column.chars.forEach((char, idx) => {
            const charY = column.y + idx * 20;
            if (charY > 0 && charY < canvas.height) {
              // Top character is bright green/white, others fade out
              const opacity = 1.0 - (idx / column.chars.length);
              ctx.fillStyle = idx === 0 
                ? "rgba(255, 255, 255, 0.9)" 
                : `rgba(57, 255, 20, ${opacity * 0.45})`;
              ctx.fillText(char, column.x, charY);
            }
          });

          // Mutate occasionally
          if (Math.random() > 0.95) {
            column.chars.shift();
            column.chars.push(codeChars[Math.floor(Math.random() * codeChars.length)]);
          }
        });

      } else if (theme === "retro") {
        // --- RETRO SUNSET BACKDROP (Synthwave Starfield & Grid) ---
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#ffe066");
        bgGrad.addColorStop(0.4, "#ff7b90");
        bgGrad.addColorStop(1, "#5c007a");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw starfield
        stars.forEach((star) => {
          // Glow/flicker
          star.alpha += (Math.random() - 0.5) * 0.08;
          if (star.alpha > 1.0) star.alpha = 1.0;
          if (star.alpha < 0.2) star.alpha = 0.2;

          ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // Scrolling grid bottom overlay
        const horizonY = canvas.height * 0.55;
        gridOffset += 1.8;
        if (gridOffset >= 60) gridOffset = 0;

        ctx.strokeStyle = "rgba(255, 0, 127, 0.2)";
        ctx.lineWidth = 1.5;

        // Perspective lines
        const lines = 24;
        for (let i = 0; i <= lines; i++) {
          const x = (canvas.width / lines) * i;
          ctx.beginPath();
          ctx.moveTo(canvas.width / 2, horizonY);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }

        // Horizontal lines scroll
        for (let i = 0; i < 15; i++) {
          const progress = Math.pow(i / 15, 2.5);
          const y = horizonY + (canvas.height - horizonY) * progress + (gridOffset * progress * 0.4);
          if (y > horizonY && y < canvas.height) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <>
      {/* Immersive background canvas selector */}
      <canvas ref={bgCanvasRef} className="highway-bg" />
      
      {/* Retro monitor scanline filter */}
      <div className="scanlines" />

      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Education />
        <Projects />
        <Certifications />
        <PrismCustomizer />
        <StackerGame />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
