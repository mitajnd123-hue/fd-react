"use client";

import Image from "next/image";
import NavigationItem from "./NavigationItem";


import LogoutNavigation from "./LogoutNavigation";
import UserProfile from "./UserProfile";

export default function PrimarySidebar() {


  return (
    <nav id="mainnav-container" className="mainnav">
      <div className="mainnav__inner">
        {/* Navigation menu */}
        <div className="mainnav__top-content scrollable-content pb-5">
          {/* Profile Widget */}
          <UserProfile />
          {/* End - Profile widget */}
          {/* Navigation Category */}
          <NavigationItem />
          {/* END : Extras Category */}
          {/* Widget */}

        </div>
        {/* End - Navigation menu */}
        {/* Bottom navigation menu */}
        <LogoutNavigation />
        {/* End - Bottom navigation menu */}
      </div>
    </nav>

  );
}

