import { Platform, useWindowDimensions } from 'react-native';

export const TABLET_MIN_WIDTH = 768;
export const DESKTOP_MIN_WIDTH = 1200;

export function useBreakpoint() {
  const dimensions = useWindowDimensions();
  const width = Platform.OS === 'web' && typeof window !== 'undefined' ? window.innerWidth : dimensions.width;
  const height = Platform.OS === 'web' && typeof window !== 'undefined' ? window.innerHeight : dimensions.height;

  return {
    width,
    height,
    isMobile: width < TABLET_MIN_WIDTH,
    isTablet: width >= TABLET_MIN_WIDTH && width < DESKTOP_MIN_WIDTH,
    isDesktop: width >= DESKTOP_MIN_WIDTH,
    showSidebar: width >= TABLET_MIN_WIDTH,
    showRightRail: width >= DESKTOP_MIN_WIDTH,
  };
}
