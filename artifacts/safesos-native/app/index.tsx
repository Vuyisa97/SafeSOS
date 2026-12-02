import { Octicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import React, { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SOSButton } from '@/components/SOSButton';
import { StatusPill } from '@/components/StatusPill';
import { useColors } from '@/hooks/useColors';
import { EmergencyType, useSafeSOS } from '@/state/SafeSOSContext';

const emergencyLabels: Record<EmergencyType, string> = {
  GENERAL: 'General emergency',
  POLICE: 'Personal safety',
  MEDICAL: 'Medical',
  FIRE: 'Fire',
  PERSONAL_SAFETY: 'Personal safety',
  ACCIDENT: 'Accident',
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activeEmergency, activateEmergency, cancelEmergency, resolveEmergency, preferences, isLocationLoading, locationError, refreshLocation, isReady } = useSafeSOS();
  const [refreshing, setRefreshing] = useState(false);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const handleActivate = useCallback(async () => {
    await activateEmergency('GENERAL');
  }, [activateEmergency]);

  const handleRefresh = async () => {
    setRefreshing(true);
    if (activeEmergency) await refreshLocation();
    setRefreshing(false);
  };

  if (!isReady) {
    return <View style={[styles.loading, { backgroundColor: colors.background }]}><Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Loading SafeSOS</Text></View>;
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 16, paddingBottom: insets.bottom + 112 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>SAFETY COMPANION</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>SafeSOS</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.profileButton, { backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 }]}
        >
          <Octicons name="person" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      {activeEmergency ? (
        <ActiveEmergency
          onCall={async () => {
            await Linking.openURL(`tel:${preferences.emergencyNumber}`);
          }}
          onCancel={cancelEmergency}
          onResolve={resolveEmergency}
          onRefresh={refreshLocation}
          emergency={activeEmergency}
          isLocationLoading={isLocationLoading}
          locationError={locationError}
          emergencyNumber={preferences.emergencyNumber}
          contactName={preferences.contactName}
          contactNumber={preferences.contactNumber}
          onCallContact={async () => {
            await Linking.openURL(`tel:${preferences.contactNumber}`);
          }}
          onMessageContact={async () => {
            const locationText = activeEmergency.location
              ? ` Location: https://maps.google.com/?q=${activeEmergency.location.latitude},${activeEmergency.location.longitude}`
              : '';
            const body = `I need help. I activated an SOS in SafeSOS.${locationText}`;
            await Linking.openURL(`sms:${preferences.contactNumber}?body=${encodeURIComponent(body)}`);
          }}
          colors={colors}
        />
      ) : (
        <>
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <StatusPill icon="shield-check" label="Ready when you need it" tone="safe" />
            <Text style={[styles.noticeText, { color: colors.mutedForeground }]}>
              Hold the button for three seconds. You will have five seconds to cancel before the local alert is created.
            </Text>
          </View>
          <SOSButton onActivate={handleActivate} />
          <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
            SafeSOS is a prototype. It does not contact official emergency services or guarantee assistance.
          </Text>
          <View style={styles.quickGrid}>
            <QuickAction icon="clock" title="Safety check-in" detail="Set a return reminder" onPress={() => Alert.alert('Safety check-in', 'Check-in timers are available in the native prototype. Start one from this screen when you are travelling alone.')} colors={colors} />
            <QuickAction icon="location" title="Nearby safety" detail="Use your current location" onPress={async () => { const location = await refreshLocation(); if (location) Alert.alert('Location ready', 'Your current location is available for the next safety action.'); }} colors={colors} />
          </View>
        </>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open emergency history"
        onPress={() => router.push('/history')}
        style={({ pressed }) => [styles.historyLink, { borderTopColor: colors.border, opacity: pressed ? 0.65 : 1 }]}
      >
        <View style={styles.historyLabel}>
          <Octicons name="history" size={18} color={colors.mutedForeground} />
          <Text style={[styles.historyText, { color: colors.foreground }]}>Emergency history</Text>
        </View>
        <Octicons name="chevron-right" size={18} color={colors.mutedForeground} />
      </Pressable>
    </ScrollView>
  );
}

