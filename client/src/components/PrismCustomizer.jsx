import React, { useState } from "react";
import DashboardAudio from "../utils/DashboardAudio";

export default function PrismCustomizer() {
  const [activeTheme, setActiveTheme] = useState("lavender");

  const themes = [
    { id: "lavender", name: "Cosmic Lavender", color: "#8b5cf6", tag: "STND_GLASS" },
    { id: "bunny", name: "Bubbly Bunny", color: "#ff8fa3", tag: "CUTE_PINK" },
    { id: "hacker", name: "Cyber Hacker", color: "#39ff14", tag: "DARK_MONO" },
    { id: "retro", name: "Retro Sunset", color: "#ff007f", tag: "80s_SYNTH" },
  ];

  const handleThemeChange = (themeId) => {
    setActiveTheme(themeId);
    DashboardAudio.playClick();
    DashboardAudio.playGlassChime();
    
    // Set document attribute
    if (themeId === "lavender") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", themeId);
    }
  };

  return (
    <section id="prism-hub" className="container">
      <h2>Prism Calibration Portal</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [PORTAL_STATE]: STANDBY. CALIBRATE THE THEME SPECTRA TO ALTER SITE VIBES.
      </p>
      
      <div className="cyber-card" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <div className="card-content-3d">
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.1rem", fontWeight: "700", marginBottom: "1.5rem", fontFamily: "var(--heading)" }}>
                REFRACT INTERACTIVE SPECTRUM
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: "1.2rem", flexWrap: "wrap" }}>
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleThemeChange(t.id)}
                    style={{
                      background: "rgba(255, 255, 255, 0.4)",
                      backdropFilter: "blur(8px)",
                      border: activeTheme === t.id 
                        ? `2px solid ${t.color}` 
                        : "1px solid rgba(0,0,0,0.06)",
                      boxShadow: activeTheme === t.id 
                        ? `0 6px 20px ${t.color}33` 
                        : "none",
                      padding: "1.2rem 1rem",
                      borderRadius: "12px",
                      cursor: "pointer",
                      width: "145px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.6rem",
                      transition: "var(--transition)",
                    }}
                    onMouseEnter={() => DashboardAudio.playBeep()}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        backgroundColor: t.color,
                        boxShadow: `0 4px 10px ${t.color}44`,
                      }}
                    />
                    <div style={{ fontSize: "0.8rem", fontWeight: "700", fontFamily: "var(--heading)", color: "var(--text-primary)" }}>
                      {t.name}
                    </div>
                    <div style={{ fontSize: "0.6rem", fontFamily: "var(--tech)", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
                      {t.tag}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{
              borderTop: "1px dashed rgba(0, 0, 0, 0.06)",
              paddingTop: "1.5rem",
              textAlign: "center"
            }}>
              <div style={{ fontFamily: "var(--tech)", fontSize: "0.85rem", color: "var(--theme-color-dark)", fontWeight: "600" }}>
                // CALIBRATION LOGS // THEME SYSTEM CALIBRATED // ACTIVE FREQUENCY
              </div>
              <div style={{
                display: "inline-block",
                marginTop: "1rem",
                padding: "0.6rem 1.2rem",
                backgroundColor: "rgba(255,255,255,0.45)",
                border: "1px solid rgba(0,0,0,0.04)",
                borderRadius: "6px",
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                fontFamily: "var(--sans)"
              }}>
                Swapping themes dynamically re-loads global background elements, fonts, colors, and interactive 3D canvas particles.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
