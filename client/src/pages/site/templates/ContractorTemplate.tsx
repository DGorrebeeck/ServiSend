import { useEffect, useState } from "react";
import type { PublicSiteData } from "../../../types";
import ContactForm from "../components/ContactForm";

interface Props { data: PublicSiteData; }

export default function ContractorTemplate({ data }: Props) {
  const { content, has_chatbot, slug } = data;
  const color = content.color_primary || "#d97706";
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

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", backgroundColor: "#0a0a0a", color: "#f9fafb" }}>

      {/* Header */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        backgroundColor: scrolled ? "rgba(10,10,10,0.97)" : "transparent",
        backdropFilter: "blur(12px)",
        borderBottom: scrolled ? `1px solid ${color}33` : "1px solid transparent",
        transition: "all 0.3s",
      }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px", height: "72px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {content.logo_url
            ? <img src={content.logo_url} alt={content.business_name} style={{ height: "40px", objectFit: "contain" }} />
            : <span style={{ fontWeight: 900, fontSize: "22px", color: "white", letterSpacing: "-0.03em", textTransform: "uppercase" }}>{content.business_name}</span>
          }
          <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
            <nav style={{ display: "flex", gap: "28px" }}>
              {[["#services", "Services"], ["#about", "About"], ["#contact", "Contact"]].map(([href, label]) => (
                <a key={href} href={href} style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#9ca3af", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = color)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#9ca3af")}
                >{label}</a>
              ))}
            </nav>
            <a href="#contact" style={{
              backgroundColor: color, color: "#0a0a0a",
              padding: "10px 22px", borderRadius: "6px",
              fontWeight: 900, fontSize: "13px",
              textTransform: "uppercase", letterSpacing: "0.06em",
              textDecoration: "none",
            }}>
              Free Estimate
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        position: "relative", minHeight: "95vh",
        background: "linear-gradient(160deg, #0a0a0a 0%, #111827 60%, #1a0a00 100%)",
        display: "flex", alignItems: "center", overflow: "hidden",
      }}>
        {/* Accent lines */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "20%", right: "5%", width: "2px", height: "200px", background: `linear-gradient(to bottom, transparent, ${color}, transparent)`, opacity: 0.6 }} />
          <div style={{ position: "absolute", top: "40%", right: "15%", width: "2px", height: "120px", background: `linear-gradient(to bottom, transparent, ${color}88, transparent)`, opacity: 0.4 }} />
          <div style={{ position: "absolute", bottom: "10%", left: "5%", width: "300px", height: "2px", background: `linear-gradient(to right, transparent, ${color}44, transparent)` }} />
        </div>

        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "80px 24px", width: "100%", position: "relative", zIndex: 1 }}>
          {/* Tag */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: `1px solid ${color}44`, borderRadius: "4px", padding: "6px 14px", marginBottom: "32px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: color }} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: color }}>Professional Contractor</span>
          </div>

          <h1 style={{ fontSize: "clamp(40px, 7vw, 88px)", fontWeight: 900, color: "white", lineHeight: 0.95, letterSpacing: "-0.04em", marginBottom: "28px", textTransform: "uppercase" }}>
            {content.business_name}
          </h1>

          {content.tagline && (
            <p style={{ fontSize: "20px", color: "#9ca3af", lineHeight: 1.5, marginBottom: "48px", maxWidth: "560px", fontWeight: 400 }}>
              {content.tagline}
            </p>
          )}

          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "64px" }}>
            <a href="#contact" style={{
              backgroundColor: color, color: "#0a0a0a",
              padding: "18px 40px", borderRadius: "6px",
              fontWeight: 900, fontSize: "15px",
              textTransform: "uppercase", letterSpacing: "0.08em",
              textDecoration: "none", transition: "transform 0.15s",
            }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
            >
              Get Free Estimate →
            </a>
            {content.phone && (
              <a href={`tel:${content.phone}`} style={{
                border: "1px solid #374151", color: "#e5e7eb",
                padding: "18px 36px", borderRadius: "6px",
                fontWeight: 700, fontSize: "15px",
                textDecoration: "none", transition: "all 0.15s",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = color; e.currentTarget.style.color = color; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#374151"; e.currentTarget.style.color = "#e5e7eb"; }}
              >
                📞 {content.phone}
              </a>
            )}
          </div>

          {/* Stats bar */}
          <div style={{ display: "flex", gap: "48px", flexWrap: "wrap", paddingTop: "48px", borderTop: "1px solid #1f2937" }}>
            {[
              { num: "500+", label: "Projects Completed" },
              { num: "15+", label: "Years in Business" },
              { num: "100%", label: "Licensed & Insured" },
              { num: "5★", label: "Average Rating" },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontSize: "32px", fontWeight: 900, color, letterSpacing: "-0.02em" }}>{s.num}</div>
                <div style={{ fontSize: "13px", color: "#6b7280", fontWeight: 500, marginTop: "4px" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      {content.services?.length > 0 && (
        <section id="services" style={{ padding: "96px 24px", backgroundColor: "#111827" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "56px" }}>
              <div>
                <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color, marginBottom: "12px" }}>What We Build</p>
                <h2 style={{ fontSize: "42px", fontWeight: 900, color: "white", letterSpacing: "-0.03em", textTransform: "uppercase" }}>Our Services</h2>
              </div>
              <a href="#contact" style={{ color, fontSize: "14px", fontWeight: 700, textDecoration: "none", letterSpacing: "0.05em" }}>View All →</a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2px", backgroundColor: "#1f2937" }}>
              {content.services.map((svc, i) => (
                <div key={i} style={{
                  backgroundColor: "#111827", padding: "36px",
                  transition: "background-color 0.2s",
                  cursor: "default",
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1a1a2e")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#111827")}
                >
                  <div style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.12em", color, textTransform: "uppercase", marginBottom: "20px" }}>
                    {"0" + (i + 1)}
                  </div>
                  <h3 style={{ fontSize: "20px", fontWeight: 800, color: "white", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "-0.01em" }}>{svc.name}</h3>
                  <p style={{ fontSize: "14px", color: "#9ca3af", lineHeight: 1.7, margin: 0 }}>{svc.description}</p>
                  <div style={{ marginTop: "24px", width: "32px", height: "2px", backgroundColor: color }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About */}
      {content.about && (
        <section id="about" style={{ padding: "96px 24px", backgroundColor: "#0a0a0a" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color, marginBottom: "16px" }}>Who We Are</p>
              <h2 style={{ fontSize: "48px", fontWeight: 900, color: "white", letterSpacing: "-0.03em", textTransform: "uppercase", lineHeight: 1, marginBottom: "28px" }}>
                Built on <span style={{ color }}>Quality</span>
              </h2>
              <p style={{ fontSize: "17px", color: "#9ca3af", lineHeight: 1.8, marginBottom: "40px" }}>{content.about}</p>
              <a href="#contact" style={{
                display: "inline-block", backgroundColor: color, color: "#0a0a0a",
                padding: "14px 32px", borderRadius: "6px",
                fontWeight: 900, fontSize: "14px",
                textTransform: "uppercase", letterSpacing: "0.08em",
                textDecoration: "none",
              }}>
                Start Your Project →
              </a>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {["We show up on time, every time.", "Transparent pricing — no hidden fees.", "Clean jobsite guaranteed.", "Your vision, our craftsmanship."].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: "16px", alignItems: "center", padding: "24px", backgroundColor: "#111827", borderRadius: "8px", border: "1px solid #1f2937" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ color, fontWeight: 900, fontSize: "14px" }}>✓</span>
                  </div>
                  <p style={{ color: "#e5e7eb", fontSize: "15px", fontWeight: 500, margin: 0 }}>{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" style={{ padding: "96px 24px", backgroundColor: "#111827", borderTop: `2px solid ${color}` }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "start" }}>
          <div>
            <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color, marginBottom: "16px" }}>Get In Touch</p>
            <h2 style={{ fontSize: "52px", fontWeight: 900, color: "white", letterSpacing: "-0.03em", textTransform: "uppercase", lineHeight: 1, marginBottom: "24px" }}>
              Let's Build<br /><span style={{ color }}>Together</span>
            </h2>
            <p style={{ fontSize: "17px", color: "#9ca3af", lineHeight: 1.7, marginBottom: "48px" }}>
              Tell us about your project and we'll provide a detailed, honest estimate — no obligation.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {content.phone && (
                <a href={`tel:${content.phone}`} style={{ display: "flex", gap: "16px", alignItems: "center", textDecoration: "none" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "8px", backgroundColor: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>📞</div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "2px" }}>Call Us</p>
                    <p style={{ color: "white", fontSize: "16px", fontWeight: 700 }}>{content.phone}</p>
                  </div>
                </a>
              )}
              {content.email && (
                <a href={`mailto:${content.email}`} style={{ display: "flex", gap: "16px", alignItems: "center", textDecoration: "none" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "8px", backgroundColor: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>✉️</div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "2px" }}>Email Us</p>
                    <p style={{ color: "white", fontSize: "16px", fontWeight: 700 }}>{content.email}</p>
                  </div>
                </a>
              )}
              {content.address && (
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "8px", backgroundColor: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>📍</div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "2px" }}>Location</p>
                    <p style={{ color: "white", fontSize: "15px", fontWeight: 500 }}>{content.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div style={{ backgroundColor: "#0a0a0a", borderRadius: "12px", padding: "40px", border: "1px solid #1f2937" }}>
            <h3 style={{ fontSize: "20px", fontWeight: 800, color: "white", textTransform: "uppercase", letterSpacing: "-0.01em", marginBottom: "24px" }}>Request a Free Estimate</h3>
            <ContactForm slug={slug} color={color} dark />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: "#050505", borderTop: "1px solid #1a1a1a", padding: "48px 24px 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "48px", marginBottom: "40px" }}>
            <div>
              <p style={{ fontWeight: 900, fontSize: "24px", color: "white", textTransform: "uppercase", letterSpacing: "-0.02em", marginBottom: "12px" }}>{content.business_name}</p>
              {content.tagline && <p style={{ color: "#4b5563", fontSize: "14px", lineHeight: 1.6 }}>{content.tagline}</p>}
            </div>
            <div>
              <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#374151", marginBottom: "16px" }}>Services</p>
              {content.services?.slice(0, 4).map((s, i) => (
                <p key={i} style={{ color: "#4b5563", fontSize: "14px", marginBottom: "8px" }}>{s.name}</p>
              ))}
            </div>
            <div>
              <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#374151", marginBottom: "16px" }}>Contact</p>
              {content.phone && <p style={{ color: "#4b5563", fontSize: "14px", marginBottom: "8px" }}>{content.phone}</p>}
              {content.email && <p style={{ color: "#4b5563", fontSize: "14px", marginBottom: "8px" }}>{content.email}</p>}
              {content.address && <p style={{ color: "#4b5563", fontSize: "14px" }}>{content.address}</p>}
            </div>
          </div>
          <div style={{ borderTop: "1px solid #111", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ color: "#374151", fontSize: "13px" }}>© {new Date().getFullYear()} {content.business_name}.</p>
            <p style={{ color: "#1f2937", fontSize: "12px" }}>Powered by ServiSend</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
