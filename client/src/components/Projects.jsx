import React, { useRef, useEffect } from "react";
import { projects } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";
import "./Projects.css";

function TorusCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let angleX = 0.5;
    let angleY = 0.5;

    // Torus coordinates
    const R = 28; // Major radius
    const r = 10; // Minor radius

    const stepsU = 10; // Major circle divisions
    const stepsV = 16; // Minor circle divisions

    // Build grid vertices
    const vertices = [];
    for (let i = 0; i < stepsU; i++) {
      const u = (i / stepsU) * Math.PI * 2;
      for (let j = 0; j < stepsV; j++) {
        const v = (j / stepsV) * Math.PI * 2;
        
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const y = (R + r * Math.cos(v)) * Math.sin(u);
        const z = r * Math.sin(v);
        
        vertices.push({ x, y, z });
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Spin speed increases on card hover
      angleX += active ? 0.025 : 0.01;
      angleY += active ? 0.035 : 0.015;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // Project vertices to 2D
      const projected = vertices.map((p) => {
        // Rotate X
        let y1 = p.y * cosX - p.z * sinX;
        let z1 = p.y * sinX + p.z * cosX;
        
        // Rotate Y
        let x2 = p.x * cosY - z1 * sinY;
        let z2 = p.x * sinY + z1 * cosY;

        // Perspective
        const dist = 100;
        const depth = 1 / (dist - z2);
        const px = canvas.width / 2 + x2 * depth * canvas.width * 1.2;
        const py = canvas.height / 2 - y1 * depth * canvas.height * 1.2;

        return { x: px, y: py };
      });

      // Get theme colors
      const themeColor = getComputedStyle(document.documentElement)
        .getPropertyValue("--theme-color").trim() || "#8b5cf6";

      ctx.strokeStyle = active ? "#ff007f" : themeColor;
      ctx.lineWidth = 1.0;
      ctx.shadowBlur = active ? 8 : 2;
      ctx.shadowColor = active ? "#ff007f" : themeColor;

      // Draw horizontal bands
      for (let i = 0; i < stepsU; i++) {
        ctx.beginPath();
        for (let j = 0; j <= stepsV; j++) {
          const idx = i * stepsV + (j % stepsV);
          const pt = projected[idx];
          if (j === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      // Draw vertical crossbars
      for (let j = 0; j < stepsV; j++) {
        ctx.beginPath();
        for (let i = 0; i <= stepsU; i++) {
          const idx = (i % stepsU) * stepsV + j;
          const pt = projected[idx];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      width={180}
      height={110}
      style={{ width: "180px", height: "110px" }}
    />
  );
}

function ProjectCard({ project }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = React.useState(false);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    const tiltX = (yc - y) / 12;
    const tiltY = (x - xc) / 15;

    card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    card.style.boxShadow = `0 15px 35px var(--theme-color-glow)`;
  };

  const handleMouseLeave = () => {
    setHovered(false);
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    card.style.boxShadow = `var(--glass-shadow)`;
  };

  const handleMouseEnter = () => {
    setHovered(true);
    DashboardAudio.playBeep();
  };

  return (
    <article 
      ref={cardRef} 
      className="cyber-card project-card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{ background: "rgba(255,255,255,0.45)" }}
    >
      <div className="card-content-3d">
        {/* Schematic header */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontFamily: "var(--tech)", fontSize: "0.75rem", opacity: 0.6 }}>
          <span>SPECS: CALIBRATED</span>
          <span>SYSTEM: OPTIMAL</span>
        </div>

        {/* 3D Torus Canvas Drawing */}
        <div className="blueprint-visual" style={{ background: "rgba(255,255,255,0.4)" }}>
          <TorusCanvas active={hovered} />
        </div>

        <div className="project-tags" style={{ margin: "1rem 0" }}>
          <span className="badge badge-accent">{project.tag}</span>
          <span className="badge">{project.stack}</span>
        </div>

        <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-primary)", fontSize: "1.2rem" }}>
          {project.name.toUpperCase()}
        </h3>
        
        <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginBottom: "1rem", minHeight: "65px" }}>
          {project.description}
        </p>

        <div style={{
          borderTop: "1px dashed rgba(0, 0, 0, 0.08)",
          paddingTop: "0.8rem",
          marginBottom: "1rem"
        }}>
          <div style={{ fontFamily: "var(--tech)", fontSize: "0.75rem", color: "var(--theme-color-dark)", marginBottom: "0.3rem", fontWeight: "bold" }}>
            // BENCHMARKS
          </div>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.82rem", color: "var(--text-primary)" }}>
            {project.highlights.map((h) => (
              <li key={h} style={{ marginBottom: "0.2rem" }}>{h}</li>
            ))}
          </ul>
        </div>

        {(project.links.demo || project.links.repo) && (
          <div style={{
            display: "flex",
            gap: "1rem",
            borderTop: "1px solid rgba(0, 0, 0, 0.06)",
            paddingTop: "0.8rem",
            fontSize: "0.8rem",
            fontFamily: "var(--orbitron)"
          }}>
            {project.links.demo && (
              <a 
                href={project.links.demo} 
                target="_blank" 
                rel="noreferrer" 
                style={{ color: "var(--theme-color-dark)", fontWeight: "bold" }}
                onClick={() => DashboardAudio.playClick()}
              >
                [ EXPLORE_DEPLOY ]
              </a>
            )}
            {project.links.repo && (
              <a 
                href={project.links.repo} 
                target="_blank" 
                rel="noreferrer" 
                style={{ color: "var(--text-muted)" }}
                onClick={() => DashboardAudio.playClick()}
              >
                [ REPO_CODE ]
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="container">
      <h2>Refraction Core Blueprints (Projects)</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [DEPLOYMENT_BLUEPRINTS]: DYNAMICS SPECS AND BLUEPRINTS FOR PORTAL PLATFORMS.
      </p>

      <div className="projects-grid">
        <ProjectCard project={projects[0]} />
        <ProjectCard project={projects[1]} />
      </div>
    </section>
  );
}
