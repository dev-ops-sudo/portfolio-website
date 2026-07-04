import React, { useState, useEffect } from "react";
import DashboardAudio from "../utils/DashboardAudio";

export default function GarageCustomizer() {
  const [activeTheme, setActiveTheme] = useState("cyan");

  const themes = [
    { id: "cyan", name: "Electric Cyan", color: "#00f0ff", label: "STOCK R-SPEC" },
    { id: "pink", name: "Synthwave Pink", color: "#ff007f", label: "HYPER BOOST" },
    { id: "green", name: "Acid Green", color: "#39ff14", label: "TOXIC NITROUS" },
    { id: "amber", name: "Hot Amber", color: "#ffaa00", label: "CARBON FLARE" },
  ];

  const handleThemeChange = (themeId) => {
    setActiveTheme(themeId);
    DashboardAudio.playClick();
    DashboardAudio.playRev(0.8);
    document.documentElement.setAttribute("data-theme", themeId);
  };

  return (
    <section id="garage" className="container">
      <h2>The Tuning Garage</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [SYSTEM_STATUS]: GARAGE ONLINE. ADJUST CAR COLOR SPECS AND NEON CONTROLS.
      </p>
      
      <div className="cyber-card" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <div className="card-content-3d">
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.2rem", fontWeight: "700", marginBottom: "1rem", fontFamily: "var(--orbitron)" }}>
                SELECT ACTIVE PAINT & DASHBOARD LED
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
                {themes.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeChange(theme.id)}
                    style={{
                      background: "var(--bg-elevated)",
                      border: activeTheme === theme.id 
                        ? `2px solid ${theme.color}` 
                        : "1px solid rgba(255,255,255,0.08)",
                      boxShadow: activeTheme === theme.id 
                        ? `0 0 15px ${theme.color}66` 
                        : "none",
                      padding: "1rem",
                      borderRadius: "8px",
                      cursor: "pointer",
                      width: "140px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.5rem",
                      transition: "var(--transition)",
                    }}
                    onMouseEnter={() => DashboardAudio.playBeep()}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        backgroundColor: theme.color,
                        boxShadow: `0 0 10px ${theme.color}`,
                      }}
                    />
                    <div style={{ fontSize: "0.75rem", fontWeight: "bold", fontFamily: "var(--orbitron)" }}>
                      {theme.name}
                    </div>
                    <div style={{ fontSize: "0.6rem", fontFamily: "var(--tech)", opacity: 0.6 }}>
                      {theme.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{
              borderTop: "1px solid rgba(255,255,255,0.08)",
              paddingTop: "1.5rem",
              textAlign: "center"
            }}>
              <div style={{ fontFamily: "var(--tech)", fontSize: "0.9rem", color: "var(--theme-color)" }}>
                [TELEMETRY LOGS] ACTIVE PALETTE CONFIGURATION: {activeTheme.toUpperCase()} // STATUS: OPTIMIZED
              </div>
              <div style={{
                display: "inline-block",
                marginTop: "1rem",
                padding: "0.5rem 1rem",
                backgroundColor: "rgba(0,0,0,0.3)",
                border: "1px solid var(--border-color)",
                borderRadius: "4px",
                fontSize: "0.8rem",
                fontFamily: "var(--tech)"
              }}>
                SPEEDOMETERS, GAUGE CLUSTERS, NEON HIGHWAYS, AND LASERS INSTANTLY SWAP TO PAINT CHOICE.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
