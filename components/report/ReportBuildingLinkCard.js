// components/report/ReportBuildingLinkCard.js
import { View, Text, TouchableOpacity } from 'react-native';
import { colors } from '../../theme';

export default function ReportBuildingLinkCard({ onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontWeight: '600',
          fontSize: 15,
          color: '#0f172a',
          marginBottom: 4,
        }}
      >
        View this building
      </Text>
      <Text style={{ color: '#6b7280', fontSize: 13, lineHeight: 18 }}>
        Go to full property page → ratings, all issues, rent check
      </Text>
    </TouchableOpacity>
  );
}
