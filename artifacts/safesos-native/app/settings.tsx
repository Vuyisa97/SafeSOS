import { Octicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { useColors } from '@/hooks/useColors';
import { useSafeSOS } from '@/state/SafeSOSContext';

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { preferences, updatePreferences, requestLocationPermission, locationPermission } = useSafeSOS();
  const [number, setNumber] = useState(preferences.emergencyNumber);
  const [contactName, setContactName] = useState(preferences.contactName);
  const [contactNumber, setContactNumber] = useState(preferences.contactNumber);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.content, { paddingTop: topInset + 16, paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <IconButton name="arrow-left" label="Go back" onPress={() => router.back()} />
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>DEVICE SETTINGS</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        </View>
      </View>
      <Text style={[styles.description, { color: colors.mutedForeground }]}>Keep only the safety details you want SafeSOS to use. Everything in this prototype stays on this device.</Text>

      <SectionLabel label="Emergency call" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Regional emergency number</Text>
        <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>Used only when you choose to open your phone app.</Text>
        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel="Regional emergency number"
            value={number}
            onChangeText={setNumber}
            keyboardType="phone-pad"
            maxLength={8}
            style={[styles.input, { color: colors.foreground, borderColor: colors.input, backgroundColor: colors.secondary }]}
          />
          <Pressable accessibilityRole="button" onPress={() => { void updatePreferences({ emergencyNumber: number }); Alert.alert('Saved', 'Your emergency number preference was updated.'); }} style={({ pressed }) => [styles.saveButton, { backgroundColor: colors.primary, opacity: pressed ? 0.75 : 1 }]}>
            <Text style={[styles.saveText, { color: colors.primaryForeground }]}>SAVE</Text>
          </Pressable>
        </View>
      </View>

      <SectionLabel label="Emergency contact" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Contact details</Text>
        <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>After SOS activation, you can choose to call or open a prefilled text to this person.</Text>
        <TextInput
          accessibilityLabel="Emergency contact name"
          value={contactName}
          onChangeText={setContactName}
          placeholder="Name (optional)"
          placeholderTextColor={colors.mutedForeground}
          maxLength={60}
          style={[styles.input, { color: colors.foreground, borderColor: colors.input, backgroundColor: colors.secondary }]}
        />
        <TextInput
          accessibilityLabel="Emergency contact phone number"
          value={contactNumber}
          onChangeText={setContactNumber}
          placeholder="Phone number"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          maxLength={20}
          style={[styles.input, { color: colors.foreground, borderColor: colors.input, backgroundColor: colors.secondary }]}
        />
        <Pressable accessibilityRole="button" onPress={() => {
          const trimmedNumber = contactNumber.trim();
          if (trimmedNumber && !/^\+?[0-9\s().-]{7,20}$/.test(trimmedNumber)) {
            Alert.alert('Check the number', 'Enter a valid phone number including the country code if needed.');
            return;
          }
          void updatePreferences({ contactName: contactName.trim(), contactNumber: trimmedNumber });
          Alert.alert('Saved', 'Your emergency contact was saved on this device.');
        }} style={({ pressed }) => [styles.saveButton, { backgroundColor: colors.primary, opacity: pressed ? 0.75 : 1 }]}>
          <Text style={[styles.saveText, { color: colors.primaryForeground }]}>SAVE CONTACT</Text>
        </Pressable>
        <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>Calls and texts open your phone’s apps. You confirm the call or send the message yourself.</Text>
      </View>

      <SectionLabel label="Location" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow icon="location" title="Share location during an SOS" detail="Uses foreground device location while the app is active." value={preferences.locationSharing} onValueChange={(value) => void updatePreferences({ locationSharing: value })} colors={colors} />
        <View style={[styles.separator, { backgroundColor: colors.border }]} />
        <Pressable accessibilityRole="button" onPress={() => void requestLocationPermission()} style={({ pressed }) => [styles.permissionRow, { opacity: pressed ? 0.7 : 1 }]}>
          <Octicons name="shield-check" size={19} color={colors.accentForeground} />
          <View style={styles.permissionCopy}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Location permission</Text>
            <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>{locationPermission === 'granted' ? 'Allowed on this device' : 'Tap to review permission'}</Text>
          </View>
          <Octicons name="chevron-right" size={17} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <SectionLabel label="Discreet mode" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow icon="eye-closed" title="Use a quieter interface" detail="Keeps the same emergency workflow with less visual emphasis." value={preferences.discreetMode} onValueChange={(value) => void updatePreferences({ discreetMode: value })} colors={colors} />
      </View>

      <View style={[styles.footerNote, { backgroundColor: colors.secondary }]}>
        <Octicons name="info" size={17} color={colors.mutedForeground} />
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>SafeSOS is a student prototype. It does not guarantee alert delivery, background location tracking, emergency dispatch, or responder assistance.</Text>
      </View>
    </ScrollView>
  );
}

function SectionLabel({ label, colors }: { label: string; colors: ReturnType<typeof useColors> }) {
  return <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{label.toUpperCase()}</Text>;
}

function SettingRow({ icon, title, detail, value, onValueChange, colors }: { icon: React.ComponentProps<typeof Octicons>['name']; title: string; detail: string; value: boolean; onValueChange: (value: boolean) => void; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.settingRow}>
      <Octicons name={icon} size={19} color={colors.accentForeground} />
      <View style={styles.settingCopy}>
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>{detail}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.border, true: colors.accentForeground }} thumbColor={colors.foreground} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 13 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  headerCopy: { gap: 2 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 1.4 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 30, letterSpacing: -0.8 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, marginBottom: 8 },
  sectionLabel: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 1.3, marginTop: 7 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  fieldLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  fieldHint: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17, marginTop: 4 },
  inputRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  input: { flex: 1, minHeight: 46, borderWidth: 1, borderRadius: 9, paddingHorizontal: 13, fontFamily: 'Inter_500Medium', fontSize: 15 },
  saveButton: { minHeight: 46, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  saveText: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 0.6 },
  separator: { height: 1, width: '100%' },
  permissionRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  permissionCopy: { flex: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  settingCopy: { flex: 1 },
  footerNote: { borderRadius: 13, padding: 15, flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  footerText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17 },
});