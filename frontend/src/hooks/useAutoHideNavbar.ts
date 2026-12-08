import { useEffect, useRef, useState } from 'react';

interface UseAutoHideNavbarOptions {
  isMenuOpen?: boolean;
  topOffset?: number;
  threshold?: number;
}

/**
 * Tracks scroll direction on window or any scrollable ancestor container
 * and returns whether the sticky navbar should remain visible.
 */
export function useAutoHideNavbar(
  headerRef: React.RefObject<HTMLElement | null>,
  { isMenuOpen = false, topOffset = 64, threshold = 8 }: UseAutoHideNavbarOptions = {}
): boolean {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    if (isMenuOpen) {
      setVisible(true);
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const getEventScrollY = (target: EventTarget | null): number | null => {
      if (
        !target ||
        target === window ||
        target === document ||
        target === document.documentElement ||
        target === document.body
      ) {
        return Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      }

      if (target instanceof HTMLElement && headerRef.current && target.contains(headerRef.current)) {
        return Math.max(0, target.scrollTop);
      }

      return null;
    };

    lastScrollY.current = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);

    const onScroll = (e: Event) => {
      const currentY = getEventScrollY(e.target);
      if (currentY === null || ticking.current) return;

      ticking.current = true;
      window.requestAnimationFrame(() => {
        const delta = currentY - lastScrollY.current;

        if (isMenuOpen || currentY <= topOffset) {
          setVisible(true);
          lastScrollY.current = currentY;
        } else if (Math.abs(delta) >= threshold) {
          setVisible(delta < 0);
          lastScrollY.current = currentY;
        }

        ticking.current = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [headerRef, isMenuOpen, topOffset, threshold]);

  return visible || isMenuOpen;
}
