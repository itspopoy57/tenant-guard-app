import { View, Text } from 'react-native';
import { colors, textStyles } from '../theme';

function scoreColor(avg) {
  if (avg >= 4) return colors.success;
  if (avg >= 3) return colors.warning;
  return colors.danger;
}

export default function PropertyRatingsCard({ ratings }) {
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
        Tenant Ratings ({ratings?.length || 0})
      </Text>

      {!ratings || ratings.length === 0 ? (
        <Text style={textStyles.dim}>No ratings yet.</Text>
      ) : (
        ratings.map((r) => (
          <View
            key={r.id}
            style={{
              borderTopWidth: 1,
              borderColor: colors.border,
              paddingTop: 12,
              marginTop: 12,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                color: scoreColor(r.overall),
                fontSize: 15,
              }}
            >
              {'⭐'.repeat(r.overall)}{' '}
              <Text
                style={{
                  color: colors.textDim,
                  fontWeight: '400',
                }}
              >
                {r.user?.email ? `by ${r.user.email}` : ''}
              </Text>
            </Text>

            {Array.isArray(r.pros) && r.pros.length > 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 8,
                }}
              >
                {r.pros.map((tag, i) => (
                  <View
                    key={i}
                    style={{
                      borderWidth: 1,
                      borderColor: '#10b981',
                      backgroundColor: '#d1fae5',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 12,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.textMain,
                      }}
                    >
                      + {tag}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {Array.isArray(r.cons) && r.cons.length > 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 8,
                }}
              >
                {r.cons.map((tag, i) => (
                  <View
                    key={i}
                    style={{
                      borderWidth: 1,
                      borderColor: '#ef4444',
                      backgroundColor: '#fee2e2',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 12,
                    }}
                  >
                      <Text
                        style={{
                          fontSize: 12,
                          color: colors.textMain,
                        }}
                      >
                        − {tag}
                      </Text>
                  </View>
                ))}
              </View>
            )}

            {r.note ? (
              <Text
                style={{
                  marginTop: 8,
                  fontSize: 14,
                  color: colors.textMain,
                  lineHeight: 20,
                }}
              >
                {r.note}
              </Text>
            ) : null}
          </View>
        ))
      )}
    </View>
  );
}
