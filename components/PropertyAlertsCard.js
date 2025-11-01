import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';
import { colors, textStyles } from '../theme';
import api from '../lib/api';

export default function PropertyAlertsCard({ propertyId, navigation }) {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState({ count: 0, examples: [] });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get(`/properties/${propertyId}/alerts`);
        const data = res.data?.data || res.data || { count: 0, examples: [] };
        if (active) setAlerts(data);
      } catch (err) {
        console.log('alerts load error', err.response?.data || err.message);
        if (active) setAlerts({ count: 0, examples: [] });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [propertyId]);

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={{ color: colors.textDim, fontSize: 14 }}>
          Checking recent issues…
        </Text>
      </View>
    );
  }

  // no serious recent alerts? show nothing
  if (!alerts.count || alerts.count === 0) {
    return null;
  }

  // Build preview text (2-3 examples max)
  const previewList = alerts.examples.slice(0, 2);
  const previewText = previewList.join(' • ');

  return (
    <View
      style={{
        backgroundColor: '#fef2f2', // light red background
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ef4444', // red border
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
        gap: 8,
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: '700',
          color: '#991b1b', // dark red text
        }}
      >
        ⚠ {alerts.count} serious issue
        {alerts.count === 1 ? '' : 's'} reported recently
      </Text>

      {previewText ? (
        <Text
          style={{
            fontSize: 14,
            lineHeight: 20,
            color: '#991b1b',
          }}
        >
          {previewText}
          {alerts.examples.length > 2 ? '…' : ''}
        </Text>
      ) : null}

      <TouchableOpacity
        style={{
          alignSelf: 'flex-start',
          backgroundColor: '#fff',
          borderColor: '#ef4444',
          borderWidth: 1,
          borderRadius: 8,
          paddingVertical: 8,
          paddingHorizontal: 12,
        }}
        onPress={() => {
          // Shortcut: just navigate user to the Reports section of this building.
          // Right now your Property screen shows all reports already,
          // so we’ll scroll there by just navigating to Property.
          navigation.navigate('Property', { id: propertyId });
        }}
      >
        <Text
          style={{
            fontSize: 14,
            fontWeight: '600',
            color: '#991b1b',
          }}
        >
          View all reports →
        </Text>
      </TouchableOpacity>
    </View>
  );
}
