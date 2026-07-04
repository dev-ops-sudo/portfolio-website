import React, { useRef, useEffect, useState } from "react";
import { profile } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";
import "./Hero.css";

export default function Hero() {
  const canvasRef = useRef(null);

  // Geometry: Dodecahedron
  const phi = (1 + Math.sqrt(5)) / 2;
  const dodecaVertices = [
    { x: -1, y: -1, z: -1 }, { x: -1, y: -1, z: 1 }, { x: -1, y: 1, z: -1 }, { x: -1, y: 1, z: 1 },
    { x: 1, y: -1, z: -1 }, { x: 1, y: -1, z: 1 }, { x: 1, y: 1, z: -1 }, { x: 1, y: 1, z: 1 },
    { x: 0, y: -1/phi, z: -phi }, { x: 0, y: -1/phi, z: phi }, { x: 0, y: 1/phi, z: -phi }, { x: 0, y: 1/phi, z: phi },
    { x: -1/phi, y: -phi, z: 0 }, { x: -1/phi, y: phi, z: 0 }, { x: 1/phi, y: -phi, z: 0 }, { x: 1/phi, y: phi, z: 0 },
    { x: -phi, y: 0, z: -1/phi }, { x: -phi, y: 0, z: 1/phi }, { x: phi, y: 0, z: -1/phi }, { x: phi, y: 0, z: 1/phi }
  ];
  const dodecaEdges = [
    [0, 8], [0, 12], [0, 16], [1, 9], [1, 12], [1, 17], [2, 10], [2, 13], [2, 16], [3, 11], [3, 13], [3, 17],
    [4, 8], [4, 14], [4, 18], [5, 9], [5, 14], [5, 19], [6, 10], [6, 15], [6, 18], [7, 11], [7, 15], [7, 19],
    [8, 10], [9, 11], [12, 14], [13, 15], [16, 17], [18, 19]
  ];

  // Geometry: Hacker Cube
  const cubeVertices = [
    { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 }, { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
    { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 }, { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 }
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0], // front
    [4, 5], [5, 6], [6, 7], [7, 4], // back
    [0, 4], [1, 5], [2, 6], [3, 7]  // links
  ];

  // Geometry: Retro Supercar
  const carVertices = [
    { x: -18, y: -8, z: 45 }, { x: 18, y: -8, z: 45 }, { x: -22, y: -12, z: 40 }, { x: 22, y: -12, z: 40 },
    { x: -16, y: -3, z: 15 }, { x: 16, y: -3, z: 15 }, { x: -15, y: 1, z: 2 }, { x: 15, y: 1, z: 2 },
    { x: -12, y: 12, z: -10 }, { x: 12, y: 12, z: -10 }, { x: -12, y: 12, z: -25 }, { x: 12, y: 12, z: -25 },
    { x: -18, y: 2, z: -40 }, { x: 18, y: 2, z: -40 }, { x: -20, y: -8, z: -46 }, { x: 20, y: -8, z: -46 },
    { x: -18, y: 5, z: -43 }, { x: 18, y: 5, z: -43 }, { x: -22, y: 18, z: -44 }, { x: 22, y: 18, z: -44 },
    { x: -22, y: 20, z: -47 }, { x: 22, y: 20, z: -47 }, { x: -23, y: -9, z: 28 }, { x: 23, y: -9, z: 28 },
    { x: -24, y: -9, z: -24 }, { x: 24, y: -9, z: -24 }
  ];
  const carEdges = [
    [0, 1], [2, 3], [0, 2], [1, 3], [0, 4], [1, 5], [4, 5], [4, 6], [5, 7], [6, 7],
    [6, 8], [7, 9], [8, 9], [8, 10], [9, 11], [10, 11], [10, 12], [11, 13], [12, 13], [12, 14],
    [13, 15], [14, 15], [2, 22], [3, 23], [14, 24], [15, 25], [12, 16], [13, 17], [16, 18], [17, 19],
    [18, 19], [20, 21], [18, 20], [19, 21], [2, 14], [3, 15]
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let angleY = 0.6;
    let angleX = 0.4;
    let spinSpeedY = 0.008;
    let spinSpeedX = 0.005;

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let mouse = { x: 160, y: 110 }; // default centered mouse coords
    let particles = [];

    // Bunny specific states
    let earWiggleTimer = 0;
    let blinkTimer = 0;
    let isBlinking = false;

    const handleMouseDown = (e) => {
      isDragging = true;
      const rect = canvas.getBoundingClientRect();
      previousMousePosition = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      
      const theme = document.documentElement.getAttribute("data-theme") || "lavender";
      if (theme === "bunny") {
        // Start cute ear wiggle
        earWiggleTimer = 45;
      }
      DashboardAudio.playBeep();
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const currentMouseX = e.clientX - rect.left;
      const currentMouseY = e.clientY - rect.top;

      mouse.x = currentMouseX;
      mouse.y = currentMouseY;

      if (!isDragging) return;
      const deltaX = currentMouseX - previousMousePosition.x;
      const deltaY = currentMouseY - previousMousePosition.y;

      spinSpeedY = deltaX * 0.01;
      spinSpeedX = deltaY * 0.01;

      angleY += spinSpeedY;
      angleX += spinSpeedX;

      previousMousePosition = {
        x: currentMouseX,
        y: currentMouseY
      };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const handleClick = () => {
      DashboardAudio.playGlassChime();
      const theme = document.documentElement.getAttribute("data-theme") || "lavender";
      
      // Explosion color depends on theme
      let particleColor = "hsla(280, 80%, 75%, 0.8)";
      if (theme === "bunny") particleColor = "hsla(340, 95%, 85%, 0.9)";
      if (theme === "hacker") particleColor = "rgba(57, 255, 20, 0.8)";
      if (theme === "retro") particleColor = "rgba(255, 0, 127, 0.8)";

      for (let i = 0; i < 15; i++) {
        particles.push({
          x: canvas.width / 2 + (Math.random() - 0.5) * 30,
          y: canvas.height / 2 + (Math.random() - 0.5) * 30,
          vx: (Math.random() - 0.5) * 160,
          vy: (Math.random() - 0.5) * 160,
          size: Math.random() * 4 + 2,
          color: theme === "bunny" 
            ? (Math.random() > 0.5 ? "#ffccd5" : "#ff8fa3") 
            : particleColor,
          life: 0.6 + Math.random() * 0.4
        });
      }
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("click", handleClick);

    const render = () => {
      const theme = document.documentElement.getAttribute("data-theme") || "lavender";
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Decay spin speed for 3D projections
      if (!isDragging) {
        angleY += spinSpeedY;
        angleX += spinSpeedX;
        spinSpeedY *= 0.98;
        spinSpeedX *= 0.98;

        if (Math.abs(spinSpeedY) < 0.002) spinSpeedY = 0.002;
        if (Math.abs(spinSpeedX) < 0.001) spinSpeedX = 0.001;
      }

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Get colors
      const themeColor = getComputedStyle(document.documentElement)
        .getPropertyValue("--theme-color").trim() || "#8b5cf6";

      if (theme === "bunny") {
        // ==========================================
        // 🐰 CUTE BUNNY CHARACTER VIBE (Talking Tom)
        // ==========================================
        const halfW = canvas.width / 2;
        const halfH = canvas.height / 2 + 10;

        // Ear wiggling timers
        if (earWiggleTimer > 0) earWiggleTimer--;
        const earWiggleAngle = earWiggleTimer > 0 
          ? Math.sin(earWiggleTimer * 0.4) * 0.15 
          : 0;

        // Blinking timers
        blinkTimer++;
        if (blinkTimer >= 180) { // blink every 3 seconds (180 frames)
          isBlinking = true;
          if (blinkTimer >= 190) { // blink lasts 10 frames
            isBlinking = false;
            blinkTimer = 0;
          }
        }

        // Tilt head slightly towards mouse
        const tiltX = (mouse.x - halfW) * 0.04;
        const tiltY = (mouse.y - halfH) * 0.04;

        ctx.save();
        ctx.translate(halfW + tiltX, halfH + tiltY);

        // 1. Draw ears
        ctx.fillStyle = "#ffccd5";
        ctx.strokeStyle = "#ff8fa3";
        ctx.lineWidth = 3;

        // Left ear
        ctx.save();
        ctx.translate(-26, -35);
        ctx.rotate(-0.15 + earWiggleAngle);
        // Outer ear
        ctx.beginPath();
        ctx.ellipse(0, -32, 12, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Inner ear (dark pink)
        ctx.fillStyle = "#ff8fa3";
        ctx.beginPath();
        ctx.ellipse(0, -30, 6, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Right ear
        ctx.save();
        ctx.translate(26, -35);
        ctx.rotate(0.15 - earWiggleAngle);
        // Outer ear
        ctx.fillStyle = "#ffccd5";
        ctx.beginPath();
        ctx.ellipse(0, -32, 12, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Inner ear
        ctx.fillStyle = "#ff8fa3";
        ctx.beginPath();
        ctx.ellipse(0, -30, 6, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Draw head (Cute cheeks)
        ctx.fillStyle = "#ffccd5";
        ctx.strokeStyle = "#ff8fa3";
        ctx.beginPath();
        ctx.ellipse(0, 0, 52, 45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 3. Draw cheek blushes
        ctx.fillStyle = "rgba(255, 143, 163, 0.4)";
        ctx.beginPath();
        ctx.arc(-30, 10, 8, 0, Math.PI * 2);
        ctx.arc(30, 10, 8, 0, Math.PI * 2);
        ctx.fill();

        // 4. Draw eyes & tracking pupils
        const eyeXOffset = 18;
        const eyeYOffset = -10;

        // Eyes White background
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "#ff8fa3";
        ctx.lineWidth = 2.0;

        if (isBlinking) {
          // Closed eyes (blinking lines)
          ctx.strokeStyle = "#c9184a";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-eyeXOffset - 6, eyeYOffset);
          ctx.lineTo(-eyeXOffset + 6, eyeYOffset);
          ctx.moveTo(eyeXOffset - 6, eyeYOffset);
          ctx.lineTo(eyeXOffset + 6, eyeYOffset);
          ctx.stroke();
        } else {
          // Open eyes
          ctx.beginPath();
          ctx.arc(-eyeXOffset, eyeYOffset, 8, 0, Math.PI * 2);
          ctx.arc(eyeXOffset, eyeYOffset, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Calculate pupil coordinates following mouse
          const dxL = mouse.x - (halfW + tiltX - eyeXOffset);
          const dyL = mouse.y - (halfH + tiltY + eyeYOffset);
          const distL = Math.sqrt(dxL * dxL + dyL * dyL) || 1;
          
          const dxR = mouse.x - (halfW + tiltX + eyeXOffset);
          const dyR = mouse.y - (halfH + tiltY + eyeYOffset);
          const distR = Math.sqrt(dxR * dxR + dyR * dyR) || 1;

          const maxOffset = 3.5;
          const pxL = (dxL / distL) * maxOffset;
          const pyL = (dyL / distL) * maxOffset;
          const pxR = (dxR / distR) * maxOffset;
          const pyR = (dyR / distR) * maxOffset;

          // Draw Pupils (sparkly eyes)
          ctx.fillStyle = "#590d22";
          ctx.beginPath();
          ctx.arc(-eyeXOffset + pxL, eyeYOffset + pyL, 4.5, 0, Math.PI * 2);
          ctx.arc(eyeXOffset + pxR, eyeYOffset + pyR, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Draw eye sparkle reflection dots
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-eyeXOffset + pxL - 1.5, eyeYOffset + pyL - 1.5, 1.5, 0, Math.PI * 2);
          ctx.arc(eyeXOffset + pxR - 1.5, eyeYOffset + pyR - 1.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Draw Nose & Mouth
        ctx.fillStyle = "#c9184a";
        ctx.beginPath();
        // Triangle nose
        ctx.moveTo(0, 0);
        ctx.lineTo(-4, -4);
        ctx.lineTo(4, -4);
        ctx.closePath();
        ctx.fill();

        // Cute cat mouth curves
        ctx.strokeStyle = "#c9184a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-3.5, 4, 3.5, Math.PI, 0, true);
        ctx.arc(3.5, 4, 3.5, Math.PI, 0, true);
        ctx.stroke();

        ctx.restore();

      } else {
        // ==========================================
        // 🪐 3D WIREFRAME PROJECTIONS (Lavender, Hacker, Retro)
        // ==========================================
        let verticesList = dodecaVertices;
        let edgesList = dodecaEdges;
        let scaleFactor = 0.8;

        if (theme === "hacker") {
          verticesList = cubeVertices;
          edgesList = cubeEdges;
          scaleFactor = 1.3;
        } else if (theme === "retro") {
          verticesList = carVertices;
          edgesList = carEdges;
          scaleFactor = 2.4;
        }

        // Rotate and project points
        const projected = verticesList.map((v) => {
          let x1 = v.x * cosY - v.z * sinY;
          let z1 = v.x * sinY + v.z * cosY;
          
          let y2 = v.y * cosX - z1 * sinX;
          let z2 = v.y * sinX + z1 * cosX;

          const dist = theme === "retro" ? 140 : 5.0;
          const depth = 1 / (dist - z2);
          
          const px = canvas.width / 2 + x1 * depth * canvas.width * scaleFactor;
          const py = canvas.height / 2 - y2 * depth * canvas.height * scaleFactor;

          return { x: px, y: py, z: z2 };
        });

        // Set line shadows
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = theme === "hacker" ? 2.5 : 1.8;
        ctx.shadowBlur = 8;
        ctx.shadowColor = themeColor;

        edgesList.forEach(([u, w]) => {
          const p1 = projected[u];
          const p2 = projected[w];
          if (p1 && p2) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });

        // Render vertices dots (exclude car wireframe for clean blueprint look)
        if (theme !== "retro") {
          ctx.fillStyle = "#fff";
          ctx.strokeStyle = "rgba(0,0,0,0.08)";
          ctx.lineWidth = 1;
          ctx.shadowBlur = 0;
          projected.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
        }
      }

      // Draw explosion particles
      particles.forEach((p, idx) => {
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        p.life -= 0.016;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.life <= 0) particles.splice(idx, 1);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="tech-text" style={{ fontSize: "0.8rem", letterSpacing: "0.15em", marginBottom: "0.6rem" }}>
            // FULL STACK ENGINE
          </div>
          <h1 className="hero-title">{profile.name}</h1>
          <p className="hero-role">{profile.title}</p>
          <p className="hero-sub" style={{ fontSize: "1rem" }}>
            {profile.subtitle}
          </p>

          <div className="hero-highlight-box">
            <div className="highlight-tag">🎓 FOCUS AREA</div>
            <div style={{ fontWeight: "700", fontSize: "0.95rem" }}>
              {profile.educationLine}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
              {profile.educationOrg}
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", margin: "1.5rem 0" }}>
            <a href="#projects" className="btn btn-primary" onMouseEnter={() => DashboardAudio.playBeep()}>
              EXPLORE WORK
            </a>
            
            <a href={profile.resume} className="btn btn-outline" download="Devansh_Mishra_Resume.pdf" onMouseEnter={() => DashboardAudio.playBeep()}>
              DOWNLOAD SPEC
            </a>
          </div>

          <div className="hud-panel" style={{ padding: "0.8rem 1.2rem" }}>
            <div className="hud-metric">
              <span className="hud-label">PORTAL CORE</span>
              <span className="hud-val">STABLE</span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">COGNITIVE PHI</span>
              <span className="hud-val">1.618</span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">PRIMARY BUILD</span>
              <span className="hud-val">REACT / NODE</span>
            </div>
          </div>
        </div>

        {/* 3D Wireframe / Cute Face Canvas Wrapper */}
        <div className="hero-car-wrapper">
          <div className="cyber-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "1.2rem" }}>
            <div style={{ fontSize: "0.75rem", fontFamily: "var(--tech)", color: "var(--text-muted)", width: "100%", textAlign: "left", marginBottom: "0.5rem" }}>
              [PORTAL MONITOR CORE] INTERACT WITH CHARACTER
            </div>
            
            <canvas
              ref={canvasRef}
              width={320}
              height={220}
              style={{ width: "100%", maxWidth: "320px" }}
            />
          </div>

          <div className="profile-details-grid" style={{ gap: "0.6rem" }}>
            <a 
              href={profile.linkedin} 
              target="_blank" 
              rel="noreferrer" 
              className="hud-social-link highlight-social-linkedin" 
              onMouseEnter={() => DashboardAudio.playBeep()}
            >
              <span>🔗 CONNECT LINKEDIN</span>
            </a>
            <a 
              href={profile.github} 
              target="_blank" 
              rel="noreferrer" 
              className="hud-social-link highlight-social-github" 
              onMouseEnter={() => DashboardAudio.playBeep()}
            >
              <span>💻 CODE GITHUB</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
