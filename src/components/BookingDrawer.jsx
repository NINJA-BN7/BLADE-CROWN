import React, { useState, useEffect, useMemo } from "react";
import { X, Check, ChevronRight, ChevronLeft, CheckCircle, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import { TIME_SLOTS } from "../data/initialData";

export default function BookingDrawer() {
  const {
    drawerOpen, setDrawerOpen, preSelectedService, preSelectedBarber,
    services, barbers, promos, bookings, setBookings, settings,
    lang, t, formatPrice, sendTelegram, toast, showToast,
  } = useApp();

  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedBarber, setSelectedBarber] = useState("any");
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split("T")[0]);
  const [bookingTime, setBookingTime] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientComment, setClientComment] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [sendingTg, setSendingTg] = useState(false);

  useEffect(() => {
    if (drawerOpen) {
      setStep(1);
      setSelectedServices(preSelectedService ? [preSelectedService] : []);
      setSelectedBarber(preSelectedBarber || "any");
      setBookingTime("");
      setPromoInput("");
      setAppliedPromo(null);
    }
  }, [drawerOpen, preSelectedService, preSelectedBarber]);

  const toggleService = (id) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedServiceObjs = services.filter((s) => selectedServices.includes(s.id));
  const subtotal = selectedServiceObjs.reduce((sum, s) => sum + Number(s.price), 0);
  const totalDuration = selectedServiceObjs.reduce((sum, s) => sum + Number(s.duration), 0);
  const discountAmount = appliedPromo ? Math.round((subtotal * appliedPromo.discount) / 100) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const busySlots = useMemo(() => {
    return bookings
      .filter(
        (b) =>
          b.date === bookingDate &&
          b.status !== "cancelled" &&
          (selectedBarber === "any" || b.barberId === selectedBarber)
      )
      .map((b) => b.time);
  }, [bookings, bookingDate, selectedBarber]);

  const handleApplyPromo = () => {
    const found = promos.find(
      (p) => p.active && p.code.toUpperCase() === promoInput.trim().toUpperCase()
    );
    if (found) {
      setAppliedPromo(found);
      showToast(`Промокод ${found.code} (−${found.discount}%) применён!`);
    } else {
      setAppliedPromo(null);
      showToast("Промокод не найден или неактивен", "error");
    }
  };

  const handleConfirm = async () => {
    if (!clientName.trim() || !clientPhone.trim()) {
      showToast("Заполните имя и телефон", "error");
      return;
    }
    setSendingTg(true);
    const barberObj = barbers.find((b) => b.id === selectedBarber);
    const barberName = barberObj ? barberObj.name : t.booking.anyBarber;
    const serviceNames = selectedServiceObjs.map((s) => s.name[lang]).join(", ");

    const newBooking = {
      id: "bk" + Date.now().toString().slice(-5),
      clientName: clientName.trim(),
      phone: clientPhone.trim(),
      serviceIds: selectedServices,
      serviceNames,
      barberId: selectedBarber,
      barberName,
      date: bookingDate,
      time: bookingTime,
      promoCode: appliedPromo ? appliedPromo.code : "",
      total: finalTotal,
      comment: clientComment.trim(),
      status: "new",
    };

    setBookings((prev) => [newBooking, ...prev]);

    const msg =
      `💈 <b>НОВАЯ ЗАПИСЬ — ${settings.brandName}</b>\n\n` +
      `👤 <b>Клиент:</b> ${newBooking.clientName}\n` +
      `📞 <b>Телефон:</b> ${newBooking.phone}\n` +
      `✂️ <b>Услуги:</b> ${serviceNames}\n` +
      `🧔 <b>Мастер:</b> ${barberName}\n` +
      `📅 <b>Дата и время:</b> ${bookingDate} в ${bookingTime}\n` +
      `🏷 <b>Промокод:</b> ${newBooking.promoCode || "—"}\n` +
      `💰 <b>Итого:</b> ${finalTotal.toLocaleString("ru-RU")} сум\n` +
      `💬 <b>Комментарий:</b> ${newBooking.comment || "—"}`;

    const ok = await sendTelegram(msg);
    setSendingTg(false);
    setStep(5);
    showToast(ok ? "Запись сохранена и отправлена в Telegram!" : "Запись сохранена локально");
  };

  return (
    <>
      {drawerOpen && (
        <div className="overlay" onClick={() => setDrawerOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>{t.booking.title}</h3>
              <button className="icon-btn" onClick={() => setDrawerOpen(false)}><X size={18} /></button>
            </div>

            <div className="drawer-body">
              {step === 1 && (
                <div>
                  <h4 style={{ marginBottom: 14, color: "var(--accent)" }}>{t.booking.step1}</h4>
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className={`select-item ${selectedServices.includes(s.id) ? "selected" : ""}`}
                      onClick={() => toggleService(s.id)}
                    >
                      <div>
                        <b>{s.name[lang]}</b>
                        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.duration} {t.min}</div>
                      </div>
                      <div style={{ color: "var(--accent)", fontWeight: 700 }}>{formatPrice(s.price)}</div>
                    </div>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div>
                  <h4 style={{ marginBottom: 14, color: "var(--accent)" }}>{t.booking.step2}</h4>
                  <div className={`select-item ${selectedBarber === "any" ? "selected" : ""}`} onClick={() => setSelectedBarber("any")}>
                    <b>{t.booking.anyBarber}</b>
                    {selectedBarber === "any" && <Check color="var(--accent)" />}
                  </div>
                  {barbers.filter((b) => b.active).map((b) => (
                    <div key={b.id} className={`select-item ${selectedBarber === b.id ? "selected" : ""}`} onClick={() => setSelectedBarber(b.id)}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img src={b.photo} alt={b.name} style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }} />
                        <div>
                          <b>{b.name}</b>
                          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{b.rank} • ★ {b.rating}</div>
                        </div>
                      </div>
                      {selectedBarber === b.id && <Check color="var(--accent)" />}
                    </div>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div>
                  <h4 style={{ marginBottom: 14, color: "var(--accent)" }}>{t.booking.step3}</h4>
                  <div className="form-group">
                    <label>Дата</label>
                    <input
                      type="date"
                      className="input"
                      value={bookingDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => { setBookingDate(e.target.value); setBookingTime(""); }}
                    />
                  </div>
                  <div className="slot-grid">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        disabled={busySlots.includes(slot)}
                        className={`slot-btn ${bookingTime === slot ? "selected" : ""}`}
                        onClick={() => setBookingTime(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h4 style={{ marginBottom: 14, color: "var(--accent)" }}>{t.booking.step4}</h4>
                  <div className="form-group">
                    <label>{t.yourName}</label>
                    <input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Иван" />
                  </div>
                  <div className="form-group">
                    <label>{t.yourPhone}</label>
                    <input className="input" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="+998 90 123 45 67" />
                  </div>
                  <div className="form-group">
                    <label>{t.comment}</label>
                    <textarea className="textarea" rows={2} value={clientComment} onChange={(e) => setClientComment(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Промокод</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input className="input" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder={t.booking.promoPlaceholder} />
                      <button className="btn btn-outline btn-sm" onClick={handleApplyPromo}>{t.booking.apply}</button>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div style={{ textAlign: "center", padding: "40px 10px" }}>
                  <CheckCircle size={56} color="var(--success)" style={{ marginBottom: 14 }} />
                  <h3>{t.booking.step5}</h3>
                  <p style={{ color: "var(--text-secondary)", marginTop: 10 }}>{t.booking.doneMsg}</p>
                  <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={() => setDrawerOpen(false)}>OK</button>
                </div>
              )}
            </div>

            {step < 5 && (
              <div className="drawer-footer">
                <div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{t.booking.total} ({totalDuration} {t.min})</div>
                  <div className="price-tag">{formatPrice(finalTotal)}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {step > 1 && (
                    <button className="btn btn-outline btn-sm" onClick={() => setStep(step - 1)}>
                      <ChevronLeft size={15} /> {t.booking.back}
                    </button>
                  )}
                  {step < 4 ? (
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={(step === 1 && selectedServices.length === 0) || (step === 3 && !bookingTime)}
                      onClick={() => setStep(step + 1)}
                    >
                      {t.booking.next} <ChevronRight size={15} />
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" disabled={sendingTg} onClick={handleConfirm}>
                      {sendingTg ? "..." : t.booking.confirm}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          {toast.type === "error" ? <AlertCircle color="var(--danger)" /> : <CheckCircle color="var(--success)" />}
          {toast.msg}
        </div>
      )}
    </>
  );
}