function ActiveEmergency({
  emergency,
  colors,
  onCall,
  onCancel,
  onResolve,
  onRefresh,
  isLocationLoading,
  locationError,
  emergencyNumber,
  contactName,
  contactNumber,
  onCallContact,
  onMessageContact,
}: {
  emergency: NonNullable<ReturnType<typeof useSafeSOS>['activeEmergency']>;
  colors: ReturnType<typeof useColors>;
  onCall: () => Promise<void>;
  onCancel: () => Promise<void>;
  onResolve: () => Promise<void>;
  onRefresh: () => Promise<LocationSnapshot | null>;
  isLocationLoading: boolean;
  locationError: string | null;
  emergencyNumber: string;
  contactName: string;
  contactNumber: string;
  onCallContact: () => Promise<void>;
  onMessageContact: () => Promise<void>;
}) {
  const router = useRouter();
  return (
    <View style={[styles.activePanel, { backgroundColor: colors.card, borderColor: colors.primary }]}>
      <View style={styles.activeHeader}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>LOCAL PROTOTYPE ALERT</Text>
          <Text style={[styles.activeTitle, { color: colors.foreground }]}>SOS active</Text>
        </View>
        <StatusPill icon="pulse" label={emergency.status} tone="alert" />
      </View>
      <Text style={[styles.activeIntro, { color: colors.mutedForeground }]}>
        Your alert is saved on this device. A registered prototype authority has not been contacted.
      </Text>
      <View style={[styles.detailRow, { borderTopColor: colors.border }]}>
        <Octicons name="location" size={18} color={colors.accentForeground} />
        <View style={styles.detailCopy}>
          <Text style={[styles.detailLabel, { color: colors.foreground }]}>Location</Text>
          <Text style={[styles.detailValue, { color: colors.mutedForeground }]}>
            {emergency.location ? `Current GPS · ±${Math.round(emergency.location.accuracy ?? 0)} m` : 'Unavailable'}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Refresh current location" onPress={() => void onRefresh()} disabled={isLocationLoading}>
          <Octicons name="sync" size={18} color={isLocationLoading ? colors.mutedForeground : colors.accentForeground} />
        </Pressable>
      </View>
      <View style={[styles.detailRow, { borderTopColor: colors.border }]}>
        <Octicons name="broadcast" size={18} color={colors.accentForeground} />
        <View style={styles.detailCopy}>
          <Text style={[styles.detailLabel, { color: colors.foreground }]}>Tracking</Text>
          <Text style={[styles.detailValue, { color: colors.mutedForeground }]}>Foreground location only</Text>
        </View>
      </View>
      {locationError ? <Text style={[styles.errorText, { color: colors.primary }]}>{locationError}</Text> : null}
      <Pressable testID="call-emergency-services" accessibilityRole="button" accessibilityLabel={`Call emergency services at ${emergencyNumber}`} onPress={() => void onCall()} style={({ pressed }) => [styles.callButton, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
        <Octicons name="device-mobile" size={18} color={colors.primaryForeground} />
        <Text style={[styles.callButtonText, { color: colors.primaryForeground }]}>CALL EMERGENCY SERVICES · {emergencyNumber}</Text>
      </Pressable>
      <Text style={[styles.callNote, { color: colors.mutedForeground }]}>Your device will ask you to confirm the call. Opening the phone app is not confirmation that the call connected.</Text>
      <View style={[styles.contactPanel, { backgroundColor: colors.secondary }]}>
        <View style={styles.contactHeader}>
          <Octicons name="person" size={17} color={colors.accentForeground} />
          <Text style={[styles.detailLabel, { color: colors.foreground }]}>{contactName || 'Emergency contact'}</Text>
        </View>
        {contactNumber ? (
          <>
            <Text style={[styles.detailValue, { color: colors.mutedForeground }]}>{contactNumber}</Text>
            <View style={styles.actionRow}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Call ${contactName || 'emergency contact'}`} onPress={() => void onCallContact()} style={({ pressed }) => [styles.contactButton, { borderColor: colors.border, opacity: pressed ? 0.65 : 1 }]}>
                <Octicons name="device-mobile" size={16} color={colors.foreground} />
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>CALL CONTACT</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Text ${contactName || 'emergency contact'}`} onPress={() => void onMessageContact()} style={({ pressed }) => [styles.contactButton, { borderColor: colors.border, opacity: pressed ? 0.65 : 1 }]}>
                <Octicons name="comment" size={16} color={colors.foreground} />
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>TEXT CONTACT</Text>
              </Pressable>
            </View>
            <Text style={[styles.callNote, { color: colors.mutedForeground }]}>Text opens a draft for you to review and send. SafeSOS cannot confirm delivery.</Text>
          </>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={({ pressed }) => [styles.addContactButton, { opacity: pressed ? 0.65 : 1 }]}>
            <Text style={[styles.detailValue, { color: colors.accentForeground }]}>Add a contact number in settings</Text>
            <Octicons name="chevron-right" size={15} color={colors.accentForeground} />
          </Pressable>
        )}
      </View>
      <View style={styles.actionRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Resolve emergency" onPress={() => void onResolve()} style={({ pressed }) => [styles.secondaryButton, { borderColor: colors.border, opacity: pressed ? 0.65 : 1 }]}>
          <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>MARK RESOLVED</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel emergency" onPress={() => void onCancel()} style={({ pressed }) => [styles.secondaryButton, { borderColor: colors.border, opacity: pressed ? 0.65 : 1 }]}>
          <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>CANCEL</Text>
        </Pressable>
      </View>
    </View>
  );
}

function QuickAction({ icon, title, detail, onPress, colors }: { icon: React.ComponentProps<typeof Octicons>['name']; title: string; detail: string; onPress: () => void; colors: ReturnType<typeof useColors> }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.quickAction, { backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 }]}>
      <Octicons name={icon} size={20} color={colors.accentForeground} />
      <Text style={[styles.quickTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.quickDetail, { color: colors.mutedForeground }]}>{detail}</Text>
    </Pressable>
  );
}

