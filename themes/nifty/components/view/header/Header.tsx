"use client";

import Brand from "./Brand";
import SearchBox from "./SearchBox";
import HeaderActions from "./HeaderActions";
import SearchEmployee from "./SearchEmployee";

export default function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <Brand />

        <div className="header__content">
          <div className="header__content-start">
            {/* Nav toggler */}
            <button
              type="button"
              className="nav-toggler header__btn btn btn-icon btn-sm"
              aria-label="Nav Toggler"
            >
              <i className="psi-view-list"></i>
            </button>

            <div className="vr mx-1 d-none d-md-block"></div>
            <div className="me-2">
              <SearchEmployee />
            </div>
            <SearchBox />
          </div>

          <div className="header__content-end">
            <HeaderActions />
          </div>
        </div>
      </div>
    </header>
  );
}
