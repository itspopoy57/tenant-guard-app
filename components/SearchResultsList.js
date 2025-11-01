import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors, textStyles } from '../theme';

// little card for each building row in the list
function ResultCard({ item, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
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
        {item.address || 'Unknown address'}
      </Text>

      <Text
        style={{
          color: colors.textDim,
          fontSize: 14,
        }}
      >
        {item.city} {item.province} {item.postalCode}
      </Text>

      {/* quick stats preview if backend returns them */}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 12,
        }}
      >
        {item.ratingsSummary ? (
          <View
            style={{
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingVertical: 6,
              paddingHorizontal: 10,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                color: colors.textMain,
                fontSize: 14,
              }}
            >
              ⭐ {Number(item.ratingsSummary.avg).toFixed(1)} / 5
            </Text>
            <Text style={{ fontSize: 12, color: colors.textDim }}>
              {item.ratingsSummary.count} ratings
            </Text>
          </View>
        ) : null}

        <View
          style={{
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingVertical: 6,
            paddingHorizontal: 10,
          }}
        >
          <Text
            style={{
              fontWeight: '600',
              color: colors.textMain,
              fontSize: 14,
            }}
          >
            {item.reportsCount ?? item.reports?.length ?? 0} reports
          </Text>
          <Text style={{ fontSize: 12, color: colors.textDim }}>
            tenant issues
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// whole block: empty state + list map
export default function SearchResultsList({
  query,
  results,
  loading,
  onPressResult,
}) {
  // empty state
  const showEmpty =
    !loading &&
    (!results || results.length === 0);

  return (
    <View>
      {/* "Results" header */}
      <Text
        style={[
          textStyles.sectionTitle,
          { marginBottom: 8, color: colors.textMain },
        ]}
      >
        Results
      </Text>

      {showEmpty ? (
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
          }}
        >
          {query.trim().length === 0 ? (
            <Text style={textStyles.dim}>No results yet.</Text>
          ) : (
            <View>
              <Text style={[textStyles.dim, { marginBottom: 4 }]}>
                No buildings found for
              </Text>
              <Text
                style={{
                  fontWeight: '600',
                  color: colors.textMain,
                  fontSize: 16,
                  marginBottom: 8,
                }}
              >
                “{query.trim()}”
              </Text>
              <Text
                style={[
                  textStyles.dim,
                  { fontSize: 13, lineHeight: 18 },
                ]}
              >
                If this address is real and has problems,
                you can be the first to report it.
                Add it and protect the next renter.
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {/* actual results list */}
      {results?.map((item) => (
        <ResultCard
          key={item.id}
          item={item}
          onPress={() => onPressResult(item)}
        />
      ))}
    </View>
  );
}