type LocationSnapshot = { latitude: number; longitude: number; accuracy: number | null; timestamp: number };

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  content: { paddingHorizontal: 20, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 1.5 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 32, letterSpacing: -1, marginTop: 3 },
  profileButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  notice: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 12 },
  noticeText: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20 },
  disclaimer: { textAlign: 'center', fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18, paddingHorizontal: 16 },
  quickGrid: { flexDirection: 'row', gap: 12 },
  quickAction: { flex: 1, minHeight: 112, borderRadius: 14, padding: 15, justifyContent: 'space-between' },
  quickTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginTop: 12 },
  quickDetail: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 3 },
  historyLink: { borderTopWidth: 1, paddingTop: 18, marginTop: 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyLabel: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  historyText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  activePanel: { borderWidth: 1, borderRadius: 18, padding: 18, gap: 14 },
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  activeTitle: { fontFamily: 'Inter_700Bold', fontSize: 27, marginTop: 4 },
  activeIntro: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20 },
  detailRow: { borderTopWidth: 1, paddingTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailCopy: { flex: 1, gap: 3 },
  detailLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  detailValue: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 18 },
  callButton: { minHeight: 52, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  callButtonText: { fontFamily: 'Inter_700Bold', fontSize: 13, letterSpacing: 0.8 },
  callNote: { textAlign: 'center', fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17, paddingHorizontal: 8 },
  contactPanel: { borderRadius: 12, padding: 13, gap: 10 },
  contactHeader: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  contactButton: { flex: 1, minHeight: 43, borderWidth: 1, borderRadius: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addContactButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  actionRow: { flexDirection: 'row', gap: 10 },
  secondaryButton: { flex: 1, borderWidth: 1, borderRadius: 9, alignItems: 'center', paddingVertical: 13 },
  secondaryButtonText: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 0.5 },
});