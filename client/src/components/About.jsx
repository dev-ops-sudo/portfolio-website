import React, { useRef, useEffect } from "react";
import { profile } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";

export default function About() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let angle = 0;

    const pointsCount = 20;
    const helixRadius = 32;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      angle += 0.018;

      const halfW = canvas.width / 2;
      const halfH = canvas.height / 2;

      ctx.strokeStyle = "rgba(0, 0, 0, 0.015)";
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }

      for (let i = 0; i < pointsCount; i++) {
        const theta = (i / pointsCount) * Math.PI * 3.5 + angle;
        const y = (i / pointsCount) * 140 - 70;

        const xa = Math.sin(theta) * helixRadius;
        const za = Math.cos(theta) * helixRadius;

        const xb = Math.sin(theta + Math.PI) * helixRadius;
        const zb = Math.cos(theta + Math.PI) * helixRadius;

        const dist = 110;
        const scaleA = dist / (dist - za);
        const scaleB = dist / (dist - zb);

        const screenXa = halfW + xa * scaleA;
        const screenYa = halfH + y * scaleA;

        const screenXb = halfW + xb * scaleB;
        const screenYb = halfH + y * scaleB;

        const themeColor = getComputedStyle(document.documentElement)
          .getPropertyValue("--theme-color").trim() || "#8b5cf6";

        ctx.strokeStyle = za > zb ? "rgba(0,0,0,0.04)" : `rgba(0, 0, 0, 0.12)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(screenXa, screenYa);
        ctx.lineTo(screenXb, screenYb);
        ctx.stroke();

        ctx.fillStyle = themeColor;
        ctx.shadowBlur = 5;
        ctx.shadowColor = themeColor;
        ctx.beginPath();
        ctx.arc(screenXa, screenYa, Math.max(3, scaleA * 4.2), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ff007f";
        ctx.shadowColor = "#ff007f";
        ctx.beginPath();
        ctx.arc(screenXb, screenYb, Math.max(3, scaleB * 4.2), 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section id="about" className="container">
      <h2>Calibration Diagnostics</h2>
      <p className="tech-text" style={{ marginBottom: "1.8rem" }}>
        [PORTAL_SPECS]: CALIBRATING PROFILE SYSTEMS // STAT: ENGAGED
      </p>

      <div style={{ display: "grid", gap: "2rem" }}>
        <div 
          className="cyber-card" 
          style={{ 
            maxWidth: "1000px", 
            margin: "0 auto", 
            width: "100%",
            background: "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.5) 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.8)",
            boxShadow: "var(--glass-shadow)"
          }}
        >
          <div className="card-content-3d">
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.8rem" }}>
              
              {/* Header Spec Tag */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px dashed rgba(0,0,0,0.06)",
                paddingBottom: "1rem",
                flexWrap: "wrap",
                gap: "1rem"
              }}>
                <div>
                  <h3 style={{ margin: 0, color: "var(--theme-color-dark)", fontSize: "1.2rem", fontWeight: "800" }}>
                    PROFILE COEFFICIENT SPEC
                  </h3>
                  <span style={{ fontFamily: "var(--tech)", fontSize: "0.74rem", color: "var(--text-muted)" }}>
                    DIAGNOSTIC MATRIX // EXP_ROLE: BENNETT_UNIVERSITY_2028
                  </span>
                </div>
                <div style={{
                  fontFamily: "var(--tech)",
                  fontSize: "0.76rem",
                  padding: "0.4rem 0.8rem",
                  backgroundColor: "var(--theme-color-glow)",
                  border: "1px solid var(--theme-color)",
                  borderRadius: "6px",
                  color: "var(--theme-color-dark)",
                  fontWeight: "700"
                }}>
                  [ SYSTEM: CALIBRATED ]
                </div>
              </div>

              {/* Contents */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "1.8rem"
              }}>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
                  {/* Summary Text block */}
                  <div>
                    <div style={{
                      fontFamily: "var(--tech)",
                      fontSize: "0.8rem",
                      color: "var(--theme-color)",
                      marginBottom: "0.5rem",
                      fontWeight: "700"
                    }}>
                      // BIOMETRIC SUMMARY
                    </div>
                    <p style={{ 
                      margin: 0, 
                      fontSize: "1rem", 
                      color: "var(--text-primary)", 
                      lineHeight: "1.65",
                      background: "rgba(255, 255, 255, 0.45)",
                      padding: "1.2rem",
                      borderLeft: "4px solid var(--theme-color)",
                      borderRadius: "0 8px 8px 0",
                      borderTop: "1.5px solid rgba(255,255,255,0.7)",
                      borderRight: "1.5px solid rgba(255,255,255,0.7)",
                      borderBottom: "1.5px solid rgba(255,255,255,0.7)",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.01)"
                    }}>
                      {profile.summary}
                    </p>
                  </div>

                  {/* 3D Helix Display & Stats */}
                  <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    {/* Helix Canvas */}
                    <div style={{
                      background: "rgba(255, 255, 255, 0.55)",
                      border: "1.5px solid rgba(255, 255, 255, 0.85)",
                      borderRadius: "12px",
                      padding: "0.5rem",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      boxShadow: "var(--glass-shadow)"
                    }}>
                      <canvas
                        ref={canvasRef}
                        width={200}
                        height={160}
                        style={{ width: "200px", height: "160px" }}
                      />
                    </div>

                    {/* Specifications Cards Grid - HIGHLIGHTED GAUGE LOOK */}
                    <div style={{
                      flex: 1,
                      minWidth: "250px",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: "1rem"
                    }}>
                      {/* HIGHLIGHTED Education Card in About */}
                      <div style={{ 
                        background: "rgba(255, 255, 255, 0.8)", 
                        padding: "1rem", 
                        borderRadius: "10px", 
                        border: "1.5px solid var(--theme-color)",
                        boxShadow: "0 4px 15px var(--theme-color-glow)" 
                      }}>
                        <div style={{ fontFamily: "var(--tech)", color: "var(--theme-color-dark)", fontSize: "0.72rem", marginBottom: "0.3rem", fontWeight: "700" }}>🎓 ACADEMIC LOG</div>
                        <div style={{ fontSize: "0.9rem", fontWeight: "800", color: "var(--text-primary)" }}>{profile.educationLine}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.2rem", fontFamily: "var(--sans)" }}>{profile.educationOrg}</div>
                      </div>

                      <div style={{ 
                        background: "rgba(255, 255, 255, 0.65)", 
                        padding: "1rem", 
                        borderRadius: "10px", 
                        border: "1.5px solid rgba(255, 255, 255, 0.9)",
                        boxShadow: "var(--glass-shadow)" 
                      }}>
                        <div style={{ fontFamily: "var(--tech)", color: "var(--theme-color-dark)", fontSize: "0.72rem", marginBottom: "0.3rem", fontWeight: "700" }}>🚀 INTERN ENGAGE</div>
                        <div style={{ fontSize: "0.9rem", fontWeight: "800", color: "var(--text-primary)" }}>{profile.upcomingRole}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.2rem", fontFamily: "var(--sans)" }}>{profile.upcomingOrg}</div>
                      </div>

                      <div style={{ 
                        background: "rgba(255, 255, 255, 0.65)", 
                        padding: "1rem", 
                        borderRadius: "10px", 
                        border: "1.5px solid rgba(255, 255, 255, 0.9)",
                        boxShadow: "var(--glass-shadow)" 
                      }}>
                        <div style={{ fontFamily: "var(--tech)", color: "var(--theme-color-dark)", fontSize: "0.72rem", marginBottom: "0.3rem", fontWeight: "700" }}>📍 REGION GRID</div>
                        <div style={{ fontSize: "0.9rem", fontWeight: "800", color: "var(--text-primary)" }}>{profile.location}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.2rem", fontFamily: "var(--sans)" }}>Active Coordinate</div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Card Footer */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "0.72rem",
                fontFamily: "var(--tech)",
                color: "var(--text-muted)",
                borderTop: "1px dashed rgba(0, 0, 0, 0.06)",
                paddingTop: "1rem"
              }}>
                <span>HEX_CODE: 0x5C9F10B9...</span>
                <span style={{ color: "var(--theme-color)" }}>PRISM_ENGINE: L2</span>
              </div>
              
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
