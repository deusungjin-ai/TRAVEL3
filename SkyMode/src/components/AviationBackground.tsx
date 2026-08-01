import React from 'react';
import { View, StyleSheet, ImageBackground, Dimensions, ViewStyle } from 'react-native';

const { width, height } = Dimensions.get('window');

interface AviationBackgroundProps {
  children: React.ReactNode;
  useImage?: boolean;
  mode?: 'takeoff' | 'day' | 'night' | 'tactical' | 'result';
  style?: ViewStyle;
}

export const AviationBackground: React.FC<AviationBackgroundProps> = ({
  children,
  useImage = false,
  mode = 'takeoff',
  style,
}) => {
  const getOverlayColors = () => {
    switch (mode) {
      case 'takeoff':
        return {
          top: 'rgba(7, 13, 29, 0.45)',
          bottom: 'rgba(5, 10, 24, 0.92)',
          accent: '#38BDF8',
        };
      case 'day':
        return {
          top: 'rgba(12, 26, 54, 0.85)',
          bottom: 'rgba(5, 12, 28, 0.96)',
          accent: '#38BDF8',
        };
      case 'night':
        return {
          top: 'rgba(15, 5, 10, 0.92)',
          bottom: 'rgba(5, 2, 5, 0.98)',
          accent: '#F43F5E',
        };
      case 'tactical':
        return {
          top: 'rgba(24, 18, 5, 0.90)',
          bottom: 'rgba(8, 6, 2, 0.97)',
          accent: '#F59E0B',
        };
      case 'result':
        return {
          top: 'rgba(10, 15, 30, 0.92)',
          bottom: 'rgba(3, 7, 18, 0.98)',
          accent: '#10B981',
        };
      default:
        return {
          top: 'rgba(7, 13, 29, 0.5)',
          bottom: 'rgba(5, 10, 24, 0.95)',
          accent: '#38BDF8',
        };
    }
  };

  const colors = getOverlayColors();

  const content = (
    <View style={[styles.container, style]}>
      {/* Dark vignette layers for high contrast readability */}
      <View style={[styles.overlay, { backgroundColor: colors.top }]} />
      <View style={[styles.bottomGradient, { backgroundColor: colors.bottom }]} />

      {/* Cockpit HUD Corner Crosshairs */}
      <View style={styles.hudFrame}>
        {/* Top-Left Bracket */}
        <View style={[styles.cornerBracket, styles.topLeft, { borderColor: colors.accent }]} />
        {/* Top-Right Bracket */}
        <View style={[styles.cornerBracket, styles.topRight, { borderColor: colors.accent }]} />
        {/* Bottom-Left Bracket */}
        <View style={[styles.cornerBracket, styles.bottomLeft, { borderColor: colors.accent }]} />
        {/* Bottom-Right Bracket */}
        <View style={[styles.cornerBracket, styles.bottomRight, { borderColor: colors.accent }]} />

        {/* Tactical horizon lines */}
        <View style={[styles.horizonLine, { borderColor: `${colors.accent}22` }]} />
      </View>

      {/* Children elements */}
      <View style={styles.contentContainer}>{children}</View>
    </View>
  );

  if (useImage) {
    return (
      <ImageBackground
        source={require('../assets/images/background.jpg')}
        style={styles.imageBg}
        resizeMode="cover"
      >
        {content}
      </ImageBackground>
    );
  }

  return (
    <View style={[styles.fallbackBg, { backgroundColor: colors.bottom }]}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  imageBg: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  fallbackBg: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: height * 0.7,
  },
  hudFrame: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    padding: 16,
  },
  cornerBracket: {
    position: 'absolute',
    width: 16,
    height: 16,
  },
  topLeft: {
    top: 20,
    left: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: 20,
    right: 20,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: 20,
    left: 20,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: 20,
    right: 20,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  horizonLine: {
    position: 'absolute',
    top: '50%',
    left: 24,
    right: 24,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
  },
  contentContainer: {
    flex: 1,
    zIndex: 10,
  },
});
