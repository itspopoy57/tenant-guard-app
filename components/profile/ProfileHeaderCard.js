import React from 'react';
import { View, Text } from 'react-native';
import { colors, textStyles } from '../../theme';

export default function ProfileHeaderCard({ user, counts }) {
  const { reports = 0, ratings = 0, confirmations = 0 } = counts || {};

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 16,
      }}
    >
      <Text style={{ fontSize: 24, fontWeight: '700', color: colors.textMain }}>
        {user?.email || 'you@tenant.com'}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          marginVertical: 12,
        }}
      >
        <View
          style={{
            backgroundColor: '#d1fae5',
            borderColor: '#10b981',
            borderWidth: 1,
            borderRadius: 999,
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: '#065f46', fontWeight: '600' }}>✅ Verified tenant</Text>
        </View>

        <View
          style={{
            backgroundColor: '#d1fae5',
            borderColor: '#10b981',
            borderWidth: 1,
            borderRadius: 999,
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: '#065f46', fontWeight: '600' }}>
            Community safety role
          </Text>
        </View>
      </View>

      <Text style={[textStyles.dim, { marginBottom: 16 }]}>
        You’re helping other renters stay safe and avoid predatory landlords.
      </Text>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <StatBox label="Reports filed" value={reports} />
        <StatBox label="Issues confirmed" value={confirmations} />
        <StatBox label="Ratings posted" value={ratings} />
      </View>
    </View>
  );
}

function StatBox({ label, value }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        paddingVertical: 10,
        marginHorizontal: 4,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: '600', color: colors.textMain }}>{value}</Text>
      <Text style={{ color: colors.textDim, fontSize: 13 }}>{label}</Text>
    </View>
  );
}
