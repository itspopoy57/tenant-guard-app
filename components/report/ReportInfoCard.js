// components/report/ReportInfoCard.js
import { View, Text, Image } from 'react-native';
import { colors } from '../../theme';

export default function ReportInfoCard({ cat, sev, status, bodyText, mediaUrl, reporterEmail, renderStatusBadge }) {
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
      {/* category + severity */}
      <Text
        style={{
          fontSize: 16,
          fontWeight: '700',
          color: '#0f172a',
          marginBottom: 4,
        }}
      >
        [{cat}] severity {sev}/5
      </Text>

      {/* status pill */}
      {renderStatusBadge(status || 'open')}

      {/* body text */}
      <Text
        style={{
          fontSize: 15,
          color: '#0f172a',
          lineHeight: 20,
          marginBottom: 12,
        }}
      >
        {bodyText}
      </Text>

      {/* photo */}
      {mediaUrl ? (
        <Image
          source={{ uri: mediaUrl }}
          style={{
            width: '100%',
            height: 200,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 12,
          }}
          resizeMode="cover"
        />
      ) : null}

      {/* reporter */}
      <Text
        style={{
          color: '#6b7280',
          fontSize: 12,
        }}
      >
        Reported by {reporterEmail || 'anonymous'}
      </Text>
    </View>
  );
}
