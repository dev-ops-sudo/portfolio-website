import React, { useState } from "react";
import { skills } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";
import "./Skills.css";

function OrbitNode({ name }) {
  const [hovered, setHovered] = useState(false);

  const handleMouseEnter = () => {
    setHovered(true);
    DashboardAudio.playBeep();
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  // SVG Ellipse Path commands centered at (50, 50)
  const path1 = "M 50,50 m -38,0 a 38,14 0 1,0 76,0 a 38,14 0 1,0 -76,0";
  const path2 = "M 50,50 m -14,0 a 14,38 0 1,0 28,0 a 14,38 0 1,0 -28,0";

  return (
    <div 
      className="orbit-card"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="orbit-visual">
        <svg width="100" height="100" viewBox="0 0 100 100" style={{ overflow: "visible" }}>
          
          {/* Orbit Strand 1 (Lavender/Purple Theme) */}
          <g transform="rotate(30 50 50)">
            <path
              d={path1}
              fill="none"
              stroke={hovered ? "var(--theme-color)" : "rgba(0,0,0,0.06)"}
              strokeWidth="1.2"
              style={{ transition: "stroke 0.4s" }}
            />
            <circle r="3.2" fill="var(--theme-color)">
              <animateMotion
                key={hovered ? "fast1" : "slow1"}
                dur={hovered ? "1.5s" : "4.5s"}
                repeatCount="indefinite"
                path={path1}
              />
            </circle>
          </g>

          {/* Orbit Strand 2 (Pink Theme) */}
          <g transform="rotate(-30 50 50)">
            <path
              d={path2}
              fill="none"
              stroke={hovered ? "#ff007f" : "rgba(0,0,0,0.06)"}
              strokeWidth="1.2"
              style={{ transition: "stroke 0.4s" }}
            />
            <circle r="3.2" fill="#ff007f">
              <animateMotion
                key={hovered ? "fast2" : "slow2"}
                dur={hovered ? "1.8s" : "5.5s"}
                repeatCount="indefinite"
                path={path2}
              />
            </circle>
          </g>

          {/* Central core sphere */}
          <circle
            cx="50"
            cy="50"
            r={hovered ? "18" : "15"}
            fill={hovered ? "var(--theme-color-glow)" : "rgba(0,0,0,0.04)"}
            stroke={hovered ? "var(--theme-color)" : "rgba(0,0,0,0.15)"}
            strokeWidth="1.8"
            style={{
              transition: "all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1.4)"
            }}
          />
        </svg>

        {/* Central visual core label abbreviation */}
        <div 
          className="orbit-abbr"
          style={{
            color: hovered ? "var(--theme-color-dark)" : "var(--text-muted)",
            fontWeight: "bold",
            fontSize: "0.78rem"
          }}
        >
          {name.substring(0, 2).toUpperCase()}
        </div>
      </div>

      <div className="orbit-label" style={{ fontWeight: hovered ? "700" : "500", color: hovered ? "var(--theme-color-dark)" : "var(--text-primary)" }}>{name}</div>
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="container">
      <h2>Calibration Telemetry (Skills)</h2>
      <p className="tech-text" style={{ marginBottom: "1.8rem" }}>
        [TELEMETRY_LOGS]: GRID ACTIVE. HOVER ORBITS TO SPIN COGNITIVE NODES.
      </p>

      <div style={{ display: "grid", gap: "2.5rem" }}>
        {skills.map((group) => (
          <div key={group.category} className="skills-group" style={{ background: "rgba(255,255,255,0.4)" }}>
            <h3 style={{
              fontFamily: "var(--orbitron)",
              fontSize: "1.05rem",
              color: "var(--theme-color-dark)",
              borderBottom: "1px dashed var(--border-color)",
              paddingBottom: "0.5rem",
              marginBottom: "1.5rem"
            }}>
              // {group.category.toUpperCase()}
            </h3>
            
            <div className="skills-gauge-grid">
              {group.items.map((item) => (
                <OrbitNode key={item} name={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
