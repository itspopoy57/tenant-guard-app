import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors } from '../../theme';

export default function ReportStatusUpdateCard({
  statusUpdating,
  onMarkFixed,
  onMarkOpen,
}) {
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
        Did it get fixed?
      </Text>

      <Text
        style={{
          color: '#6b7280',
          fontSize: 13,
          lineHeight: 18,
        }}
      >
        Update the status. This helps future renters understand
        if the landlord actually solved the problem.
      </Text>

      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {/* Fixed button */}
        <TouchableOpacity
          disabled={statusUpdating}
          onPress={onMarkFixed}
          style={{
            flex: 1,
            backgroundColor: '#d1fae5', // green-100
            borderColor: '#10b981',     // green-500
            borderWidth: 1,
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: statusUpdating ? 0.6 : 1,
          }}
        >
          {statusUpdating ? (
            <ActivityIndicator color="#065f46" />
          ) : (
            <Text
              style={{
                color: '#065f46', // green-800
                fontWeight: '600',
                fontSize: 15,
              }}
            >
              Fixed ✅
            </Text>
          )}
        </TouchableOpacity>

        {/* Still not fixed button */}
        <TouchableOpacity
          disabled={statusUpdating}
          onPress={onMarkOpen}
          style={{
            flex: 1,
            backgroundColor: '#fee2e2', // red-100
            borderColor: '#ef4444',     // red-500
            borderWidth: 1,
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: statusUpdating ? 0.6 : 1,
          }}
        >
          {statusUpdating ? (
            <ActivityIndicator color="#991b1b" />
          ) : (
            <Text
              style={{
                color: '#991b1b', // red-800
                fontWeight: '600',
                fontSize: 15,
              }}
            >
              Still not fixed 🚫
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
