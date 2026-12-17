import React from "react";
import { Star } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function BarbersPage() {
  const { barbers, lang, t, openBooking } = useApp();

  return (
    <section className="section" style={{ paddingTop: 120, minHeight: "85vh" }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">TEAM</div>
          <h2 className="section-title">{t.nav.barbers}</h2>
        </div>

        <div className="grid-4">
          {barbers.filter((b) => b.active).map((b) => (
            <div className="card" key={b.id}>
              <div className="card-img-wrap">
                <img src={b.photo} alt={b.name} />
                <span className="badge-overlay">{b.rank}</span>
                <span className="rating-overlay"><Star size={12} fill="#fbbf24" /> {b.rating}</span>
              </div>
              <div className="card-body">
                <h3>{b.name}</h3>
                <div className="meta-row" style={{ marginTop: 6 }}>{b.experience} {t.expYears}</div>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
                  {b.specialty[lang]}
                </p>
                <button className="btn btn-primary btn-sm" style={{ width: "100%" }} onClick={() => openBooking(null, b.id)}>
                  {t.bookBarber}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
