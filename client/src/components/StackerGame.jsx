import React, { useRef, useEffect, useState } from "react";
import DashboardAudio from "../utils/DashboardAudio";

export default function StackerGame() {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [combo, setCombo] = useState(0);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setCombo(0);
    DashboardAudio.playClick();
    DashboardAudio.playGlassChime();
  };

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;

    // Game constants
    const BLOCK_HEIGHT = 16;
    const baseWidth = 140;
    const baseDepth = 140;

    // Tower Stack data
    // Each block contains { x, z, w, d, color, level }
    let stack = [];
    const colors = ["#8b5cf6", "#a78bfa", "#f97316", "#fb923c", "#06b6d4", "#22d3ee", "#10b981", "#34d399", "#ff007f", "#ff4ba5"];
    
    const getThemeColor = (level) => {
      return colors[level % colors.length];
    };

    // Initialize stack
    // Base block
    stack.push({
      x: 0,
      z: 0,
      w: baseWidth,
      d: baseDepth,
      y: 0,
      color: "var(--theme-color)",
    });

    let currentLevel = 1;
    
    // Moving block parameters
    let currentBlock = {
      x: 0,
      z: 0,
      w: baseWidth,
      d: baseDepth,
      y: currentLevel * BLOCK_HEIGHT,
      color: getThemeColor(currentLevel),
      direction: 1, // 1 or -1
      axis: "x", // moves along x or z axis alternatively
      speed: 2.2,
    };

    // Debris/falling parts
    let fallingBlocks = [];

    // Keyboard and click hooks
    const handleInput = () => {
      if (gameOver) return;

      const previous = stack[stack.length - 1];
      const nextAxis = currentBlock.axis;
      
      let difference = 0;
      let isSuccess = true;
      let perfectTolerance = 4;

      if (nextAxis === "x") {
        difference = currentBlock.x - previous.x;
        const absDiff = Math.abs(difference);

        if (absDiff <= perfectTolerance) {
          // PERFECT landing!
          currentBlock.x = previous.x;
          setCombo((c) => c + 1);
          DashboardAudio.playGlassChime();
        } else if (absDiff >= currentBlock.w) {
          // Game Over (missed completely)
          isSuccess = false;
        } else {
          // Sliced!
          setCombo(0);
          DashboardAudio.playSlice();

          const newWidth = currentBlock.w - absDiff;
          const oldX = currentBlock.x;
          
          // Spawn falling debris
          const debrisWidth = absDiff;
          const debrisX = difference > 0 
            ? currentBlock.x + newWidth / 2 + debrisWidth / 2 
            : currentBlock.x - newWidth / 2 - debrisWidth / 2;

          fallingBlocks.push({
            x: debrisX - oldX + currentBlock.x,
            z: currentBlock.z,
            w: debrisWidth,
            d: currentBlock.d,
            y: currentBlock.y,
            color: currentBlock.color,
            vy: 0,
            gravity: 0.25,
          });

          // Trim current block
          currentBlock.x = difference > 0 ? previous.x + difference / 2 : previous.x + difference / 2;
          currentBlock.w = newWidth;
        }
      } else {
        // z axis movement
        difference = currentBlock.z - previous.z;
        const absDiff = Math.abs(difference);

        if (absDiff <= perfectTolerance) {
          currentBlock.z = previous.z;
          setCombo((c) => c + 1);
          DashboardAudio.playGlassChime();
        } else if (absDiff >= currentBlock.d) {
          isSuccess = false;
        } else {
          setCombo(0);
          DashboardAudio.playSlice();

          const newDepth = currentBlock.d - absDiff;
          const oldZ = currentBlock.z;

          // Spawn falling debris
          const debrisDepth = absDiff;
          const debrisZ = difference > 0 
            ? currentBlock.z + newDepth / 2 + debrisDepth / 2 
            : currentBlock.z - newDepth / 2 - debrisDepth / 2;

          fallingBlocks.push({
            x: currentBlock.x,
            z: debrisZ - oldZ + currentBlock.z,
            w: currentBlock.w,
            d: debrisDepth,
            y: currentBlock.y,
            color: currentBlock.color,
            vy: 0,
            gravity: 0.25,
          });

          // Trim current block
          currentBlock.z = difference > 0 ? previous.z + difference / 2 : previous.z + difference / 2;
          currentBlock.d = newDepth;
        }
      }

      if (!isSuccess) {
        setGameOver(true);
        setIsPlaying(false);
        DashboardAudio.playSlice(); // Fail buzz sound
        return;
      }

      // Add block to stack
      stack.push({
        x: currentBlock.x,
        z: currentBlock.z,
        w: currentBlock.w,
        d: currentBlock.d,
        y: currentBlock.y,
        color: currentBlock.color,
      });

      // Update score
      setScore((s) => s + 1);

      // Setup next block
      currentLevel++;
      const nextAxisType = currentLevel % 2 === 0 ? "z" : "x";
      const startVal = -190;

      currentBlock = {
        x: nextAxisType === "x" ? startVal : currentBlock.x,
        z: nextAxisType === "z" ? startVal : currentBlock.z,
        w: currentBlock.w,
        d: currentBlock.d,
        y: currentLevel * BLOCK_HEIGHT,
        color: getThemeColor(currentLevel),
        direction: 1,
        axis: nextAxisType,
        speed: 2.2 + Math.min(currentLevel * 0.08, 2.0),
      };
    };

    const handleKeyDown = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleInput();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    canvas.addEventListener("click", handleInput);

    let lastTime = performance.now();

    const loop = (time) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Update moving block
      if (currentBlock.axis === "x") {
        currentBlock.x += currentBlock.direction * currentBlock.speed * 85 * dt;
        if (currentBlock.x > 190) {
          currentBlock.x = 190;
          currentBlock.direction = -1;
        } else if (currentBlock.x < -190) {
          currentBlock.x = -190;
          currentBlock.direction = 1;
        }
      } else {
        currentBlock.z += currentBlock.direction * currentBlock.speed * 85 * dt;
        if (currentBlock.z > 190) {
          currentBlock.z = 190;
          currentBlock.direction = -1;
        } else if (currentBlock.z < -190) {
          currentBlock.z = -190;
          currentBlock.direction = 1;
        }
      }

      // Update falling blocks (debris particles)
      fallingBlocks.forEach((debris, index) => {
        debris.vy += debris.gravity;
        debris.y -= debris.vy;
        if (debris.y < -300) {
          fallingBlocks.splice(index, 1);
        }
      });

      // Render Loop
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Base background fill (light-mode sky portal gradient)
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#f8fafc");
      grad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Camera Offset based on tower height (auto scrolls camera up)
      const cameraYOffset = Math.max(0, (stack.length - 6) * BLOCK_HEIGHT);

      // Helper: Draw isometric box block
      const drawIsoBlock = (x, z, y, w, d, color, isMoving = false) => {
        // Isometric Projection formulas:
        // Project 3D space coordinates (x, z, y) onto 2D screen coordinates
        const projectX = (sx, sz) => {
          return canvas.width / 2 + (sx - sz) * Math.cos(Math.PI / 6);
        };
        const projectY = (sx, sz, sy) => {
          // Adjust vertical height relative to camera offset
          const verticalY = sy - cameraYOffset;
          return canvas.height * 0.72 - (verticalY + (sx + sz) * Math.sin(Math.PI / 6));
        };

        // Vertices of the top rhombus face
        const topPoints = [
          { x: projectX(x - w/2, z - d/2), y: projectY(x - w/2, z - d/2, y) }, // Left corner
          { x: projectX(x + w/2, z - d/2), y: projectY(x + w/2, z - d/2, y) }, // Top corner
          { x: projectX(x + w/2, z + d/2), y: projectY(x + w/2, z + d/2, y) }, // Right corner
          { x: projectX(x - w/2, z + d/2), y: projectY(x - w/2, z + d/2, y) }  // Bottom corner
        ];

        // Vertices of the bottom faces
        const bottomPoints = topPoints.map((p) => ({ ...p, y: p.y + BLOCK_HEIGHT }));

        // 1. Draw Top Face
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(topPoints[0].x, topPoints[0].y);
        ctx.lineTo(topPoints[1].x, topPoints[1].y);
        ctx.lineTo(topPoints[2].x, topPoints[2].y);
        ctx.lineTo(topPoints[3].x, topPoints[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // 2. Draw Left Side Face (shaded darker)
        ctx.fillStyle = adjustBrightness(color, -15);
        ctx.beginPath();
        ctx.moveTo(topPoints[0].x, topPoints[0].y);
        ctx.lineTo(topPoints[3].x, topPoints[3].y);
        ctx.lineTo(bottomPoints[3].x, bottomPoints[3].y);
        ctx.lineTo(bottomPoints[0].x, bottomPoints[0].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3. Draw Right Side Face (shaded even darker)
        ctx.fillStyle = adjustBrightness(color, -25);
        ctx.beginPath();
        ctx.moveTo(topPoints[2].x, topPoints[2].y);
        ctx.lineTo(topPoints[3].x, topPoints[3].y);
        ctx.lineTo(bottomPoints[3].x, bottomPoints[3].y);
        ctx.lineTo(bottomPoints[2].x, bottomPoints[2].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      // Draw stack from bottom to top (excluding current block)
      stack.forEach((block) => {
        drawIsoBlock(block.x, block.z, block.y, block.w, block.d, block.color);
      });

      // Draw falling debris parts
      fallingBlocks.forEach((debris) => {
        drawIsoBlock(debris.x, debris.z, debris.y, debris.w, debris.d, debris.color);
      });

      // Draw current moving block
      drawIsoBlock(currentBlock.x, currentBlock.z, currentBlock.y, currentBlock.w, currentBlock.d, currentBlock.color, true);

      // Helper: Adjust HEX color brightness for shading
      function adjustBrightness(hex, percent) {
        // Default to grey if var CSS variable
        if (hex.startsWith("var")) {
          return "rgba(100, 116, 139, 0.85)";
        }
        let R = parseInt(hex.substring(1, 3), 16);
        let G = parseInt(hex.substring(3, 5), 16);
        let B = parseInt(hex.substring(5, 7), 16);

        R = parseInt((R * (100 + percent)) / 100);
        G = parseInt((G * (100 + percent)) / 100);
        B = parseInt((B * (100 + percent)) / 100);

        R = R < 255 ? R : 255;
        G = G < 255 ? G : 255;
        B = B < 255 ? B : 255;

        R = R > 0 ? R : 0;
        G = G > 0 ? G : 0;
        B = B > 0 ? B : 0;

        const rHex = R.toString(16).padStart(2, "0");
        const gHex = G.toString(16).padStart(2, "0");
        const bHex = B.toString(16).padStart(2, "0");

        return `#${rHex}${gHex}${bHex}`;
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("keydown", handleKeyDown);
      canvas.removeEventListener("click", handleInput);
    };
  }, [isPlaying, gameOver]);

  // Sync highscore
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  return (
    <section id="stacker-grid" className="container" style={{ position: "relative" }}>
      <h2>Prism Stacker Simulator</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [STACK_CORE]: 3D ISOMETRIC ALIGNMENT SYSTEM. BUILD THE HIGHEST GLASS TOWER.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", fontFamily: "var(--orbitron)" }}>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem", color: "var(--text-muted)" }}>BLOCK SCORE</div>
            <div className="tech-text" style={{ fontSize: "1.5rem", fontWeight: "900" }}>{score}</div>
          </div>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem", color: "var(--text-muted)" }}>MAX RECORD</div>
            <div style={{ fontSize: "1.5rem", fontWeight: "900", color: "#ff007f" }}>{highScore}</div>
          </div>
          <div className="cyber-card" style={{ flex: 1, minWidth: "150px", textAlign: "center", padding: "1rem" }}>
            <div style={{ opacity: 0.6, fontSize: "0.8rem", color: "var(--text-muted)" }}>COMBO MULTIPLIER</div>
            <div style={{ fontSize: "1.5rem", fontWeight: "900" }}>x{combo}</div>
          </div>
        </div>

        <div style={{
          position: "relative",
          width: "100%",
          maxWidth: "750px",
          margin: "0 auto",
          border: "2px solid var(--theme-color)",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 10px 40px rgba(0,0,0,0.06)",
          backgroundColor: "#f8fafc"
        }}>
          <canvas
            ref={canvasRef}
            width={750}
            height={440}
            style={{ display: "block", width: "100%", height: "auto", cursor: "pointer" }}
          />

          {!isPlaying && (
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(248, 250, 252, 0.9)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "1.5rem"
            }}>
              {gameOver ? (
                <>
                  <h3 style={{ color: "#ff007f", fontSize: "1.8rem", fontFamily: "var(--orbitron)" }}>TOWER FALLEN</h3>
                  <p style={{ fontFamily: "var(--tech)", color: "var(--text-muted)", margin: "0.5rem 0 1.5rem" }}>
                    YOUR CRYSTAL SLABS SLIPPED. TOWER HEIGHT REACHED: {score}
                  </p>
                </>
              ) : (
                <>
                  <h3 style={{ color: "var(--theme-color)", fontSize: "2rem", fontFamily: "var(--orbitron)" }}>3D PRISM STACKER</h3>
                  <p style={{ fontFamily: "var(--tech)", color: "var(--text-muted)", margin: "0.5rem 0 1.5rem", maxWidth: "480px" }}>
                    Drop moving blocks exactly on top of the stack. Misaligned portions get sliced off! Line them up perfectly to earn combo scores.
                  </p>
                </>
              )}

              <button className="btn btn-primary" onClick={startGame}>
                {gameOver ? "REBUILD TOWER" : "INITIATE SIMULATION"}
              </button>

              <div style={{
                marginTop: "1.5rem",
                fontFamily: "var(--tech)",
                fontSize: "0.8rem",
                opacity: 0.6,
                display: "flex",
                gap: "1.5rem"
              }}>
                <div>[SPACEBAR] or [CLICK ON CANVAS] : DROP SLAB</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
