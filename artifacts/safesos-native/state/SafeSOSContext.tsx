import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

export type EmergencyType = 'GENERAL' | 'POLICE' | 'MEDICAL' | 'FIRE' | 'PERSONAL_SAFETY' | 'ACCIDENT';
export type EmergencyStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESPONDING' | 'RESOLVED' | 'CANCELLED';

export type LocationSnapshot = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
};

export type EmergencyRecord = {
  id: string;
  type: EmergencyType;
  status: EmergencyStatus;
  createdAt: number;
  location: LocationSnapshot | null;
  locationSource: 'current' | 'unavailable';
  callAttempted: boolean;
};

export type SafetyPreferences = {
  emergencyNumber: string;
  contactName: string;
  contactNumber: string;
  discreetMode: boolean;
  locationSharing: boolean;
};

type SafeSOSContextValue = {
  isReady: boolean;
  activeEmergency: EmergencyRecord | null;
  history: EmergencyRecord[];
  preferences: SafetyPreferences;
  isLocationLoading: boolean;
  locationError: string | null;
  locationPermission: Location.PermissionStatus | null;
  activateEmergency: (type?: EmergencyType) => Promise<void>;
  updateEmergencyStatus: (status: EmergencyStatus) => Promise<void>;
  cancelEmergency: () => Promise<void>;
  resolveEmergency: () => Promise<void>;
  markCallAttempted: () => Promise<void>;
  updatePreferences: (next: Partial<SafetyPreferences>) => Promise<void>;
  requestLocationPermission: () => Promise<Location.PermissionStatus>;
  refreshLocation: () => Promise<LocationSnapshot | null>;
};

const ACTIVE_KEY = '@safesos/active';
const HISTORY_KEY = '@safesos/history';
const PREFERENCES_KEY = '@safesos/preferences';

const DEFAULT_PREFERENCES: SafetyPreferences = {
  emergencyNumber: '112',
  contactName: '',
  contactNumber: '',
  discreetMode: false,
  locationSharing: true,
};

const SafeSOSContext = createContext<SafeSOSContextValue | null>(null);

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function SafeSOSProvider({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(false);
  const [activeEmergency, setActiveEmergency] = useState<EmergencyRecord | null>(null);
  const [history, setHistory] = useState<EmergencyRecord[]>([]);
  const [preferences, setPreferences] = useState<SafetyPreferences>(DEFAULT_PREFERENCES);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationPermission, setLocationPermission] = useState<Location.PermissionStatus | null>(null);

  useEffect(() => {
    async function hydrate() {
      const [storedActive, storedHistory, storedPreferences] = await Promise.all([
        AsyncStorage.getItem(ACTIVE_KEY),
        AsyncStorage.getItem(HISTORY_KEY),
        AsyncStorage.getItem(PREFERENCES_KEY),
      ]);
      if (storedActive) setActiveEmergency(JSON.parse(storedActive) as EmergencyRecord);
      if (storedHistory) setHistory(JSON.parse(storedHistory) as EmergencyRecord[]);
      if (storedPreferences) setPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(storedPreferences) });
      setIsReady(true);
    }
    void hydrate();
  }, []);

  const persistHistory = async (nextHistory: EmergencyRecord[]) => {
    setHistory(nextHistory);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
  };

  const requestLocationPermission = async () => {
    if (LocationPermissionUnavailable()) {
      setLocationError('Location access is unavailable in this environment.');
      return Location.PermissionStatus.DENIED;
    }
    const result = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(result.status);
    if (result.status !== Location.PermissionStatus.GRANTED) {
      setLocationError('Location access was not granted. The SOS can still be created without a current location.');
    } else {
      setLocationError(null);
    }
    return result.status;
  };

  const refreshLocation = async () => {
    setIsLocationLoading(true);
    setLocationError(null);
    try {
      const permission = locationPermission ?? await requestLocationPermission();
      if (permission !== Location.PermissionStatus.GRANTED) return null;
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      };
    } catch {
      setLocationError('Current location is unavailable. The alert will be created without GPS.');
      return null;
    } finally {
      setIsLocationLoading(false);
    }
  };

  const activateEmergency = async (type: EmergencyType = 'GENERAL') => {
    if (activeEmergency) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    const location = preferences.locationSharing ? await refreshLocation() : null;
    const next: EmergencyRecord = {
      id: makeId(),
      type,
      status: 'ACTIVE',
      createdAt: Date.now(),
      location,
      locationSource: location ? 'current' : 'unavailable',
      callAttempted: false,
    };
    setActiveEmergency(next);
    await AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(next));
  };

  const updateEmergencyStatus = async (status: EmergencyStatus) => {
    if (!activeEmergency) return;
    const next = { ...activeEmergency, status };
    setActiveEmergency(next);
    await AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(next));
  };

  const finishEmergency = async (status: 'RESOLVED' | 'CANCELLED') => {
    if (!activeEmergency) return;
    const finished = { ...activeEmergency, status };
    const nextHistory = [finished, ...history].slice(0, 20);
    await persistHistory(nextHistory);
    setActiveEmergency(null);
    await AsyncStorage.removeItem(ACTIVE_KEY);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const markCallAttempted = async () => {
    if (!activeEmergency) return;
    const next = { ...activeEmergency, callAttempted: true };
    setActiveEmergency(next);
    await AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(next));
  };

  const updatePreferences = async (next: Partial<SafetyPreferences>) => {
    const updated = { ...preferences, ...next };
    setPreferences(updated);
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(updated));
  };

  const value = useMemo<SafeSOSContextValue>(() => ({
    isReady,
    activeEmergency,
    history,
    preferences,
    isLocationLoading,
    locationError,
    locationPermission,
    activateEmergency,
    updateEmergencyStatus,
    cancelEmergency: () => finishEmergency('CANCELLED'),
    resolveEmergency: () => finishEmergency('RESOLVED'),
    markCallAttempted,
    updatePreferences,
    requestLocationPermission,
    refreshLocation,
  }), [activeEmergency, history, isLocationLoading, isReady, locationError, locationPermission, preferences]);

  return <SafeSOSContext.Provider value={value}>{children}</SafeSOSContext.Provider>;
}

export function useSafeSOS() {
  const context = useContext(SafeSOSContext);
  if (!context) throw new Error('useSafeSOS must be used inside SafeSOSProvider');
  return context;
}

function LocationPermissionUnavailable() {
  return typeof Location.requestForegroundPermissionsAsync !== 'function';
}