import React, { useState } from "react";
import { Star, MapPin, Clock, Phone } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ContactsPage() {
  const { reviews, setReviews, settings, lang, t, openBooking, sendTelegram, showToast } = useApp();
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ author: "", rating: 5, text: "" });

  const approvedReviews = reviews.filter((r) => r.approved);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.author || !reviewForm.text) return;
    const item = {
      id: "r" + Date.now(),
      author: reviewForm.author,
      rating: Number(reviewForm.rating),
      text: reviewForm.text,
      date: new Date().toISOString().split("T")[0],
      approved: false,
    };
    setReviews((prev) => [item, ...prev]);
    await sendTelegram(`⭐ <b>НОВЫЙ ОТЗЫВ (на модерацию)</b>\n👤 ${item.author} (${item.rating}/5)\n💬 ${item.text}`);
    setReviewModal(false);
    setReviewForm({ author: "", rating: 5, text: "" });
    showToast("Спасибо! Отзыв отправлен на модерацию.");
  };

  return (
    <div style={{ paddingTop: 120, minHeight: "85vh" }}>
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">LOCATION</div>
            <h2 className="section-title">{t.nav.contacts}</h2>
          </div>
          <div className="contact-grid">
            <div className="card">
              <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", gap: 12 }}>
                  <MapPin color="var(--accent)" />
                  <div><b>Адрес</b><div style={{ color: "var(--text-secondary)" }}>{settings.address[lang]}</div></div>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <Clock color="var(--accent)" />
                  <div><b>График работы</b><div style={{ color: "var(--text-secondary)" }}>{settings.hours}</div></div>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <Phone color="var(--accent)" />
                  <div><b>Телефон</b><div style={{ color: "var(--text-secondary)" }}>{settings.phone}</div></div>
                </div>
                <button className="btn btn-primary" onClick={() => openBooking()}>{t.bookNow}</button>
              </div>
            </div>
            <iframe
              title="Map"
              className="map-frame"
              src="https://www.openstreetmap.org/export/embed.html?bbox=69.265%2C41.305%2C69.295%2C41.325&layer=mapnik"
            />
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">REVIEWS</div>
            <h2 className="section-title">{t.reviewsTitle}</h2>
            <button className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={() => setReviewModal(true)}>
              {t.leaveReview}
            </button>
          </div>
          <div className="grid-3">
            {approvedReviews.map((r) => (
              <div className="card" key={r.id}>
                <div className="card-body">
                  <div style={{ display: "flex", gap: 3, marginBottom: 10 }}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={15} fill="#fbbf24" color="#fbbf24" />
                    ))}
                  </div>
                  <p style={{ fontSize: 14, marginBottom: 14 }}>"{r.text}"</p>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", justifyContent: "space-between" }}>
                    <b>{r.author}</b>
                    <span>{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {reviewModal && (
        <div className="overlay-center" onClick={() => setReviewModal(false)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleReviewSubmit}>
            <h3 style={{ marginBottom: 16 }}>{t.leaveReview}</h3>
            <div className="form-group">
              <label>{t.yourName}</label>
              <input className="input" required value={reviewForm.author} onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Оценка (1-5)</label>
              <select className="select" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                <option value={5}>★★★★★ (5)</option>
                <option value={4}>★★★★ (4)</option>
                <option value={3}>★★★ (3)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Отзыв</label>
              <textarea className="textarea" rows={3} required value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>{t.send}</button>
          </form>
        </div>
      )}
    </div>
  );
}
