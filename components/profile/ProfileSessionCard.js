import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors, textStyles } from '../../theme';

export default function ProfileSessionCard({ onSignOut }) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        marginTop: 16,
      }}
    >
      <Text style={[textStyles.sectionTitle, { marginBottom: 12 }]}>
        Session
      </Text>

      <TouchableOpacity
        onPress={onSignOut}
        style={{
          backgroundColor: '#fee2e2',
          borderColor: '#ef4444',
          borderWidth: 1,
          borderRadius: 8,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#b91c1c',
            fontWeight: '600',
            fontSize: 16,
          }}
        >
          Sign out
        </Text>
      </TouchableOpacity>
    </View>
  );
}
