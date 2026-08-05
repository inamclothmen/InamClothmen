import React from 'react';

declare module "*Navbar" {
  const Navbar: React.ComponentType<any>;
  export default Navbar;
}

declare module "*MobileBottomNav" {
  const MobileBottomNav: React.ComponentType<any>;
  export default MobileBottomNav;
}

declare module "*Navbar.jsx" {
  const Navbar: React.ComponentType<any>;
  export default Navbar;
}

declare module "*MobileBottomNav.jsx" {
  const MobileBottomNav: React.ComponentType<any>;
  export default MobileBottomNav;
}

declare module "*.jsx" {
  const component: React.ComponentType<any>;
  export default component;
}
