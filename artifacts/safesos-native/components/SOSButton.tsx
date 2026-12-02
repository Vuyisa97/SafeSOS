import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Octicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

export function SOSButton({ onActivate, disabled = false }: { onActivate: () => Promise<void>; disabled?: boolean }) {
  const colors = useColors();
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const holdInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (holdInterval.current) clearInterval(holdInterval.current);
    if (countdownInterval.current) clearInterval(countdownInterval.current);
  }, []);

  const clearHold = () => {
    if (holdInterval.current) clearInterval(holdInterval.current);
    holdInterval.current = null;
    setHolding(false);
    setHoldProgress(0);
  };

  const startHold = () => {
    if (disabled || countdown !== null) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHolding(true);
    const startedAt = Date.now();
    holdInterval.current = setInterval(() => {
      const progress = Math.min((Date.now() - startedAt) / 3000, 1);
      setHoldProgress(progress);
      if (progress >= 1) {
        if (holdInterval.current) clearInterval(holdInterval.current);
        holdInterval.current = null;
        setHolding(false);
        setCountdown(5);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    }, 80);
  };

  const cancelCountdown = () => {
    if (countdownInterval.current) clearInterval(countdownInterval.current);
    countdownInterval.current = null;
    setCountdown(null);
    setHoldProgress(0);
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      cancelCountdown();
      void onActivate();
      return;
    }
    countdownInterval.current = setInterval(() => setCountdown((value) => value === null ? null : value - 1), 1000);
    return () => {
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    };
  }, [countdown, onActivate]);

  if (countdown !== null) {
    return (
      <View style={styles.countdownWrap}>
        <View style={[styles.countdownRing, { borderColor: colors.primary }]}>
          <Text style={[styles.countdownNumber, { color: colors.foreground }]}>{countdown}</Text>
          <Text style={[styles.countdownLabel, { color: colors.mutedForeground }]}>ACTIVATING</Text>
        </View>
        <Pressable
          testID="cancel-sos-countdown"
          accessibilityRole="button"
          accessibilityLabel="Cancel SOS activation"
          onPress={cancelCountdown}
          style={({ pressed }) => [styles.cancelButton, { borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}
        >
          <Text style={[styles.cancelButtonText, { color: colors.foreground }]}>CANCEL SOS</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.buttonWrap}>
      <Pressable
        testID="sos-button"
        accessibilityRole="button"
        accessibilityLabel="Hold for three seconds to activate SOS"
        accessibilityHint="Keep holding until the countdown begins"
        onPressIn={startHold}
        onPressOut={clearHold}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary, opacity: disabled ? 0.45 : pressed ? 0.82 : 1 },
        ]}
      >
        <View style={[styles.progressTrack, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primaryForeground, width: `${holdProgress * 100}%` }]} />
        </View>
        <Octicons name="shield" size={42} color={colors.primaryForeground} />
        <Text style={[styles.buttonTitle, { color: colors.primaryForeground }]}>{holding ? 'KEEP HOLDING' : 'HOLD FOR SOS'}</Text>
        <Text style={[styles.buttonHint, { color: 'rgba(255,255,255,0.74)' }]}>{holding ? `${Math.ceil((1 - holdProgress) * 3)} seconds` : '3 seconds to activate'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  button: {
    width: 222,
    height: 222,
    borderRadius: 111,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  progressTrack: { position: 'absolute', left: 20, right: 20, bottom: 20, height: 4, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%' },
  buttonTitle: { fontFamily: 'Inter_700Bold', fontSize: 18, letterSpacing: 1, marginTop: 10 },
  buttonHint: { fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 5 },
  countdownWrap: { alignItems: 'center', paddingVertical: 20 },
  countdownRing: { width: 222, height: 222, borderWidth: 5, borderRadius: 111, alignItems: 'center', justifyContent: 'center' },
  countdownNumber: { fontFamily: 'Inter_700Bold', fontSize: 64, lineHeight: 72 },
  countdownLabel: { fontFamily: 'Inter_700Bold', fontSize: 12, letterSpacing: 1.5 },
  cancelButton: { marginTop: 20, borderWidth: 1, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8 },
  cancelButtonText: { fontFamily: 'Inter_700Bold', fontSize: 13, letterSpacing: 1 },
});