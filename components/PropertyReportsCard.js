import { View, Text, Image, TouchableOpacity } from 'react-native';
import { colors, textStyles } from '../theme';

export default function PropertyReportsCard({ reports, onConfirm }) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <Text style={[textStyles.sectionTitle, { marginBottom: 8 }]}>
        Reported Issues ({reports?.length || 0})
      </Text>

      {!reports || reports.length === 0 ? (
        <Text style={textStyles.dim}>No issues reported yet.</Text>
      ) : (
        reports.map((r) => (
          <View
            key={r.id}
            style={{
              borderTopWidth: 1,
              borderColor: colors.border,
              paddingTop: 12,
              marginTop: 12,
              gap: 8,
            }}
          >
            {/* category / severity */}
            <Text
              style={{
                fontWeight: '600',
                color: colors.textMain,
                fontSize: 15,
              }}
            >
              [{r.category}] severity {r.severity}/5
            </Text>

            {/* text description */}
            <Text
              style={{
                fontSize: 14,
                color: colors.textMain,
                lineHeight: 20,
              }}
            >
              {r.text}
            </Text>

            {/* photo */}
            {r.mediaUrl ? (
              <Image
                source={{ uri: r.mediaUrl }}
                style={{
                  width: '100%',
                  height: 180,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                resizeMode="cover"
              />
            ) : null}

            {/* reporter */}
            <Text
              style={{
                fontSize: 12,
                color: colors.textDim,
              }}
            >
              Reported by {r.user?.email || 'anonymous'}
            </Text>

            {/* confirmation row */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: '#F8FAFC',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                marginTop: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textMain,
                  flexShrink: 1,
                }}
              >
                Confirmed by{' '}
                <Text style={{ fontWeight: '600' }}>
                  {r._confirmationsCount ??
                    r.confirmationsCount ??
                    0}
                </Text>{' '}
                tenant
                {(r._confirmationsCount ??
                  r.confirmationsCount ??
                  0) === 1
                  ? ''
                  : 's'}
              </Text>

              <TouchableOpacity
                onPress={() => onConfirm(r.id)}
                style={{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  marginLeft: 8,
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: colors.textMain,
                  }}
                >
                  I have this too
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
