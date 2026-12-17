import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Scissors, Shield, Calendar, Send, Trash2, Plus, BarChart3,
  Users, Package, Percent, MessageSquare, Settings, LogOut, Eye, EyeOff
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function AdminPage() {
  const navigate = useNavigate();
  const {
    settings, setSettings, services, setServices, barbers, setBarbers,
    gallery, setGallery, products, setProducts, promos, setPromos,
    reviews, setReviews, bookings, setBookings,
    isAdminAuth, setIsAdminAuth, lang, t, formatPrice, sendTelegram, showToast,
  } = useApp();

  const [loginForm, setLoginForm] = useState({ user: "", pass: "" });
  const [adminTab, setAdminTab] = useState("dashboard");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingDateFilter, setBookingDateFilter] = useState("");

  const [newService, setNewService] = useState({ nameRu: "", nameUz: "", nameEn: "", category: "haircuts", price: 150000, duration: 45 });
  const [newBarber, setNewBarber] = useState({ name: "", rank: "Barber", experience: 3, photo: "", specRu: "" });
  const [newProduct, setNewProduct] = useState({ name: "", price: 150000, image: "", descRu: "" });
  const [newPromo, setNewPromo] = useState({ code: "", discount: 10, titleRu: "" });
  const [newPhoto, setNewPhoto] = useState({ title: "", category: "Fade", url: "" });

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.user === "salom" && loginForm.pass === "0000") {
      setIsAdminAuth(true);
      showToast("Добро пожаловать в админ-панель!");
    } else {
      showToast("Неверный логин или пароль (salom / 0000)", "error");
    }
  };

  if (!isAdminAuth) {
    return (
      <div className="overlay-center" style={{ position: "fixed", background: "var(--bg-primary)" }}>
        <form className="modal-box" onSubmit={handleLogin}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <Shield color="var(--accent)" />
            <h2>{t.adminPanel.loginTitle}</h2>
          </div>
          <p style={{ fontSize: 13, color: "var(--accent)", marginBottom: 18 }}>
            {t.adminPanel.loginHint}
          </p>
          <div className="form-group">
            <label>Login</label>
            <input className="input" value={loginForm.user} onChange={(e) => setLoginForm({ ...loginForm, user: e.target.value })} placeholder="salom" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="input" value={loginForm.pass} onChange={(e) => setLoginForm({ ...loginForm, pass: e.target.value })} placeholder="0000" required />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{t.adminPanel.loginBtn}</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate("/")}>{t.adminPanel.backSite}</button>
          </div>
        </form>
      </div>
    );
  }

  const totalRevenue = bookings.filter((b) => b.status !== "cancelled").reduce((s, b) => s + Number(b.total), 0);
  const activeCount = bookings.filter((b) => b.status !== "cancelled").length;
  const avgCheck = activeCount ? Math.round(totalRevenue / activeCount) : 0;

  const filteredBookings = bookings.filter((b) => {
    const matchText = b.clientName.toLowerCase().includes(bookingSearch.toLowerCase()) || b.phone.includes(bookingSearch);
    const matchStatus = bookingStatusFilter === "all" || b.status === bookingStatusFilter;
    const matchDate = !bookingDateFilter || b.date === bookingDateFilter;
    return matchText && matchStatus && matchDate;
  });

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 16px" }}>
          <Scissors color="var(--accent)" />
          <span className="logo-text">{settings.brandName}</span>
        </div>
        {[
          ["dashboard", BarChart3],
          ["bookings", Calendar],
          ["services", Scissors],
          ["barbers", Users],
          ["shop", Package],
          ["promos", Percent],
          ["reviews", MessageSquare],
          ["settings", Settings],
        ].map(([key, Icon]) => (
          <button key={key} className={`admin-nav-btn ${adminTab === key ? "active" : ""}`} onClick={() => setAdminTab(key)}>
            <Icon size={18} />
            {t.adminPanel.tabs[key]}
          </button>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={() => navigate("/")}>{t.adminPanel.backSite}</button>
          <button className="btn btn-danger btn-sm" onClick={() => { setIsAdminAuth(false); navigate("/"); }}>
            <LogOut size={15} /> Выйти
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {adminTab === "dashboard" && (
          <div>
            <h2 style={{ marginBottom: 20 }}>{t.adminPanel.tabs.dashboard}</h2>
            <div className="admin-stats">
              <div className="stat-card"><div className="stat-label">Общая выручка</div><div className="stat-val" style={{ fontSize: 24 }}>{formatPrice(totalRevenue)}</div></div>
              <div className="stat-card"><div className="stat-label">Всего записей</div><div className="stat-val" style={{ fontSize: 24 }}>{bookings.length}</div></div>
              <div className="stat-card"><div className="stat-label">Средний чек</div><div className="stat-val" style={{ fontSize: 24 }}>{formatPrice(avgCheck)}</div></div>
              <div className="stat-card"><div className="stat-label">Активных мастеров</div><div className="stat-val" style={{ fontSize: 24 }}>{barbers.filter((b) => b.active).length}</div></div>
            </div>
            <div className="grid-2">
              <div className="stat-card">
                <h3 style={{ marginBottom: 16 }}>Загруженность барберов</h3>
                {barbers.map((b) => {
                  const count = bookings.filter((bk) => bk.barberId === b.id).length;
                  return (
                    <div key={b.id} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                        <span>{b.name}</span><span>{count} зап.</span>
                      </div>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.min(100, count * 25)}%` }} /></div>
                    </div>
                  );
                })}
              </div>
              <div className="stat-card">
                <h3 style={{ marginBottom: 16 }}>Статусы записей</h3>
                {["new", "confirmed", "completed", "cancelled"].map((st) => {
                  const count = bookings.filter((b) => b.status === st).length;
                  const pct = bookings.length ? Math.round((count / bookings.length) * 100) : 0;
                  return (
                    <div key={st} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                        <span>{t.adminPanel.statuses[st]}</span><span>{count} ({pct}%)</span>
                      </div>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {adminTab === "bookings" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.bookings}</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
              <input className="input" style={{ maxWidth: 260 }} placeholder="Поиск..." value={bookingSearch} onChange={(e) => setBookingSearch(e.target.value)} />
              <select className="select" style={{ maxWidth: 180 }} value={bookingStatusFilter} onChange={(e) => setBookingStatusFilter(e.target.value)}>
                <option value="all">Все статусы</option>
                <option value="new">Новая</option>
                <option value="confirmed">Подтверждена</option>
                <option value="completed">Завершена</option>
                <option value="cancelled">Отменена</option>
              </select>
              <input type="date" className="input" style={{ maxWidth: 180 }} value={bookingDateFilter} onChange={(e) => setBookingDateFilter(e.target.value)} />
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Клиент</th><th>Услуги / Мастер</th><th>Дата</th><th>Сумма</th><th>Статус</th><th>Действия</th></tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td><b>{b.clientName}</b><div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{b.phone}</div></td>
                      <td><div>{b.serviceNames}</div><div style={{ fontSize: 12, color: "var(--accent)" }}>{b.barberName}</div></td>
                      <td>{b.date} • {b.time}</td>
                      <td>{formatPrice(b.total)}</td>
                      <td>
                        <select className="select" style={{ padding: "5px 8px", width: "auto" }} value={b.status} onChange={(e) => setBookings((p) => p.map((x) => (x.id === b.id ? { ...x, status: e.target.value } : x)))}>
                          <option value="new">Новая</option>
                          <option value="confirmed">Подтверждена</option>
                          <option value="completed">Завершена</option>
                          <option value="cancelled">Отменена</option>
                        </select>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="icon-btn" onClick={async () => {
                            const ok = await sendTelegram(`🔔 <b>Статус записи #${b.id}</b>\n👤 ${b.clientName}\n📅 ${b.date} ${b.time}\n📌 <b>${t.adminPanel.statuses[b.status]}</b>`);
                            showToast(ok ? "Отправлено в Telegram!" : "Ошибка отправки", ok ? "success" : "error");
                          }}><Send size={15} /></button>
                          <button className="icon-btn" onClick={() => setBookings((p) => p.filter((x) => x.id !== b.id))}><Trash2 size={15} color="var(--danger)" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {adminTab === "services" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.services}</h2>
            <div className="stat-card" style={{ marginBottom: 20 }}>
              <div className="grid-3">
                <input className="input" placeholder="Название (RU)" value={newService.nameRu} onChange={(e) => setNewService({ ...newService, nameRu: e.target.value })} />
                <input className="input" placeholder="Название (UZ)" value={newService.nameUz} onChange={(e) => setNewService({ ...newService, nameUz: e.target.value })} />
                <input className="input" placeholder="Название (EN)" value={newService.nameEn} onChange={(e) => setNewService({ ...newService, nameEn: e.target.value })} />
                <select className="select" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })}>
                  <option value="haircuts">Стрижки</option><option value="beard">Борода</option><option value="combo">Комплексы</option><option value="care">Уход</option>
                </select>
                <input type="number" className="input" placeholder="Цена" value={newService.price} onChange={(e) => setNewService({ ...newService, price: Number(e.target.value) })} />
                <input type="number" className="input" placeholder="Минут" value={newService.duration} onChange={(e) => setNewService({ ...newService, duration: Number(e.target.value) })} />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => {
                if (!newService.nameRu) return;
                setServices((p) => [...p, { id: "s" + Date.now(), category: newService.category, name: { ru: newService.nameRu, uz: newService.nameUz || newService.nameRu, en: newService.nameEn || newService.nameRu }, desc: { ru: "Премиальный сервис", uz: "Premium xizmat", en: "Signature service" }, price: newService.price, duration: newService.duration }]);
                setNewService({ nameRu: "", nameUz: "", nameEn: "", category: "haircuts", price: 150000, duration: 45 });
                showToast("Услуга добавлена!");
              }}><Plus size={16} /> Добавить</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Название</th><th>Категория</th><th>Цена</th><th>Время</th><th></th></tr></thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name[lang]}</td><td>{s.category}</td><td>{formatPrice(s.price)}</td><td>{s.duration} {t.min}</td>
                      <td><button className="icon-btn" onClick={() => setServices((p) => p.filter((x) => x.id !== s.id))}><Trash2 size={15} color="var(--danger)" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {adminTab === "barbers" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.barbers}</h2>
            <div className="stat-card" style={{ marginBottom: 20 }}>
              <div className="grid-3">
                <input className="input" placeholder="Имя мастера" value={newBarber.name} onChange={(e) => setNewBarber({ ...newBarber, name: e.target.value })} />
                <select className="select" value={newBarber.rank} onChange={(e) => setNewBarber({ ...newBarber, rank: e.target.value })}>
                  <option value="Top Barber">Top Barber</option><option value="Senior">Senior</option><option value="Barber">Barber</option>
                </select>
                <input type="number" className="input" placeholder="Стаж" value={newBarber.experience} onChange={(e) => setNewBarber({ ...newBarber, experience: Number(e.target.value) })} />
                <input className="input" placeholder="URL фото" value={newBarber.photo} onChange={(e) => setNewBarber({ ...newBarber, photo: e.target.value })} />
                <input className="input" placeholder="Специализация" value={newBarber.specRu} onChange={(e) => setNewBarber({ ...newBarber, specRu: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => {
                if (!newBarber.name) return;
                setBarbers((p) => [...p, { id: "b" + Date.now(), name: newBarber.name, rank: newBarber.rank, experience: newBarber.experience, rating: 4.9, active: true, photo: newBarber.photo || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80", specialty: { ru: newBarber.specRu || "Универсал", uz: newBarber.specRu || "Universal", en: newBarber.specRu || "Barber" } }]);
                setNewBarber({ name: "", rank: "Barber", experience: 3, photo: "", specRu: "" });
                showToast("Барбер добавлен!");
              }}><Plus size={16} /> Добавить</button>
            </div>
            <div className="grid-3">
              {barbers.map((b) => (
                <div className="stat-card" key={b.id}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><b>{b.name}</b><span className="status-badge status-confirmed">{b.rank}</span></div>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "8px 0" }}>Стаж: {b.experience} лет</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setBarbers((p) => p.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))}>{b.active ? "Активен" : "В отпуске"}</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setBarbers((p) => p.filter((x) => x.id !== b.id))}>Удалить</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "shop" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.shop}</h2>
            <div className="stat-card" style={{ marginBottom: 20 }}>
              <div className="grid-2">
                <input className="input" placeholder="Название товара" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
                <input type="number" className="input" placeholder="Цена" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} />
                <input className="input" placeholder="URL фото" value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} />
                <input className="input" placeholder="Описание" value={newProduct.descRu} onChange={(e) => setNewProduct({ ...newProduct, descRu: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => {
                if (!newProduct.name) return;
                setProducts((p) => [...p, { id: "p" + Date.now(), name: newProduct.name, price: newProduct.price, inStock: true, image: newProduct.image || "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&w=600&q=80", desc: { ru: newProduct.descRu, uz: newProduct.descRu, en: newProduct.descRu } }]);
                setNewProduct({ name: "", price: 150000, image: "", descRu: "" });
                showToast("Товар добавлен!");
              }}><Plus size={16} /> Добавить</button>
            </div>
            <div className="grid-3">
              {products.map((p) => (
                <div className="stat-card" key={p.id}>
                  <b>{p.name}</b>
                  <div style={{ color: "var(--accent)", margin: "6px 0" }}>{formatPrice(p.price)}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setProducts((pr) => pr.map((x) => (x.id === p.id ? { ...x, inStock: !x.inStock } : x)))}>{p.inStock ? "В наличии" : "Нет"}</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setProducts((pr) => pr.filter((x) => x.id !== p.id))}>Удалить</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "promos" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.promos}</h2>
            <div className="stat-card" style={{ marginBottom: 20 }}>
              <div className="grid-3">
                <input className="input" placeholder="Код (VIP25)" value={newPromo.code} onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} />
                <input type="number" className="input" placeholder="Скидка %" value={newPromo.discount} onChange={(e) => setNewPromo({ ...newPromo, discount: Number(e.target.value) })} />
                <input className="input" placeholder="Заголовок" value={newPromo.titleRu} onChange={(e) => setNewPromo({ ...newPromo, titleRu: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => {
                if (!newPromo.code) return;
                setPromos((p) => [...p, { id: "pr" + Date.now(), code: newPromo.code, discount: newPromo.discount, active: true, title: { ru: newPromo.titleRu || newPromo.code, uz: newPromo.titleRu || newPromo.code, en: newPromo.titleRu || newPromo.code }, desc: { ru: `Скидка ${newPromo.discount}%`, uz: `${newPromo.discount}% chegirma`, en: `${newPromo.discount}% off` } }]);
                setNewPromo({ code: "", discount: 10, titleRu: "" });
                showToast("Промокод создан!");
              }}><Plus size={16} /> Создать</button>
            </div>
            <div className="grid-3">
              {promos.map((pr) => (
                <div className="stat-card" key={pr.id}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><b style={{ color: "var(--accent)" }}>{pr.code}</b><span>−{pr.discount}%</span></div>
                  <p style={{ fontSize: 13, margin: "8px 0" }}>{pr.title[lang]}</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setPromos((l) => l.map((x) => (x.id === pr.id ? { ...x, active: !x.active } : x)))}>{pr.active ? "Активен" : "Выкл"}</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setPromos((l) => l.filter((x) => x.id !== pr.id))}>Удалить</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "reviews" && (
          <div>
            <h2 style={{ marginBottom: 18 }}>Отзывы</h2>
            <div className="grid-2" style={{ marginBottom: 28 }}>
              {reviews.map((r) => (
                <div className="stat-card" key={r.id}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <b>{r.author} (★ {r.rating})</b>
                    <span className={`status-badge ${r.approved ? "status-completed" : "status-new"}`}>{r.approved ? "Опубликован" : "Модерация"}</span>
                  </div>
                  <p style={{ margin: "10px 0", fontSize: 14 }}>{r.text}</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setReviews((l) => l.map((x) => (x.id === r.id ? { ...x, approved: !x.approved } : x)))}>
                      {r.approved ? <EyeOff size={14} /> : <Eye size={14} />} {r.approved ? "Скрыть" : "Одобрить"}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setReviews((l) => l.filter((x) => x.id !== r.id))}>Удалить</button>
                  </div>
                </div>
              ))}
            </div>
            <h2 style={{ marginBottom: 14 }}>Галерея</h2>
            <div className="stat-card" style={{ marginBottom: 16 }}>
              <div className="grid-3">
                <input className="input" placeholder="Название" value={newPhoto.title} onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })} />
                <select className="select" value={newPhoto.category} onChange={(e) => setNewPhoto({ ...newPhoto, category: e.target.value })}>
                  <option value="Fade">Fade</option><option value="Classic">Classic</option><option value="Beard">Beard</option><option value="Crop">Crop</option>
                </select>
                <input className="input" placeholder="URL фото" value={newPhoto.url} onChange={(e) => setNewPhoto({ ...newPhoto, url: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => {
                if (!newPhoto.url) return;
                setGallery((g) => [{ id: "g" + Date.now(), ...newPhoto }, ...g]);
                setNewPhoto({ title: "", category: "Fade", url: "" });
                showToast("Фото добавлено!");
              }}><Plus size={16} /> Добавить фото</button>
            </div>
            <div className="grid-4">
              {gallery.map((g) => (
                <div className="stat-card" key={g.id} style={{ padding: 10 }}>
                  <img src={g.url} alt={g.title} style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 8 }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                    <span style={{ fontSize: 13 }}>{g.title}</span>
                    <button className="icon-btn" onClick={() => setGallery((l) => l.filter((x) => x.id !== g.id))}><Trash2 size={14} color="var(--danger)" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "settings" && (
          <div style={{ maxWidth: 640 }}>
            <h2 style={{ marginBottom: 18 }}>{t.adminPanel.tabs.settings}</h2>
            <div className="stat-card">
              <div className="form-group"><label>Название</label><input className="input" value={settings.brandName} onChange={(e) => setSettings({ ...settings, brandName: e.target.value })} /></div>
              <div className="form-group"><label>Телефон</label><input className="input" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
              <div className="form-group"><label>График работы</label><input className="input" value={settings.hours} onChange={(e) => setSettings({ ...settings, hours: e.target.value })} /></div>
              <div className="form-group"><label>Адрес ({lang.toUpperCase()})</label><input className="input" value={settings.address[lang]} onChange={(e) => setSettings({ ...settings, address: { ...settings.address, [lang]: e.target.value } })} /></div>
              <div className="form-group"><label>Telegram Bot Token</label><input className="input" value={settings.telegramToken} onChange={(e) => setSettings({ ...settings, telegramToken: e.target.value })} /></div>
              <div className="form-group"><label>Telegram Chat ID</label><input className="input" value={settings.telegramChatId} onChange={(e) => setSettings({ ...settings, telegramChatId: e.target.value })} /></div>
              <button className="btn btn-primary" onClick={async () => {
                const ok = await sendTelegram(`✅ <b>Тестовое сообщение от ${settings.brandName}</b>`);
                showToast(ok ? "Отправлено в Telegram!" : "Ошибка отправки", ok ? "success" : "error");
              }}><Send size={16} /> Отправить тестовое сообщение</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
