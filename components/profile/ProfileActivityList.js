import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { colors, textStyles } from '../../theme';

export default function ProfileActivityList({ loading, activity, navigation }) {
  // activity?.reports is an array of the user's reports
  const reports = activity?.reports || [];

  // helper to safely grab preview text + address
  function renderReportPreview(r) {
    const addressLine = r.property?.address || 'Unknown address';
    const rawText = (r.text || r.description || '').trim();
    const preview = rawText.length > 80 ? rawText.slice(0, 80) + '…' : rawText || '(no details)';

    return (
      <TouchableOpacity
        key={r.id}
        onPress={() =>
          navigation.navigate('ReportDetails', { reportId: r.id })
        }
        style={{
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 8,
          padding: 12,
        }}
      >
        <Text
          style={{
            fontWeight: '600',
            color: colors.textMain,
            fontSize: 15,
            marginBottom: 4,
          }}
        >
          {addressLine}
        </Text>
        <Text
          style={{
            color: colors.textDim,
            fontSize: 13,
            lineHeight: 18,
          }}
        >
          {preview}
        </Text>
      </TouchableOpacity>
    );
  }

  // --- main render ---
  return (
    <View style={{ paddingHorizontal: 16, marginBottom: 24 }}>
      {/* Section title */}
      <Text
        style={[
          textStyles.sectionTitle,
          { marginBottom: 12, color: colors.textMain },
        ]}
      >
        Recent Activity
      </Text>

      {/* Loading state */}
      {loading ? (
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            marginBottom: 16,
            alignItems: 'center',
          }}
        >
          <ActivityIndicator color={colors.primary} />
          <Text
            style={[
              textStyles.dim,
              { marginTop: 8, fontSize: 14 },
            ]}
          >
            Loading…
          </Text>
        </View>
      ) : reports.length > 0 ? (
        // Show up to 3 recent reports
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            marginBottom: 16,
            gap: 12,
          }}
        >
          {reports.slice(0, 3).map(renderReportPreview)}
        </View>
      ) : (
        // empty state
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontWeight: '600',
              fontSize: 16,
              color: colors.textMain,
              marginBottom: 8,
            }}
          >
            You haven't reported anything yet
          </Text>
          <Text
            style={[
              textStyles.dim,
              { fontSize: 14, lineHeight: 20 },
            ]}
          >
            See something unsafe, broken, or sketchy? Report it from the
            property screen — you'll help the next renter.
          </Text>
        </View>
      )}

      {/* Always-visible CTA: View all your reports */}
      <TouchableOpacity
        onPress={() => navigation.navigate('MyReports')}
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
            fontSize: 16,
            color: colors.textMain,
            marginBottom: 4,
          }}
        >
          View all your reports
        </Text>
        <Text
          style={[
            textStyles.dim,
            { fontSize: 14, lineHeight: 20 },
          ]}
        >
          See everything you've reported, check if it’s fixed, and tap
          in for details.
        </Text>
      </TouchableOpacity>
    </View>
  );
}
