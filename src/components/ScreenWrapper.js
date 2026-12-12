// src/components/ScreenWrapper.js
import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { isTablet } from '../utils/responsive';

export const ScreenWrapper = ({ children, style }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.innerContainer, isTablet && styles.tabletContainer, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  innerContainer: {
    flex: 1,
    width: '100%',
  },
  tabletContainer: {
    maxWidth: 720,      // Tablette ekranı devasa yaymaz, derli toplu tutar
    alignSelf: 'center', // iPad'de ekranın tam ortasına kilitler
    width: '100%',
  },
});