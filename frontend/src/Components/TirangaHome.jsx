import { useState } from "react";
import "./TirangaHome.css";
import WelcomePopup from "./WelcomePopup";
import DepositBonusPopup from "./DepositBonusPopup";

export default function TirangaHome() {
    const [showWelcome, setShowWelcome] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const categories = [
    { name: "Popular", icon: "🏆", url: 'roulette'},
    { name: "Lottery", icon: "🎟️" },
    { name: "Casino", icon: "🎰" },
    { name: "Slots", icon: "7️⃣" },
    { name: "Sports", icon: "⚽" },
    { name: "Rummy", icon: "🃏" },
    { name: "Fishing", icon: "🐟" },
    { name: "Official", icon: "📨" },
    { name: "More", icon: "➕" },
  ];

  return (
    <>{showWelcome && <WelcomePopup onClose={() => {setShowWelcome(false)
        setShowDeposit(true);
    }} />}
    {showDeposit && <DepositBonusPopup onClose={() => setShowDeposit(false)} />}
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1 className="logo">BharatPlay</h1>
        <div className="menu">☰</div>
      </header>

      {/* Banner */}
      <section className="banner">
        <div>
          <p className="banner-title">Lucky 10 Days</p>
          <p className="banner-amount">₹308,888</p>
          <p className="banner-sub">Rewards</p>
        </div>
        <div className="banner-icon">🎁</div>
      </section>

      {/* Categories */}
      <section className="grid">
        {categories.map((item) => (
          <div className="card" onClick={() => {
            if(item.url){
            window.location.href = item.url
          }
            }} key={item.name}>
            <span>{item.name}</span>
            <span className="card-icon">{item.icon}</span>
          </div>
        ))}
      </section>

      {/* Floating Chat */}
      <button className="chat-btn">💬</button>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div>Home</div>
        <div>Activity</div>
        <div className="highlight">Get ₹500</div>
        <div>Promotion</div>
        <div>Account</div>
      </nav>
    </div>
    </>
  );
}
