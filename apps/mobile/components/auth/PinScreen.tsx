import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useAuth } from '../../lib/AuthContext';
import { GlassCard } from '../ui/GlassCard';
import { ThemeColors, darkTheme, lightTheme } from '../../lib/theme';

interface PinScreenProps {
  themeMode: 'light' | 'dark';
}

export function PinScreen({ themeMode }: PinScreenProps) {
  const { callRep, unlockWithPin, logout, setPin } = useAuth();
  const [pin, setPinState] = useState('');
  const [error, setError] = useState('');

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;
  const isDark = themeMode === 'dark';

  const isSettingPin = callRep && !callRep.quick_pin;

  const handleKeyPress = async (key: string) => {
    setError('');
    if (pin.length < 4) {
      const newPin = pin + key;
      setPinState(newPin);

      if (newPin.length === 4) {
        if (isSettingPin) {
          // Setting a new pin
          try {
            await setPin(newPin);
            // After setting, they are automatically unlocked because isPinLocked will be false in Context?
            // Actually, we need to unlock them if we just set it.
            await unlockWithPin(newPin);
          } catch (e) {
             setError('Failed to set PIN');
             setPinState('');
          }
        } else {
          // Unlocking
          const success = await unlockWithPin(newPin);
          if (!success) {
            setError('Incorrect PIN');
            setPinState('');
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setPinState(prev => prev.slice(0, -1));
    setError('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          {isSettingPin ? 'Create Quick PIN' : 'Enter Quick PIN'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {callRep?.name}
        </Text>

        <View style={styles.pinDotsContainer}>
          {[0, 1, 2, 3].map(i => (
            <View
              key={i}
              style={[
                styles.pinDot,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' },
                pin.length > i && { backgroundColor: theme.primary }
              ]}
            />
          ))}
        </View>

        {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}

        <View style={styles.keypad}>
          {[
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
            ['', '0', 'del'],
          ].map((row, rIdx) => (
            <View key={rIdx} style={styles.keypadRow}>
              {row.map((key, cIdx) => (
                <TouchableOpacity
                  key={cIdx}
                  style={styles.keypadBtn}
                  onPress={() => {
                    if (key === 'del') handleDelete();
                    else if (key !== '') handleKeyPress(key);
                  }}
                  disabled={key === ''}
                >
                  <Text style={[styles.keypadBtnText, { color: theme.text }]}>
                    {key === 'del' ? '⌫' : key}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={[styles.logoutText, { color: theme.textMuted }]}>Log in as different user</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
  },
  pinDotsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  error: {
    fontSize: 14,
    marginBottom: 16,
    fontWeight: '600',
  },
  keypad: {
    width: '100%',
    gap: 16,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  keypadBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  keypadBtnText: {
    fontSize: 28,
    fontWeight: '500',
  },
  logoutBtn: {
    marginTop: 48,
    padding: 12,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
