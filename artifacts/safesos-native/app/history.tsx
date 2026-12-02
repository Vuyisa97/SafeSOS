import { Octicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { useColors } from '@/hooks/useColors';
import { useSafeSOS, EmergencyRecord } from '@/state/SafeSOSContext';

const statusLabels: Record<EmergencyRecord['status'], string> = {
  ACTIVE: 'Active',
  ACKNOWLEDGED: 'Acknowledged',
  RESPONDING: 'Responding',
  RESOLVED: 'Resolved',
  CANCELLED: 'Cancelled',
};

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { history } = useSafeSOS();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.content, { paddingTop: topInset + 16, paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <IconButton name="arrow-left" label="Go back" onPress={() => router.back()} />
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>PRIVATE ON THIS DEVICE</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>History</Text>
        </View>
      </View>
      <Text style={[styles.description, { color: colors.mutedForeground }]}>Past alerts are stored locally in this prototype. They are not visible to another person or authority.</Text>
      {history.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Octicons name="history" size={26} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No emergency history</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Completed and cancelled alerts will appear here.</Text>
        </View>
      ) : history.map((item) => (
        <View key={item.id} style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.itemTop}>
            <View style={[styles.typeIcon, { backgroundColor: colors.secondary }]}>
              <Octicons name="shield" size={18} color={colors.primary} />
            </View>
            <View style={styles.itemCopy}>
              <Text style={[styles.itemTitle, { color: colors.foreground }]}>{formatEmergencyType(item.type)}</Text>
              <Text style={[styles.itemDate, { color: colors.mutedForeground }]}>{formatDate(item.createdAt)}</Text>
            </View>
            <Text style={[styles.status, { color: item.status === 'CANCELLED' ? colors.mutedForeground : colors.accentForeground }]}>{statusLabels[item.status]}</Text>
          </View>
          <View style={[styles.metaRow, { borderTopColor: colors.border }]}>
            <Octicons name={item.location ? 'location' : 'x-circle'} size={14} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.location ? 'Location captured' : 'No location captured'}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function formatEmergencyType(type: EmergencyRecord['type']) {
  return type.split('_').map((word) => `${word.charAt(0)}${word.slice(1).toLowerCase()}`).join(' ');
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp));
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  headerCopy: { gap: 2 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 1.4 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 30, letterSpacing: -0.8 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, marginBottom: 4 },
  empty: { minHeight: 210, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  item: { borderWidth: 1, borderRadius: 16, padding: 15, gap: 14 },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  typeIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemCopy: { flex: 1, gap: 4 },
  itemTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  itemDate: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  status: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  metaRow: { borderTopWidth: 1, paddingTop: 11, flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaText: { fontFamily: 'Inter_400Regular', fontSize: 11 },
});