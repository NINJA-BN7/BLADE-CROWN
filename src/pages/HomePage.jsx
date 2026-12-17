import React from "react";
import { Link } from "react-router-dom";
import { Star, Calendar, ChevronRight } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function HomePage() {
  const { settings, barbers, services, lang, t, formatPrice, openBooking } = useApp();

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-badge">
            <Star size={14} fill="#d4af37" /> {t.heroBadge} • {settings.hours}
          </div>
          <h1>
            {t.heroTitle1} <br />
            <span>{t.heroTitle2}</span>
          </h1>
          <p className="hero-sub">{t.heroSub}</p>
          <div className="hero-btns">
            <button className="btn btn-primary" onClick={() => openBooking()}>
              <Calendar size={17} /> {t.bookNow}
            </button>
            <Link to="/services" className="btn btn-outline" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.35)" }}>
              {t.viewServices}
            </Link>
          </div>
          <div className="hero-stats">
            <div><div className="stat-val">8+</div><div className="stat-label">{t.stats.exp}</div></div>
            <div><div className="stat-val">12K+</div><div className="stat-label">{t.stats.clients}</div></div>
            <div><div className="stat-val">{barbers.length}</div><div className="stat-label">{t.stats.masters}</div></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">POPULAR</div>
            <h2 className="section-title">{t.nav.services}</h2>
          </div>
          <div className="grid-3">
            {services.slice(0, 3).map((s) => (
              <div className="card" key={s.id}>
                <div className="card-body">
                  <h3>{s.name[lang]}</h3>
                  <div className="price-tag" style={{ margin: "8px 0" }}>{formatPrice(s.price)}</div>
                  <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 16 }}>{s.desc[lang]}</p>
                  <button className="btn btn-outline btn-sm" onClick={() => openBooking(s.id)}>
                    {t.choose} <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 32 }}>
            <Link to="/services" className="btn btn-primary">
              {t.viewServices} <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
