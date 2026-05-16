import { NavLink } from 'react-router-dom';

export const Navbar = () => {
  return (
    <header className="top-nav">
      <div className="top-nav__inner">
        <div className="top-nav__branding">
          <div className="top-nav__eyebrow">Final Year Thesis Project</div>
          <div className="top-nav__title">Water Consumption Forecasting System</div>
        </div>

        <nav className="top-nav__links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `top-nav__link ${isActive ? 'top-nav__link--active' : ''}`}
          >
            Model Training
          </NavLink>
          <NavLink
            to="/analytics"
            className={({ isActive }) => `top-nav__link ${isActive ? 'top-nav__link--active' : ''}`}
          >
            Analytics Dashboard
          </NavLink>
          <NavLink
            to="/reports"
            className={({ isActive }) => `top-nav__link ${isActive ? 'top-nav__link--active' : ''}`}
          >
            Reports
          </NavLink>
        </nav>
      </div>
    </header>
  );
};
