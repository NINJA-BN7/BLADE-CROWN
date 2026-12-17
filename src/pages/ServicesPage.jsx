import React, { useState } from "react";
import { Clock, ChevronRight } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ServicesPage() {
  const { services, lang, t, formatPrice, openBooking } = useApp();
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? services : services.filter((s) => s.category === filter);

  return (
    <section className="section" style={{ paddingTop: 120, minHeight: "85vh" }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">PRICE LIST</div>
          <h2 className="section-title">{t.nav.services}</h2>
        </div>

        <div className="filter-bar">
          {["all", "haircuts", "beard", "combo", "care"].map((cat) => (
            <button
              key={cat}
              className={`filter-pill ${filter === cat ? "active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {t.cats[cat]}
            </button>
          ))}
        </div>

        <div className="grid-2">
          {filtered.map((s) => (
            <div className="card" key={s.id}>
              <div className="card-body">
                <div className="service-top">
                  <h3>{s.name[lang]}</h3>
                  <span className="price-tag">{formatPrice(s.price)}</span>
                </div>
                <div className="meta-row"><Clock size={14} /> {s.duration} {t.min}</div>
                <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 18 }}>
                  {s.desc[lang]}
                </p>
                <button className="btn btn-outline btn-sm" onClick={() => openBooking(s.id)}>
                  {t.choose} <ChevronRight size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
