import { useEffect, useState } from "react";
import type { PublicSiteData } from "../../../types";
import ContactForm from "../components/ContactForm";

interface Props { data: PublicSiteData; }

const TRUST = ["Licensed & Insured", "Free Estimates", "Same-Day Response", "5-Star Rated"];

export default function PlumberTemplate({ data }: Props) {
  const { content, has_chatbot, slug } = data;
  const color = content.color_primary || "#1e40af";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!has_chatbot) return;
    const s = document.createElement("script");
    s.src = "/chat-widget.js";
    s.setAttribute("data-slug", slug);
    s.setAttribute("data-color", color);
    s.setAttribute("data-api", window.location.origin);
    document.body.appendChild(s);
    return () => { document.body.removeChild(s); };
  }, [has_chatbot, slug, color]);

  // Derive a darker shade for gradients
  const dark = shadeColor(color, -40);
  const light = color + "18";

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#111827", overflowX: "hidden" }}>

      {/* Sticky nav */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        backgroundColor: scrolled ? "rgba(255,255,255,0.97)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid #e5e7eb" : "1px solid transparent",
        transition: "all 0.3s ease",
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px", height: "68px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {content.logo_url
            ? <img src={content.logo_url} alt={content.business_name} style={{ height: "40px", objectFit: "contain" }} />
            : <span style={{ fontWeight: 800, fontSize: "20px", color: scrolled ? color : "white", letterSpacing: "-0.02em" }}>{content.business_name}</span>
          }
          <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
            <nav style={{ display: "flex", gap: "24px" }}>
              {[["#services", "Services"], ["#about", "About"], ["#contact", "Contact"]].map(([href, label]) => (
                <a key={href} href={href} style={{ fontSize: "14px", fontWeight: 500, color: scrolled ? "#374151" : "rgba(255,255,255,0.85)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = scrolled ? color : "white")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = scrolled ? "#374151" : "rgba(255,255,255,0.85)")}
                >{label}</a>
              ))}
            </nav>
            {content.phone && (
              <a href={`tel:${content.phone}`} style={{
                backgroundColor: color, color: "white", padding: "10px 20px",
                borderRadius: "8px", fontWeight: 700, fontSize: "14px",
                textDecoration: "none", whiteSpace: "nowrap",
              }}>
                📞 {content.phone}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        position: "relative", minHeight: "92vh",
        background: `linear-gradient(145deg, ${dark} 0%, ${color} 55%, ${color}cc 100%)`,
        display: "flex", alignItems: "center", overflow: "hidden",
      }}>
        {/* Geometric decoration */}
        <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "500px", height: "500px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "absolute", bottom: "-120px", right: "15%", width: "320px", height: "320px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.06)" }} />
        <div style={{ position: "absolute", top: "20%", right: "8%", width: "160px", height: "160px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.08)" }} />

        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "80px 24px", width: "100%", display: "grid", gridTemplateColumns: "1fr 440px", gap: "60px", alignItems: "center", position: "relative", zIndex: 1 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "999px", padding: "6px 14px", marginBottom: "24px" }}>
              <span style={{ fontSize: "12px", fontWeight: 700, color: "white", letterSpacing: "0.08em", textTransform: "uppercase" }}>⭐ Trusted Local Experts</span>
            </div>
            <h1 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 900, color: "white", lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: "20px" }}>
              {content.business_name}
            </h1>
            {content.tagline && (
              <p style={{ fontSize: "20px", color: "rgba(255,255,255,0.8)", lineHeight: 1.5, marginBottom: "36px", maxWidth: "480px" }}>
                {content.tagline}
              </p>
            )}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "48px" }}>
              <a href="#contact" style={{
                backgroundColor: "white", color, padding: "16px 32px",
                borderRadius: "10px", fontWeight: 800, fontSize: "16px",
                textDecoration: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                transition: "transform 0.15s",
              }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
              >
                Get a Free Quote →
              </a>
              {content.phone && (
                <a href={`tel:${content.phone}`} style={{
                  border: "2px solid rgba(255,255,255,0.4)", color: "white",
                  padding: "16px 28px", borderRadius: "10px", fontWeight: 700,
                  fontSize: "16px", textDecoration: "none", transition: "all 0.15s",
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor = "white"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.4)"; }}
                >
                  Call Now
                </a>
              )}
            </div>
            {/* Trust row */}
            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
              {TRUST.map((t) => (
                <span key={t} style={{ display: "flex", alignItems: "center", gap: "6px", color: "rgba(255,255,255,0.75)", fontSize: "13px", fontWeight: 500 }}>
                  <span style={{ color: "#86efac", fontSize: "14px" }}>✓</span> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Hero form */}
          <div style={{ backgroundColor: "white", borderRadius: "20px", padding: "36px", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>
            <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "4px" }}>Free Estimate</p>
            <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#111827", marginBottom: "24px", lineHeight: 1.2 }}>Get Your Quote Today</h2>
            <ContactForm slug={slug} color={color} />
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e5e7eb", borderTop: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px 24px", display: "flex", justifyContent: "center", gap: "48px", flexWrap: "wrap" }}>
          {[
            { icon: "🛡️", text: "Licensed & Insured" },
            { icon: "⚡", text: "Same-Day Service" },
            { icon: "💰", text: "Upfront Pricing" },
            { icon: "⭐", text: "5-Star Rated" },
            { icon: "🔧", text: "Expert Technicians" },
          ].map((item) => (
            <div key={item.text} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "18px" }}>{item.icon}</span>
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>{item.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      {content.services?.length > 0 && (
        <section id="services" style={{ padding: "96px 24px", backgroundColor: "white" }}>
          <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "56px" }}>
              <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "12px" }}>What We Do</p>
              <h2 style={{ fontSize: "42px", fontWeight: 900, color: "#111827", letterSpacing: "-0.02em", marginBottom: "16px" }}>Our Services</h2>
              <p style={{ fontSize: "18px", color: "#6b7280", maxWidth: "480px", margin: "0 auto" }}>Professional service with attention to every detail.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" }}>
              {content.services.map((svc, i) => (
                <div key={i} style={{
                  padding: "32px", borderRadius: "16px", border: "1px solid #f0f0f0",
                  backgroundColor: "white", boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  transition: "all 0.2s", cursor: "default",
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = color + "44"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "#f0f0f0"; }}
                >
                  <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: light, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", fontSize: "20px", fontWeight: 900, color }}>
                    {(i + 1).toString().padStart(2, "0")}
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginBottom: "10px" }}>{svc.name}</h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{svc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About */}
      {content.about && (
        <section id="about" style={{ padding: "96px 24px", backgroundColor: "#f8fafc" }}>
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "12px" }}>Our Story</p>
              <h2 style={{ fontSize: "42px", fontWeight: 900, color: "#111827", letterSpacing: "-0.02em", marginBottom: "24px", lineHeight: 1.1 }}>About {content.business_name}</h2>
              <p style={{ fontSize: "17px", color: "#4b5563", lineHeight: 1.75 }}>{content.about}</p>
              <a href="#contact" style={{
                display: "inline-block", marginTop: "32px",
                backgroundColor: color, color: "white",
                padding: "14px 28px", borderRadius: "10px",
                fontWeight: 700, textDecoration: "none", fontSize: "15px",
              }}>
                Work With Us →
              </a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {[
                { num: "500+", label: "Jobs Completed" },
                { num: "10+", label: "Years Experience" },
                { num: "5.0", label: "Star Rating" },
                { num: "24/7", label: "Emergency Service" },
              ].map((stat) => (
                <div key={stat.label} style={{
                  backgroundColor: "white", borderRadius: "16px", padding: "28px",
                  textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  border: "1px solid #f0f0f0",
                }}>
                  <div style={{ fontSize: "36px", fontWeight: 900, color, letterSpacing: "-0.02em", marginBottom: "4px" }}>{stat.num}</div>
                  <div style={{ fontSize: "13px", color: "#6b7280", fontWeight: 500 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact section */}
      <section id="contact" style={{ padding: "96px 24px", background: `linear-gradient(145deg, ${dark}, ${color})` }}>
        <div style={{ maxWidth: "640px", margin: "0 auto", textAlign: "center" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>Get In Touch</p>
          <h2 style={{ fontSize: "42px", fontWeight: 900, color: "white", letterSpacing: "-0.02em", marginBottom: "12px" }}>Ready to Get Started?</h2>
          <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.75)", marginBottom: "40px" }}>Tell us what you need and we'll get back to you within the hour.</p>
          <div style={{ backgroundColor: "white", borderRadius: "20px", padding: "40px", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>
            <ContactForm slug={slug} color={color} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: "#0f172a", padding: "48px 24px 32px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "48px", marginBottom: "40px" }}>
            <div>
              <div style={{ fontWeight: 900, fontSize: "22px", color: "white", marginBottom: "12px", letterSpacing: "-0.02em" }}>{content.business_name}</div>
              {content.tagline && <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: 1.6 }}>{content.tagline}</p>}
            </div>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#64748b", marginBottom: "16px" }}>Services</p>
              {content.services?.slice(0, 4).map((s, i) => (
                <p key={i} style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>{s.name}</p>
              ))}
            </div>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#64748b", marginBottom: "16px" }}>Contact</p>
              {content.phone && <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>📞 {content.phone}</p>}
              {content.email && <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>✉️ {content.email}</p>}
              {content.address && <p style={{ color: "#94a3b8", fontSize: "14px" }}>📍 {content.address}</p>}
            </div>
          </div>
          <div style={{ borderTop: "1px solid #1e293b", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ color: "#475569", fontSize: "13px" }}>© {new Date().getFullYear()} {content.business_name}. All rights reserved.</p>
            <p style={{ color: "#334155", fontSize: "12px" }}>Powered by ServiSend</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0xff) + amt));
  return "#" + ((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1);
}
