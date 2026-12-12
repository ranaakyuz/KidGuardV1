// src/components/Confetti.js
import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");
const CONFETTI_COUNT = 35;
const COLORS = ["#f87171", "#60a5fa", "#4ade80", "#fbbf24", "#c084fc", "#f472b6"];

const ConfettiPiece = ({ index }) => {
  const animY = useRef(new Animated.Value(-30)).current;
  const animX = useRef(new Animated.Value(Math.random() * width)).current;
  const animRotate = useRef(new Animated.Value(0)).current;
  const animOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const randomDelay = Math.random() * 400;
    const randomDuration = 2200 + Math.random() * 800;
    const endX = (Math.random() - 0.5) * 80;

    Animated.sequence([
      Animated.delay(randomDelay),
      Animated.parallel([
        Animated.timing(animY, {
          toValue: height * 0.85,
          duration: randomDuration,
          useNativeDriver: true,
        }),
        Animated.timing(animX, {
          toValue: (Math.random() * width) + endX,
          duration: randomDuration,
          useNativeDriver: true,
        }),
        Animated.timing(animRotate, {
          toValue: 6,
          duration: randomDuration,
          useNativeDriver: true,
        }),
        Animated.timing(animOpacity, {
          toValue: 0,
          duration: randomDuration,
          delay: randomDuration * 0.7,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const spin = animRotate.interpolate({
    inputRange: [0, 6],
    outputRange: ["0deg", "720deg"],
  });

  const color = COLORS[index % COLORS.length];
  const size = 8 + (index % 6);

  return (
    <Animated.View
      style={[
        styles.confetti,
        {
          backgroundColor: color,
          width: size,
          height: size * 1.6,
          borderRadius: 2,
          opacity: animOpacity,
          transform: [
            { translateX: animX },
            { translateY: animY },
            { rotate: spin },
          ],
        },
      ]}
    />
  );
};

export const ConfettiExplosion = () => {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: CONFETTI_COUNT }).map((_, i) => (
        <ConfettiPiece key={i} index={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  confetti: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 999,
  },
});