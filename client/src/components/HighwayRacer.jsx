import React, { useRef, useEffect, useState } from "react";
import DashboardAudio from "../utils/DashboardAudio";

export default function HighwayRacer() {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(0); // MPH
  const [fuel, setFuel] = useState(100);
  const [gameOver, setGameOver] = useState(false);

  // Keyboard controls
  const keysRef = useRef({ left: false, right: false, up: false, down: false });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) keysRef.current.left = true;
      if (["ArrowRight", "KeyD"].includes(e.code)) keysRef.current.right = true;
      if (["ArrowUp", "KeyW"].includes(e.code)) keysRef.current.up = true;
      if (["ArrowDown", "KeyS"].includes(e.code)) keysRef.current.down = true;
    };
    const handleKeyUp = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) keysRef.current.left = false;
      if (["ArrowRight", "KeyD"].includes(e.code)) keysRef.current.right = false;
      if (["ArrowUp", "KeyW"].includes(e.code)) keysRef.current.up = false;
      if (["ArrowDown", "KeyS"].includes(e.code)) keysRef.current.down = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setFuel(100);
    setSpeed(120);
    DashboardAudio.playClick();
    DashboardAudio.playRev(0.9);
  };

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let localScore = 0;
    let localFuel = 100;
    let localSpeed = 120; // base speed
    let position = 0; // road progress

    // Game loop entities
    let obstacles = [];
    let collectables = [];
    let speedPads = [];
    let particles = [];
    let carX = 0; // -1 to 1 representing left to right lanes

    // Road parameters
    const roadWidth = 2000;
    const segmentLength = 200;
    const cameraHeight = 1000;
    const cameraDepth = 1 / Math.tan((45 * Math.PI) / 360); // field of view
    const viewDistance = 50;

    // Helper: Project 3D points onto 2D screen
    const project = (x, y, z, width, height) => {
      const scale = cameraDepth / (z || 0.001);
      const projX = width / 2 + (x * scale * width) / 2;
      const projY = height / 2 - (y * scale * height) / 2;
      const projW = (scale * roadWidth * width) / 2;
      return { x: projX, y: projY, w: projW };
    };

    // Build simple road segments with curves
    const segments = [];
    for (let i = 0; i < 500; i++) {
      segments.push({
        index: i,
        p1: { world: { z: i * segmentLength }, screen: {} },
        p2: { world: { z: (i + 1) * segmentLength }, screen: {} },
        curve: i > 100 && i < 200 ? 2 : i > 300 && i < 400 ? -2 : 0,
        color: Math.floor(i / 3) % 2 === 0 ? "#111628" : "#0d101e",
      });
    }

    const spawnObstacle = (pos) => {
      const lane = Math.random() > 0.5 ? 0.5 : -0.5;
      obstacles.push({
        z: pos + 8000 + Math.random() * 4000,
        x: lane,
        w: 0.15,
        type: "obstacle",
        color: Math.random() > 0.5 ? "#ef4444" : "#f59e0b",
      });
    };

    const spawnCollectable = (pos) => {
      const labels = ["REACT", "NODE", "SQL", "PYTHON", "MONGO"];
      const lane = (Math.random() * 1.6) - 0.8; // random lane positioning
      collectables.push({
        z: pos + 9000 + Math.random() * 5000,
        x: lane,
        w: 0.1,
        label: labels[Math.floor(Math.random() * labels.length)],
        color: "var(--theme-color)",
      });
    };

    const spawnSpeedPad = (pos) => {
      const lane = (Math.random() * 0.8) - 0.4;
      speedPads.push({
        z: pos + 10000 + Math.random() * 6000,
        x: lane,
        w: 0.25,
        color: "#10b981",
      });
    };

    // Initial Spawning
    for (let i = 0; i < 4; i++) {
      spawnObstacle(0);
      spawnCollectable(0);
      if (i < 2) spawnSpeedPad(0);
    }

    let lastTime = performance.now();

    const loop = (time) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Handle Key Steering
      if (keysRef.current.left) {
        carX -= dt * 2.2;
        if (carX < -1.1) carX = -1.1;
      }
      if (keysRef.current.right) {
        carX += dt * 2.2;
        if (carX > 1.1) carX = 1.1;
      }

      // Handle Acceleration & Friction
      if (keysRef.current.up) {
        localSpeed += dt * 150;
        if (localSpeed > 240) localSpeed = 240;
      } else if (keysRef.current.down) {
        localSpeed -= dt * 250;
        if (localSpeed < 0) localSpeed = 0;
      } else {
        // deceleration
        localSpeed -= dt * 60;
        if (localSpeed < 80 && localFuel > 0) localSpeed = 80; // coast
        if (localSpeed < 0) localSpeed = 0;
      }

      // Fuel consumption
      if (localSpeed > 0) {
        localFuel -= dt * (2 + localSpeed / 60);
        if (localFuel <= 0) {
          localFuel = 0;
          localSpeed -= dt * 100;
          if (localSpeed <= 0) {
            localSpeed = 0;
            setGameOver(true);
            setIsPlaying(false);
            DashboardAudio.playCrash();
          }
        }
      }

      // Add to progress
      position += localSpeed * dt * 20;

      // Increase Score based on speed
      if (localSpeed > 0) {
        localScore += Math.floor(localSpeed * dt * 0.1);
      }

      setScore(localScore);
      setFuel(Math.round(localFuel));
      setSpeed(Math.round(localSpeed));

      // Draw canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw sky / neon grid background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      skyGrad.addColorStop(0, "#030612");
      skyGrad.addColorStop(0.5, "#0b0f24");
      skyGrad.addColorStop(1, "#171c3b");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render 3D pseudo-highway stripes
      const startSegIndex = Math.floor(position / segmentLength) % segments.length;
      let dx = 0;
      let maxy = canvas.height;

      // Render segments from back to front (painter algorithm)
      for (let i = 0; i < viewDistance; i++) {
        const segment = segments[(startSegIndex + i) % segments.length];
        const loopShift = (startSegIndex + i >= segments.length) ? segments.length * segmentLength : 0;

        const p1 = project(
          -carX * roadWidth - dx,
          cameraHeight,
          segment.p1.world.z - position + loopShift,
          canvas.width,
          canvas.height
        );
        const p2 = project(
          -carX * roadWidth - dx - segment.curve,
          cameraHeight,
          segment.p2.world.z - position + loopShift,
          canvas.width,
          canvas.height
        );

        dx += segment.curve;

        if (p1.y >= maxy || p2.y >= maxy) continue;
        maxy = p2.y;

        // Draw Road background grass/shoulders
        ctx.fillStyle = i % 2 === 0 ? "#070b19" : "#050711";
        ctx.fillRect(0, p2.y, canvas.width, p1.y - p2.y);

        // Draw Asphalt
        ctx.fillStyle = segment.color;
        ctx.beginPath();
        ctx.moveTo(p1.x - p1.w, p1.y);
        ctx.lineTo(p1.x + p1.w, p1.y);
        ctx.lineTo(p2.x + p2.w, p2.y);
        ctx.lineTo(p2.x - p2.w, p2.y);
        ctx.closePath();
        ctx.fill();

        // Draw Neon curbs (Cyber neon glowing rails)
        ctx.fillStyle = "var(--theme-color)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "var(--theme-color)";

        // Left curb
        ctx.beginPath();
        ctx.moveTo(p1.x - p1.w - 10, p1.y);
        ctx.lineTo(p1.x - p1.w, p1.y);
        ctx.lineTo(p2.x - p2.w, p2.y);
        ctx.lineTo(p2.x - p2.w - 10, p2.y);
        ctx.closePath();
        ctx.fill();

        // Right curb
        ctx.beginPath();
        ctx.moveTo(p1.x + p1.w + 10, p1.y);
        ctx.lineTo(p1.x + p1.w, p1.y);
        ctx.lineTo(p2.x + p2.w, p2.y);
        ctx.lineTo(p2.x + p2.w + 10, p2.y);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0; // reset glow
      }

      // Draw entities (Obstacles, Fuel, Booster pads) projecting their sizes
      const allEntities = [
        ...obstacles.map(o => ({ ...o, type: "obstacle" })),
        ...collectables.map(c => ({ ...c, type: "collectable" })),
        ...speedPads.map(s => ({ ...s, type: "speedpad" }))
      ];

      // Sort back-to-front (high Z to low Z relative to position)
      allEntities
        .filter(e => e.z > position && e.z < position + 10000)
        .sort((a, b) => b.z - a.z)
        .forEach((ent) => {
          const zRel = ent.z - position;
          const roadX = ent.x * roadWidth;

          // Road curve accumulation at entity Z
          let curveOffset = 0;
          const entitySegIndex = Math.floor(ent.z / segmentLength) % segments.length;
          for (let sIdx = startSegIndex; sIdx < entitySegIndex; sIdx++) {
            curveOffset += segments[sIdx % segments.length].curve;
          }

          const proj = project(
            roadX - carX * roadWidth - curveOffset,
            120, // object height off road
            zRel,
            canvas.width,
            canvas.height
          );

          if (ent.type === "obstacle") {
            // Draw standard retro-neon hazard car
            ctx.fillStyle = ent.color;
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 12;
            ctx.shadowColor = ent.color;
            
            ctx.fillRect(proj.x - proj.w * 0.15, proj.y - proj.w * 0.18, proj.w * 0.3, proj.w * 0.18);
            ctx.strokeRect(proj.x - proj.w * 0.15, proj.y - proj.w * 0.18, proj.w * 0.3, proj.w * 0.18);
            
            // Tail lights
            ctx.fillStyle = "#ff003c";
            ctx.shadowColor = "#ff003c";
            ctx.fillRect(proj.x - proj.w * 0.12, proj.y - proj.w * 0.15, proj.w * 0.04, proj.w * 0.04);
            ctx.fillRect(proj.x + proj.w * 0.08, proj.y - proj.w * 0.15, proj.w * 0.04, proj.w * 0.04);
            ctx.shadowBlur = 0;

          } else if (ent.type === "collectable") {
            // Draw coding token spheres
            ctx.fillStyle = "#060913";
            ctx.strokeStyle = "var(--theme-color)";
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = "var(--theme-color)";

            ctx.beginPath();
            ctx.arc(proj.x, proj.y - proj.w * 0.1, proj.w * 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Label text inside
            ctx.fillStyle = "#fff";
            ctx.font = `${Math.max(6, Math.floor(proj.w * 0.07))}px Orbitron`;
            ctx.textAlign = "center";
            ctx.shadowBlur = 0;
            ctx.fillText(ent.label, proj.x, proj.y - proj.w * 0.07);

          } else if (ent.type === "speedpad") {
            // Draw neon boost arrows flat on the road
            ctx.fillStyle = ent.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = ent.color;
            ctx.beginPath();
            ctx.moveTo(proj.x - proj.w * 0.2, proj.y);
            ctx.lineTo(proj.x, proj.y - proj.w * 0.12);
            ctx.lineTo(proj.x + proj.w * 0.2, proj.y);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Check Collisions (when z is near 0/camera)
          if (zRel < 180 && zRel > 40) {
            const entXMin = ent.x - ent.w;
            const entXMax = ent.x + ent.w;
            const collisionRange = 0.22; // width threshold

            if (Math.abs(carX - ent.x) < collisionRange) {
              if (ent.type === "obstacle") {
                // COLLISION
                localSpeed = Math.max(0, localSpeed - 80);
                DashboardAudio.playCrash();
                localFuel = Math.max(0, localFuel - 15);
                // Create explosion particles
                for (let k = 0; k < 12; k++) {
                  particles.push({
                    x: canvas.width / 2,
                    y: canvas.height - 70,
                    vx: (Math.random() - 0.5) * 200,
                    vy: -Math.random() * 150 - 50,
                    color: ent.color,
                    life: 0.5,
                  });
                }
                // Despawn
                obstacles = obstacles.filter(o => o.z !== ent.z);
              } else if (ent.type === "collectable") {
                // FUEL / TECH COLLECTED
                localScore += 200;
                localFuel = Math.min(100, localFuel + 12);
                DashboardAudio.playBeep();
                // Particles
                for (let k = 0; k < 6; k++) {
                  particles.push({
                    x: proj.x,
                    y: proj.y - proj.w * 0.1,
                    vx: (Math.random() - 0.5) * 80,
                    vy: (Math.random() - 0.5) * 80,
                    color: "var(--theme-color)",
                    life: 0.3,
                  });
                }
                collectables = collectables.filter(c => c.z !== ent.z);
              } else if (ent.type === "speedpad") {
                // NITROUS HYPER SPEED
                localSpeed = Math.min(240, localSpeed + 60);
                DashboardAudio.playBoost();
                // Nitrous particles
                for (let k = 0; k < 8; k++) {
                  particles.push({
                    x: canvas.width / 2 + (Math.random() - 0.5) * 30,
                    y: canvas.height - 30,
                    vx: (Math.random() - 0.5) * 50,
                    vy: Math.random() * 80 + 100, // shoot down
                    color: "#ff007f",
                    life: 0.4,
                  });
                }
                speedPads = speedPads.filter(s => s.z !== ent.z);
              }
            }
          }
        });

      // Cleanup elements behind camera and spawn new ones
      obstacles = obstacles.filter(o => o.z > position - 500);
      collectables = collectables.filter(c => c.z > position - 500);
      speedPads = speedPads.filter(s => s.z > position - 500);

      while (obstacles.length < 4) spawnObstacle(position);
      while (collectables.length < 4) spawnCollectable(position);
      while (speedPads.length < 2) spawnSpeedPad(position);

      // Render particles
      particles.forEach((part, index) => {
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.life -= dt;
        ctx.fillStyle = part.color;
        ctx.fillRect(part.x, part.y, 4, 4);

        if (part.life <= 0) particles.splice(index, 1);
      });

      // Draw Player's Sports Car (Vector synthwave outline)
      const carW = 100;
      const carH = 50;
      const carY = canvas.height - 65;
      const carScreenX = canvas.width / 2;

      ctx.save();
      // Drift lean based on steering
      let tilt = 0;
      if (keysRef.current.left) tilt = -0.05;
      if (keysRef.current.right) tilt = 0.05;
      ctx.translate(carScreenX, carY + carH / 2);
      ctx.rotate(tilt);

      // Car shadow/neon outline underglow
      ctx.fillStyle = "var(--theme-color)";
      ctx.shadowBlur = 20;
      ctx.shadowColor = "var(--theme-color)";
      ctx.fillRect(-carW / 2 + 10, carH / 2 - 5, carW - 20, 8);
      ctx.shadowBlur = 0;

      // Draw Car Body
      ctx.fillStyle = "#0c1020";
      ctx.strokeStyle = "var(--theme-color)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      // Roof/Cabin
      ctx.moveTo(-carW * 0.25, -carH * 0.5);
      ctx.lineTo(carW * 0.25, -carH * 0.5);
      ctx.lineTo(carW * 0.45, 0);
      // Nose
      ctx.lineTo(carW * 0.5, carH * 0.4);
      ctx.lineTo(-carW * 0.5, carH * 0.4);
      ctx.lineTo(-carW * 0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rear Spoiler (High Wing)
      ctx.fillStyle = "#ff007f";
      ctx.fillRect(-carW * 0.4, -carH * 0.7, carW * 0.8, 4);
      // Wing struts
      ctx.fillRect(-carW * 0.35, -carH * 0.7, 4, carH * 0.2);
      ctx.fillRect(carW * 0.35, -carH * 0.7, 4, carH * 0.2);

      // Windshield
      ctx.fillStyle = "#16203a";
      ctx.strokeStyle = "var(--theme-color)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-carW * 0.2, -carH * 0.4);
      ctx.lineTo(carW * 0.2, -carH * 0.4);
      ctx.lineTo(carW * 0.35, -0.05);
      ctx.lineTo(-carW * 0.35, -0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tail Lights / Brake lights (Red/Pink glows)
      ctx.fillStyle = keysRef.current.down ? "#ff003c" : "#a80020";
      ctx.fillRect(-carW * 0.44, 0.1, carW * 0.12, 6);
      ctx.fillRect(carW * 0.32, 0.1, carW * 0.12, 6);

      // Wheels
      ctx.fillStyle = "#000";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1;
      ctx.fillRect(-carW * 0.46, carH * 0.1, 10, carH * 0.3);
      ctx.fillRect(carW * 0.46 - 10, carH * 0.1, 10, carH * 0.3);

      ctx.restore();

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, gameOver]);

  // Sync highscore
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  return (
    <section id="racetrack" className="container" style={{ position: "relative" }}>
      <h2>Highway Circuit Game</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [GAME_LINK]: DRIVE DEVANSH'S CODING MACHINE. DODGE HAZARDS, COLLECT FUEL TABS, AND HYPER BOOST!
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", fontFamily: "var(--orbitron)" }}>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem" }}>SCORE</div>
            <div className="tech-text" style={{ fontSize: "1.5rem", fontWeight: "900" }}>{score}</div>
          </div>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem" }}>HIGH RECORD</div>
            <div style={{ fontSize: "1.5rem", fontWeight: "900", color: "#ff007f" }}>{highScore}</div>
          </div>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem" }}>SPEED</div>
            <div style={{ fontSize: "1.5rem", fontWeight: "900" }}>{speed} <span style={{ fontSize: "0.8rem" }}>MPH</span></div>
          </div>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem" }}>FUEL TANK</div>
            <div style={{ fontSize: "1.5rem", fontWeight: "900", color: fuel < 30 ? "#ff003c" : "#10b981" }}>{fuel}%</div>
          </div>
        </div>

        <div style={{
          position: "relative",
          width: "100%",
          maxWidth: "750px",
          margin: "0 auto",
          border: "2px solid var(--theme-color)",
          borderRadius: "8px",
          overflow: "hidden",
          boxShadow: "var(--shadow-neon)",
          backgroundColor: "#030612"
        }}>
          <canvas
            ref={canvasRef}
            width={750}
            height={420}
            style={{ display: "block", width: "100%", height: "auto" }}
          />

          {!isPlaying && (
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(6, 9, 19, 0.88)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "1rem"
            }}>
              {gameOver ? (
                <>
                  <h3 style={{ color: "#ff007f", fontSize: "2rem", textShadow: "0 0 10px rgba(255,0,127,0.5)" }}>FUEL DEPLETED</h3>
                  <p style={{ fontFamily: "var(--tech)", color: "var(--text-muted)", margin: "0.5rem 0 1.5rem" }}>
                    YOUR VEHICLE CAME TO A HALT. FINAL RACING SCORE: {score}
                  </p>
                </>
              ) : (
                <>
                  <h3 style={{ color: "var(--theme-color)", fontSize: "2.2rem" }}>SYNTHWAVE ARCADE RACER</h3>
                  <p style={{ fontFamily: "var(--tech)", color: "var(--text-muted)", margin: "0.5rem 0 1.5rem", maxWidth: "450px" }}>
                    Dodge the hazardous amber blocks. Run over teal boost pads to accelerate. Collect React/Node fuel tabs to sustain your energy.
                  </p>
                </>
              )}

              <button className="btn btn-primary" onClick={startGame}>
                {gameOver ? "RACE AGAIN" : "START IGNITION"}
              </button>

              <div style={{
                marginTop: "1.5rem",
                fontFamily: "var(--tech)",
                fontSize: "0.8rem",
                opacity: 0.6,
                display: "flex",
                gap: "1.5rem"
              }}>
                <div>[A] / [D] or [←] / [→] : STEER CAR</div>
                <div>[W] / [S] or [↑] / [↓] : SPEED CONTROL</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
