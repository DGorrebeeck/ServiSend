import { useEffect, useState } from "react";
import type { PublicSiteData } from "../../../types";
import ContactForm from "../components/ContactForm";

interface Props { data: PublicSiteData; }

export default function CleanerTemplate({ data }: Props) {
  const { content, has_chatbot, slug } = data;
  const color = content.color_primary || "#059669";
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

  const light = color + "15";
  const mid = color + "30";

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#111827" }}>

      {/* Sticky header */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        backgroundColor: scrolled ? "rgba(255,255,255,0.97)" : "white",
        backdropFilter: "blur(12px)",
        boxShadow: scrolled ? "0 1px 24px rgba(0,0,0,0.08)" : "none",
        borderBottom: "1px solid #f0fdf4",
        transition: "box-shadow 0.3s",
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px", height: "72px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {content.logo_url
            ? <img src={content.logo_url} alt={content.business_name} style={{ height: "40px", objectFit: "contain" }} />
            : <span style={{ fontWeight: 900, fontSize: "22px", color, letterSpacing: "-0.03em" }}>{content.business_name}</span>
          }
          <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
            <nav style={{ display: "flex", gap: "24px" }}>
              {[["#services", "Services"], ["#about", "About Us"], ["#contact", "Contact"]].map(([href, label]) => (
                <a key={href} href={href} style={{ fontSize: "14px", fontWeight: 500, color: "#6b7280", textDecoration: "none" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = color)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#6b7280")}
                >{label}</a>
              ))}
            </nav>
            <a href="#contact" style={{
              backgroundColor: color, color: "white",
              padding: "10px 22px", borderRadius: "999px",
              fontWeight: 700, fontSize: "14px", textDecoration: "none",
              boxShadow: `0 4px 14px ${color}44`,
            }}>
              Book Now
            </a>
          </div>
        </div>
      </header>

      {/* Hero — bright split */}
      <section style={{ backgroundColor: "#f0fdf4", padding: "80px 24px 0" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 440px", gap: "64px", alignItems: "center", paddingBottom: "80px" }}>
          <div>
            {/* Badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: mid, borderRadius: "999px", padding: "6px 14px", marginBottom: "24px" }}>
              <span style={{ fontSize: "12px", fontWeight: 700, color, letterSpacing: "0.06em", textTransform: "uppercase" }}>✨ Professional Cleaning</span>
            </div>
            <h1 style={{ fontSize: "clamp(36px, 5vw, 60px)", fontWeight: 900, color: "#0f172a", lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: "20px" }}>
              {content.business_name}
            </h1>
            {content.tagline && (
              <p style={{ fontSize: "19px", color: "#475569", lineHeight: 1.6, marginBottom: "36px", maxWidth: "440px" }}>
                {content.tagline}
              </p>
            )}
            {/* Mini trust badges */}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "36px" }}>
              {["Licensed & Insured", "Eco-Friendly Products", "Satisfaction Guarantee"].map((t) => (
                <span key={t} style={{ display: "flex", alignItems: "center", gap: "5px", backgroundColor: "white", borderRadius: "999px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, color: "#374151", border: "1px solid #e2e8f0" }}>
                  <span style={{ color }}>✓</span> {t}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <a href="#contact" style={{
                backgroundColor: color, color: "white",
                padding: "16px 32px", borderRadius: "999px",
                fontWeight: 800, fontSize: "16px", textDecoration: "none",
                boxShadow: `0 8px 24px ${color}44`,
                transition: "transform 0.15s",
              }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
              >
                Book a Cleaning →
              </a>
              {content.phone && (
                <a href={`tel:${content.phone}`} style={{
                  color, padding: "16px 28px", borderRadius: "999px",
                  fontWeight: 700, fontSize: "16px", textDecoration: "none",
                  border: `2px solid ${color}44`, backgroundColor: "white",
                }}>
                  {content.phone}
                </a>
              )}
            </div>
          </div>

          {/* Card form */}
          <div style={{ backgroundColor: "white", borderRadius: "24px", padding: "36px", boxShadow: "0 20px 60px rgba(0,0,0,0.1)", border: `1px solid ${mid}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: color }} />
              <p style={{ fontSize: "13px", fontWeight: 700, color, textTransform: "uppercase", letterSpacing: "0.08em" }}>Quick Booking</p>
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", marginBottom: "24px" }}>Schedule Your Cleaning</h3>
            <ContactForm slug={slug} color={color} />
          </div>
        </div>

        {/* Bottom wave */}
        <svg viewBox="0 0 1440 60" style={{ display: "block", marginBottom: "-2px" }} preserveAspectRatio="none">
          <path fill="white" d="M0,32L80,26.7C160,21,320,11,480,16C640,21,800,43,960,48C1120,53,1280,43,1360,37.3L1440,32L1440,60L0,60Z" />
        </svg>
      </section>

      {/* Services */}
      {content.services?.length > 0 && (
        <section id="services" style={{ padding: "96px 24px", backgroundColor: "white" }}>
          <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "56px" }}>
              <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "12px" }}>What We Offer</p>
              <h2 style={{ fontSize: "42px", fontWeight: 900, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "16px" }}>Our Cleaning Services</h2>
              <p style={{ fontSize: "17px", color: "#6b7280", maxWidth: "440px", margin: "0 auto" }}>Every space cleaned to perfection, every time.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
              {content.services.map((svc, i) => (
                <div key={i} style={{
                  padding: "28px", borderRadius: "20px",
                  backgroundColor: i % 2 === 0 ? light : "white",
                  border: `1px solid ${i % 2 === 0 ? mid : "#f0f0f0"}`,
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.08)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ width: "44px", height: "44px", borderRadius: "12px", backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 900, fontSize: "16px", marginBottom: "16px" }}>
                    {svc.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 style={{ fontWeight: 800, fontSize: "17px", color: "#0f172a", marginBottom: "8px" }}>{svc.name}</h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{svc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why us */}
      <section style={{ padding: "96px 24px", backgroundColor: "#f0fdf4" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", textAlign: "center" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "12px" }}>Why Choose Us</p>
          <h2 style={{ fontSize: "42px", fontWeight: 900, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "56px" }}>The Clean Difference</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "32px" }}>
            {[
              { icon: "🌿", title: "Eco-Friendly", desc: "Safe products for your family and pets" },
              { icon: "🔐", title: "Fully Insured", desc: "Licensed, bonded & fully insured team" },
              { icon: "⏰", title: "On-Time Always", desc: "We respect your schedule, every time" },
              { icon: "💯", title: "Guaranteed", desc: "Not happy? We'll re-clean for free" },
            ].map((item) => (
              <div key={item.title} style={{ backgroundColor: "white", borderRadius: "20px", padding: "32px 24px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: "36px", marginBottom: "16px" }}>{item.icon}</div>
                <h3 style={{ fontWeight: 800, fontSize: "16px", color: "#0f172a", marginBottom: "8px" }}>{item.title}</h3>
                <p style={{ fontSize: "14px", color: "#6b7280", lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      {content.about && (
        <section id="about" style={{ padding: "96px 24px", backgroundColor: "white" }}>
          <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
            <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color, marginBottom: "12px" }}>Our Story</p>
            <h2 style={{ fontSize: "42px", fontWeight: 900, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "24px" }}>About {content.business_name}</h2>
            <p style={{ fontSize: "18px", color: "#4b5563", lineHeight: 1.8 }}>{content.about}</p>
          </div>
        </section>
      )}

      {/* CTA / Contact */}
      <section id="contact" style={{ padding: "96px 24px", background: `linear-gradient(135deg, ${color} 0%, ${shadeColor(color, -30)} 100%)`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-100px", right: "-100px", width: "400px", height: "400px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.06)" }} />
        <div style={{ maxWidth: "620px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "42px", fontWeight: 900, color: "white", letterSpacing: "-0.02em", marginBottom: "12px" }}>Ready for a Spotless Home?</h2>
          <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.8)", marginBottom: "40px" }}>Book in under 2 minutes. We respond same day.</p>
          <div style={{ backgroundColor: "white", borderRadius: "24px", padding: "40px", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>
            <ContactForm slug={slug} color={color} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: "#064e3b", padding: "56px 24px 32px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "48px", marginBottom: "40px" }}>
            <div>
              <p style={{ fontWeight: 900, fontSize: "24px", color: "white", marginBottom: "12px" }}>{content.business_name}</p>
              {content.tagline && <p style={{ color: "#6ee7b7", fontSize: "15px", lineHeight: 1.6 }}>{content.tagline}</p>}
            </div>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#34d399", marginBottom: "16px" }}>Services</p>
              {content.services?.slice(0, 4).map((s, i) => (
                <p key={i} style={{ color: "#a7f3d0", fontSize: "14px", marginBottom: "8px" }}>{s.name}</p>
              ))}
            </div>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#34d399", marginBottom: "16px" }}>Contact</p>
              {content.phone && <p style={{ color: "#a7f3d0", fontSize: "14px", marginBottom: "8px" }}>📞 {content.phone}</p>}
              {content.email && <p style={{ color: "#a7f3d0", fontSize: "14px", marginBottom: "8px" }}>✉️ {content.email}</p>}
              {content.address && <p style={{ color: "#a7f3d0", fontSize: "14px" }}>📍 {content.address}</p>}
            </div>
          </div>
          <div style={{ borderTop: "1px solid #065f46", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ color: "#6ee7b7", fontSize: "13px" }}>© {new Date().getFullYear()} {content.business_name}. All rights reserved.</p>
            <p style={{ color: "#34d399", fontSize: "12px" }}>Powered by ServiSend</p>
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
