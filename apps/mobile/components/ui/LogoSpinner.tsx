import React from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle, Dimensions } from 'react-native';

interface LogoSpinnerProps {
  size?: number;
  style?: ViewStyle;
  isDark?: boolean;
}

export function LogoSpinner({ size = 120, style, isDark = true }: LogoSpinnerProps) {
  const scale = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const heartbeat = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.15,
          duration: 350,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 350,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(500)
      ])
    );

    heartbeat.start();

    return () => {
      heartbeat.stop();
    };
  }, []);

  const { height } = Dimensions.get('window');

  return (
    <View style={{ flex: 1, height: height * 0.8, justifyContent: 'center', alignItems: 'center', width: '100%' }}>
      <Animated.Image 
        source={isDark ? require('../../assets/logo-white.png') : require('../../assets/logo-green.png')} 
        style={{ width: size, height: size, transform: [{ scale }] }} 
        resizeMode="contain" 
      />
    </View>
  );
}
