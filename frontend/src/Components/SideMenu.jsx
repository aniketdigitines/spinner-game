import { Link } from 'react-router-dom';
// Changing icons to lucide react
import { Menu as MenuIcon, X as CloseIcon } from 'lucide-react';
import './SideMenu.css';

const SideMenu = ({ menuVisible, toggleMenu }) => {
  return (
    <>
      {/* Hamburger/Cross Menu Icon */}
      <div className="hamburger-menu" onClick={toggleMenu}>
        {menuVisible ? <CloseIcon /> : <MenuIcon />}
      </div>

      {/* Side Menu */}
      {menuVisible && (
        <div className={`side-menu ${menuVisible ? 'show' : ''}`}>
          <Link to="/roulette" className="menu-link">
            Home
          </Link>
          <Link to="/wallet" className="menu-link">
            Go to Wallet
          </Link>
          <Link to="/withdrawals" className="menu-link">
            Withdrawal
          </Link>
          <Link to="/transaction-history" className="menu-link">
            Transaction History
          </Link>
        </div>
      )}
    </>
  );
};

export default SideMenu;
