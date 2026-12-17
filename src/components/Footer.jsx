import React from "react";
import { useApp } from "../context/AppContext";

export default function Footer() {
  const { settings } = useApp();
  return (
    <footer className="footer">
      <div className="container">
        © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
      </div>
    </footer>
  );
}
