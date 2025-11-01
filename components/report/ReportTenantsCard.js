import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors } from '../../theme';

export default function ReportTenantsCard({
  confirmations,
  confirming,
  onConfirm,
}) {
  // Build human sentence based on how many people confirmed.
  let line;
  if (!confirmations || confirmations === 0) {
    line = "No one else has confirmed this yet.";
  } else if (confirmations === 1) {
    line = "1 other renter said they have this problem too.";
  } else {
    line = `${confirmations} other renters said they have this problem too.`;
  }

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
          color: '#0f172a', // slate-900
        }}
      >
        Other renters reported this
      </Text>

      <Text
        style={{
          color: '#0f172a',
          fontSize: 14,
          lineHeight: 20,
        }}
      >
        {line}
      </Text>

      <TouchableOpacity
        disabled={confirming}
        onPress={onConfirm}
        style={{
          backgroundColor: colors.primary,
          opacity: confirming ? 0.5 : 1,
          borderRadius: 8,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        {confirming ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={{
              color: '#fff',
              fontWeight: '600',
              fontSize: 16,
            }}
          >
            I have this problem too
          </Text>
        )}
      </TouchableOpacity>

      <Text
        style={{
          fontSize: 12,
          color: '#6b7280', // gray-500
          lineHeight: 18,
          textAlign: 'center',
        }}
      >
        We only use this to count how many renters are affected.
        Your email is never shown to the landlord.
      </Text>
    </View>
  );
}
