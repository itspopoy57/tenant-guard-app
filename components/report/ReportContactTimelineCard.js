import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import api from '../../lib/api';
import { colors } from '../../theme';

// Friendlier status text
function statusToHuman(s) {
  switch (s) {
    case 'reported':
      return 'We told the landlord about the problem';
    case 'promised_fix':
      return 'Landlord promised to fix it';
    case 'ignored':
      return 'No response / ignored';
    default:
      return 'Update logged';
  }
}

export default function ReportContactTimelineCard({
  reportId,
  onAddPress,
}) {
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get(`/reports/${reportId}/contacts`);
        const data = res.data?.data || res.data || [];
        if (mounted) setContacts(data);
      } catch (err) {
        console.log('timeline load error', err.response?.data || err.message);
        if (mounted) setContacts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [reportId]);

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
          color: '#0f172a',
        }}
      >
        What the landlord said
      </Text>

      {loading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: '#6b7280', fontSize: 14 }}>Loading…</Text>
        </View>
      ) : contacts.length === 0 ? (
        <Text
          style={{
            color: '#6b7280',
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          Nobody has logged any contact with the landlord yet.
        </Text>
      ) : (
        contacts.map((entry) => (
          <View
            key={entry.id}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              padding: 12,
              backgroundColor: '#fff',
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                fontSize: 14,
                color: '#0f172a',
                marginBottom: 4,
              }}
            >
              {statusToHuman(entry.status)}
            </Text>

            {entry.note ? (
              <Text
                style={{
                  color: '#0f172a',
                  fontSize: 14,
                  lineHeight: 20,
                  marginBottom: 6,
                }}
              >
                {entry.note}
              </Text>
            ) : null}

            <Text
              style={{
                fontSize: 12,
                color: '#6b7280',
              }}
            >
              {new Date(entry.createdAt).toLocaleString()}
              {entry.user?.email ? ` · by ${entry.user.email}` : ''}
            </Text>
          </View>
        ))
      )}

      {/* 👇 bring back button */}
      <TouchableOpacity
        onPress={onAddPress}
        style={{
          backgroundColor: colors.primary,
          borderRadius: 8,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontWeight: '600',
            fontSize: 16,
          }}
        >
          Log contact attempt
        </Text>
      </TouchableOpacity>
    </View>
  );
}
