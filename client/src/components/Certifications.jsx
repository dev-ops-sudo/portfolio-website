import React from "react";
import { certifications, achievements } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";

export default function Certifications() {
  return (
    <section id="certifications" className="container">
      <h2>Milestones & Certifications</h2>
      <p className="tech-text" style={{ marginBottom: "2rem" }}>
        [MILESTONE_LOGS]: CHRONO TRACKING COMPLETED LAPS AND ACCREDITATIONS.
      </p>

      <div className="grid-2">
        {/* Certifications Card */}
        <div 
          className="cyber-card"
          onMouseEnter={() => DashboardAudio.playBeep()}
        >
          <div className="card-content-3d">
            <h3 style={{ borderBottom: "1px dashed var(--border-color)", paddingBottom: "0.5rem", color: "var(--theme-color)" }}>
              // ACCREDITATIONS
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 0 0", fontFamily: "var(--tech)" }}>
              {certifications.map((c) => (
                <li 
                  key={c}
                  style={{
                    padding: "0.6rem 0",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    fontSize: "0.92rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem"
                  }}
                >
                  <span style={{ color: "var(--theme-color)" }}>⚡</span> {c}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Achievements Card */}
        <div 
          className="cyber-card"
          onMouseEnter={() => DashboardAudio.playBeep()}
        >
          <div className="card-content-3d">
            <h3 style={{ borderBottom: "1px dashed var(--border-color)", paddingBottom: "0.5rem", color: "var(--theme-color)" }}>
              // DRIVER_ACHIEVEMENTS
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 0 0", fontFamily: "var(--tech)" }}>
              {achievements.map((a) => (
                <li 
                  key={a}
                  style={{
                    padding: "0.6rem 0",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    fontSize: "0.92rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem"
                  }}
                >
                  <span style={{ color: "#ff007f" }}>🏆</span> {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
