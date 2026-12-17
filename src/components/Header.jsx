import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Scissors, Menu, X, Sun, Moon, Shield } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Header() {
  const { settings, theme, setTheme, lang, setLang, t, openBooking } = useApp();
  const [mobileMenu, setMobileMenu] = useState(false);

  const navItems = [
    { to: "/", label: t.nav.home },
    { to: "/services", label: t.nav.services },
    { to: "/barbers", label: t.nav.barbers },
    { to: "/gallery", label: t.nav.gallery },
    { to: "/shop", label: t.nav.shop },
    { to: "/contacts", label: t.nav.contacts },
  ];

  return (
    <header className="header">
      <div className="barber-stripe" />
      <div className="container header-inner">
        <Link to="/" className="logo">
          <div className="logo-icon"><Scissors size={20} /></div>
          <span className="logo-text">{settings.brandName}</span>
        </Link>

        <nav className="nav-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                color: isActive ? "var(--accent)" : undefined,
                fontWeight: isActive ? 700 : 500,
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <div className="lang-switcher">
            {["ru", "uz", "en"].map((code) => (
              <button
                key={code}
                className={`lang-btn ${lang === code ? "active" : ""}`}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            className="icon-btn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title="Theme"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/admin" className="icon-btn" title={t.admin}>
            <Shield size={18} />
          </Link>

          <button className="btn btn-primary btn-sm" onClick={() => openBooking()}>
            {t.bookNow}
          </button>

          <button className="icon-btn burger-btn" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenu && (
        <div className="mobile-menu">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setMobileMenu(false)}>
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/admin" onClick={() => setMobileMenu(false)}>
            {t.admin}
          </NavLink>
        </div>
      )}
    </header>
  );
}
