import { useState, useEffect } from "react";
import { profile } from "../data/portfolio";
import DashboardAudio from "../utils/DashboardAudio";
import "./Header.css";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  const customNavLinks = [
    { id: "portal", label: "ABOUT", href: "#about" },
    { id: "specs", label: "SKILLS", href: "#skills" },
    { id: "prism-hub", label: "THEMES", href: "#prism-hub" },
    { id: "core-builds", label: "PROJECTS", href: "#projects" },
    { id: "stack-sim", label: "GAME", href: "#stacker-grid" },
    { id: "trans-link", label: "CONTACT", href: "#contact" },
  ];

  // Track page scroll to increment XP profile levels
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = Math.min((window.scrollY / totalHeight) * 100, 100);
      setXp(Math.round(progress));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Level Up logic at 100% XP
  useEffect(() => {
    if (xp >= 100 && level === 1) {
      setLevel(2);
      DashboardAudio.playLevelUp();
    } else if (xp < 50 && level === 2) {
      setLevel(1);
    }
  }, [xp, level]);

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    DashboardAudio.setMuted(nextMuted);
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#" className="logo" onClick={() => { setOpen(false); DashboardAudio.playClick(); }}>
            <span className="tech-text" style={{ fontSize: "1.2rem", fontWeight: "800" }}>
              DEVANSH.AI
            </span>
          </a>

          {/* Sound console widgets - only click mute toggle remains */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <button
              onClick={handleMuteToggle}
              className={`audio-icon-btn ${!isMuted ? "audio-active" : ""}`}
              title={isMuted ? "Unmute UI Sound Tones" : "Mute UI Sound Tones"}
              onMouseEnter={() => DashboardAudio.playBeep()}
            >
              {isMuted ? "🔈" : "🔊"}
            </button>
          </div>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => { setOpen((v) => !v); DashboardAudio.playClick(); }}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className={`nav ${open ? "nav-open" : ""}`}>
            <ul>
              {customNavLinks.map((link) => (
                <li key={link.id}>
                  <a 
                    href={link.href} 
                    onClick={() => { setOpen(false); DashboardAudio.playClick(); }}
                    onMouseEnter={() => DashboardAudio.playBeep()}
                    className="glitch-hover"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            
            <a
              href={profile.resume}
              className="btn btn-outline nav-resume"
              download="Devansh_Mishra_Resume.pdf"
              onClick={() => { setOpen(false); DashboardAudio.playClick(); }}
              onMouseEnter={() => DashboardAudio.playBeep()}
              style={{ padding: "0.5rem 1rem", fontSize: "0.78rem" }}
            >
              RESUME
            </a>
          </nav>
        </div>
      </header>

      {/* Global XP Leveling Tracker Header */}
      <div className="xp-level-container">
        <div className="xp-level-bar" style={{ width: `${xp}%` }} />
        <div style={{
          position: "absolute",
          top: "6px",
          right: "20px",
          fontFamily: "var(--tech)",
          fontSize: "0.68rem",
          color: "var(--text-muted)",
          backgroundColor: "rgba(255,255,255,0.78)",
          backdropFilter: "blur(4px)",
          padding: "2px 8px",
          borderRadius: "4px",
          border: "1px solid rgba(0,0,0,0.05)",
          zIndex: 100
        }}>
          XP: {xp}% | LVL {level}
        </div>
      </div>
    </>
  );
}
