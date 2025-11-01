import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import { colors } from '../theme';

/**
 * Props:
 *  - propertyId (string)
 */
export default function PropertyResidentCard({ propertyId }) {
  const [loading, setLoading] = useState(true);
  const [claimed, setClaimed] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState(null);

  // 1. check claim status on mount
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);

        const token = await SecureStore.getItemAsync('token');
        if (!token) {
          // not logged in = let them claim later, show the card
          setClaimed(false);
          return;
        }

        const res = await api.get(`/properties/${propertyId}/claim-status`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // backend returns { data: { claimed: boolean } }
        const claimedVal =
          res.data?.data?.claimed ??
          res.data?.claimed ??
          false;

        setClaimed(claimedVal);
      } catch (err) {
        // if backend sent 401 because of auth middleware, we still want to show CTA
        // so don't hard-crash UI
        console.log('claim-status error', err.response?.data || err.message);
        setClaimed(false);
        setError(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [propertyId]);

  // 2. user taps "Yes, I live here"
  async function handleClaim() {
    try {
      setClaiming(true);
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Sign in required', 'Please log in again.');
        setClaiming(false);
        return;
      }

      const res = await api.post(
        `/properties/${propertyId}/claim`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const ok =
        res.data?.data?.claimed ??
        res.data?.claimed ??
        false;

      if (ok) {
        setClaimed(true);
        Alert.alert('Thanks', 'You’re marked as living here.');
      } else {
        Alert.alert('Error', 'Could not confirm.');
      }
    } catch (err) {
      console.log('claim POST error', err.response?.data || err.message);
      Alert.alert('Error', 'Could not confirm.');
    } finally {
      setClaiming(false);
    }
  }

  // loading state for the little card only
  if (loading) {
    return (
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 16,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: colors.textMain, fontSize: 14 }}>
            Checking residents…
          </Text>
        </View>
      </View>
    );
  }

  // if it's already claimed, show green "You live here"
  if (claimed) {
    return (
      <View
        style={{
          backgroundColor: '#ecfdf5', // green-50
          borderColor: '#10b981',     // green-500
          borderWidth: 1,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <Text
          style={{
            color: '#065f46',        // green-800
            fontWeight: '600',
            fontSize: 15,
            marginBottom: 4,
          }}
        >
          You live here 🏠
        </Text>
        <Text
          style={{
            color: '#065f46',
            fontSize: 13,
            lineHeight: 18,
          }}
        >
          Thanks. This helps other renters trust these reports.
        </Text>
      </View>
    );
  }

  // if not claimed yet, show CTA
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        gap: 12,
      }}
    >
      <Text
        style={{
          fontWeight: '600',
          fontSize: 15,
          color: colors.textMain,
        }}
      >
        Do you live here?
      </Text>

      <Text
        style={{
          color: colors.textMain,
          fontSize: 13,
          lineHeight: 18,
        }}
      >
        Tap below to verify you’re a current tenant. This boosts trust for future renters.
      </Text>

      <TouchableOpacity
        disabled={claiming}
        onPress={handleClaim}
        style={{
          backgroundColor: colors.primary,
          opacity: claiming ? 0.6 : 1,
          borderRadius: 8,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontWeight: '600',
            fontSize: 15,
          }}
        >
          {claiming ? 'Saving…' : 'Yes, I live here'}
        </Text>
      </TouchableOpacity>

      {error ? (
        <Text style={{ color: '#dc2626', fontSize: 12 }}>
          {String(error)}
        </Text>
      ) : null}
    </View>
  );
}
