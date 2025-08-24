import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeContext } from './ThemeContext';

const NavBar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  return (
    <nav className={`navbar fixed-top navbar-expand-lg navbar-${theme === 'dark' ? 'dark' : 'light'} ${theme === 'dark' ? 'navbar-dark-theme' : 'navbar-light-theme'}`}>
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">Budley</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent"
          aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/transactionform">Transaction Form</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/transactions">Transaction List</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/summary">Summary</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/charts">Charts</Link>
            </li>
          </ul>
          <div className="d-flex align-items-center gap-2 ms-auto">
            <button className="btn btn-outline-secondary" onClick={toggleTheme}>
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;

