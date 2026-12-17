import React, { useState } from "react";
import { useApp } from "../context/AppContext";

export default function GalleryPage() {
  const { gallery, t } = useApp();
  const [filter, setFilter] = useState("All");
  const [lightboxImg, setLightboxImg] = useState(null);

  const filtered = filter === "All" ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <section className="section" style={{ paddingTop: 120, minHeight: "85vh" }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">LOOKBOOK</div>
          <h2 className="section-title">{t.nav.gallery}</h2>
        </div>

        <div className="filter-bar">
          {["All", "Fade", "Classic", "Beard", "Crop"].map((cat) => (
            <button
              key={cat}
              className={`filter-pill ${filter === cat ? "active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid-3">
          {filtered.map((g) => (
            <div className="gallery-item" key={g.id} onClick={() => setLightboxImg(g)}>
              <img src={g.url} alt={g.title} />
              <div className="gallery-caption">
                <b>{g.title}</b>
                <span style={{ fontSize: 12, color: "#d4af37" }}>{g.category}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {lightboxImg && (
        <div className="overlay-center" onClick={() => setLightboxImg(null)}>
          <img
            src={lightboxImg.url}
            alt={lightboxImg.title}
            style={{ maxWidth: "90vw", maxHeight: "85vh", borderRadius: 12 }}
          />
        </div>
      )}
    </section>
  );
}
