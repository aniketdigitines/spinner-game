import "./Popups.css";

export default function WelcomePopup({ onClose }) {
  return (
    <div className="overlay">
      <div className="popup welcome">
        <h2>Welcome To Tiranga Games !</h2>

        <div className="content">
          <p><strong>FOLLOW OUR LATEST</strong></p>
          <p><strong>INFORMATION AND NEWS IN 👇👇</strong></p>
          <p className="highlight-text">TRANGAGAMES OFFICIAL</p>
          <p className="highlight-text">TELEGRAM</p>

          <div className="notice">
            📢 <strong>Important Announcement:</strong> Beware of Imitations!
          </div>

          <p className="desc">
            Dear Valued Members,<br />
            We have noticed an increase in imitation of our platform, TIRANGA.
            To ensure you are on the official platform, please follow our
            official channels only.
          </p>
        </div>

        <button className="confirm-btn" onClick={onClose}>
          Confirm
        </button>
      </div>
    </div>
  );
}
