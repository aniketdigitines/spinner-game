import "./EarningsChart.css";

export default function EarningsChart() {
  const topThree = [
    {
      rank: "NO2",
      name: "Mem***SFS",
      amount: "₹55,660,293.64",
      crown: "silver",
    },
    {
      rank: "NO1",
      name: "Mem***3UP",
      amount: "₹178,117,099.16",
      crown: "gold",
    },
    {
      rank: "NO3",
      name: "MR.*** ❤️",
      amount: "₹20,489,838.04",
      crown: "bronze",
    },
  ];

  const others = [
    { rank: 4, name: "Mem***U37", amount: "₹6,817,076.00" },
    { rank: 5, name: "Mem***R5Y", amount: "₹3,939,600.00" },
    { rank: 6, name: "Mem***VBE", amount: "₹3,873,184.00" },
    { rank: 7, name: "Mem***4ZK", amount: "₹2,798,809.58" },
    { rank: 8, name: "Mem***LHC", amount: "₹2,558,469.00" },
  ];

  return (
    <div className="earnings-page">
      {/* Tabs */}
      <div className="tabs">
        <div className="tab active">🏆 Popular</div>
        <div className="tab">🎟 Lottery</div>
        <div className="tab">🎰 Casino</div>
        <div className="tab">🎯 Slots</div>
      </div>

      {/* Title */}
      <h2 className="title">Today's earnings chart</h2>

      {/* Top 3 */}
      <div className="top-three">
        {topThree.map((user, index) => (
          <div key={index} className={`top-card ${user.crown}`}>
            <div className="avatar">👤</div>
            <div className="rank">{user.rank}</div>
            <div className="name">{user.name}</div>
            <div className="amount">{user.amount}</div>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="list">
        {others.map((item) => (
          <div className="list-item" key={item.rank}>
            <div className="left">
              <span className="list-rank">{item.rank}</span>
              <div className="avatar small">👤</div>
              <span className="list-name">{item.name}</span>
            </div>
            <div className="list-amount">{item.amount}</div>
          </div>
        ))}
      </div>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <div>Home</div>
        <div>Activity</div>
        <div className="highlight">Get ₹500</div>
        <div>Promotion</div>
        <div>Account</div>
      </nav>
    </div>
  );
}
