import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop component ensures that every time a user navigates 
 * to a new route, the window scroll position is reset to the top.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Reset scroll to top-left corner
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;