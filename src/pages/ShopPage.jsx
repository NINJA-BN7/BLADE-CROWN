import React, { useState } from "react";
import { ShoppingBag, Send, Tag, Copy } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ShopPage() {
  const { products, promos, settings, lang, t, formatPrice, sendTelegram, showToast } = useApp();
  const [orderProduct, setOrderProduct] = useState(null);
  const [orderForm, setOrderForm] = useState({ name: "", phone: "" });

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!orderForm.name || !orderForm.phone || !orderProduct) return;
    const msg =
      `🛍 <b>ЗАКАЗ КОСМЕТИКИ — ${settings.brandName}</b>\n\n` +
      `📦 <b>Товар:</b> ${orderProduct.name}\n` +
      `💰 <b>Цена:</b> ${orderProduct.price.toLocaleString("ru-RU")} сум\n` +
      `👤 <b>Клиент:</b> ${orderForm.name}\n` +
      `📞 <b>Телефон:</b> ${orderForm.phone}`;
    const ok = await sendTelegram(msg);
    setOrderProduct(null);
    setOrderForm({ name: "", phone: "" });
    showToast(ok ? "Заказ отправлен в Telegram!" : "Заказ оформлен!");
  };

  return (
    <div style={{ paddingTop: 120, minHeight: "85vh" }}>
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">GROOMING STORE</div>
            <h2 className="section-title">{t.nav.shop}</h2>
          </div>

          <div className="grid-4">
            {products.map((p) => (
              <div className="card" key={p.id}>
                <div className="card-img-wrap" style={{ height: 220 }}>
                  <img src={p.image} alt={p.name} />
                </div>
                <div className="card-body">
                  <h3>{p.name}</h3>
                  <div className="price-tag" style={{ margin: "6px 0" }}>{formatPrice(p.price)}</div>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 14 }}>{p.desc[lang]}</p>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ width: "100%" }}
                    disabled={!p.inStock}
                    onClick={() => setOrderProduct(p)}
                  >
                    <ShoppingBag size={15} /> {p.inStock ? t.orderTg : t.outOfStock}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">SPECIAL OFFERS</div>
            <h2 className="section-title">{t.promosTitle}</h2>
          </div>
          <div className="grid-3">
            {promos.filter((p) => p.active).map((pr) => (
              <div className="promo-card" key={pr.id}>
                <Tag size={22} color="var(--accent)" />
                <h3 style={{ marginTop: 10 }}>{pr.title[lang]}</h3>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 6 }}>{pr.desc[lang]}</p>
                <div
                  className="promo-code-box"
                  onClick={() => {
                    navigator.clipboard?.writeText(pr.code);
                    showToast(t.copied);
                  }}
                >
                  {pr.code} <Copy size={15} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {orderProduct && (
        <div className="overlay-center" onClick={() => setOrderProduct(null)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleOrder}>
            <h3 style={{ marginBottom: 12 }}>{orderProduct.name}</h3>
            <p style={{ color: "var(--accent)", marginBottom: 16 }}>{formatPrice(orderProduct.price)}</p>
            <div className="form-group">
              <label>{t.yourName}</label>
              <input className="input" required value={orderForm.name} onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t.yourPhone}</label>
              <input className="input" required value={orderForm.phone} onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              <Send size={15} /> {t.orderTg}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
