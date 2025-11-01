// app/components/PropertyHeaderCard.js
import { View, Text, TouchableOpacity } from 'react-native';
import { colors, textStyles } from '../theme';

export default function PropertyHeaderCard({
  p,
  saved,
  saving,
  onToggleSave,
}) {
  if (!p) return null;

  const issuesCount = (p.reports && p.reports.length) || 0;

  // simple star look
  const starLabel = saving
    ? 'Saving…'
    : saved
    ? 'Saved'
    : 'Save';

  const starIcon = saved ? '★' : '☆'; // filled vs hollow

  const starColor = saved
    ? '#facc15' // yellow-400
    : colors.textMain;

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
      {/* top row: address + save button */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 12,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <View style={{ flexShrink: 1, flexGrow: 1, minWidth: 0 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '700',
              color: colors.textMain,
              marginBottom: 4,
            }}
            numberOfLines={2}
          >
            {p.address}
          </Text>

          <Text
            style={{
              color: colors.textDim,
              fontSize: 14,
              lineHeight: 18,
            }}
            numberOfLines={2}
          >
            {p.city} QC {p.postalCode}
          </Text>
        </View>

        {/* Save / Saved button */}
        <TouchableOpacity
          disabled={saving}
          onPress={onToggleSave}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: '#fff',
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            flexDirection: 'row',
            alignItems: 'center',
            opacity: saving ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '700',
              marginRight: 6,
              color: starColor,
            }}
          >
            {starIcon}
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: colors.textMain,
            }}
          >
            {starLabel}
          </Text>
        </TouchableOpacity>
      </View>

      {/* stats row under it */}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {/* reports pill */}
        <View
          style={{
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 12,
          }}
        >
          <Text
            style={{
              fontWeight: '600',
              color: colors.textMain,
              fontSize: 15,
            }}
          >
            {issuesCount} reports
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: colors.textDim,
            }}
          >
            tenant issues
          </Text>
        </View>

        {/* average rating pill if available */}
        {p.ratingsSummary && (
          <View
            style={{
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingVertical: 8,
              paddingHorizontal: 12,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                color: colors.textMain,
                fontSize: 15,
              }}
            >
              ⭐ {p.ratingsSummary.avg.toFixed(1)} / 5
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.textDim,
              }}
            >
              tenant rating
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
