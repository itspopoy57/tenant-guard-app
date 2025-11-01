import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { colors, textStyles } from '../theme';

export default function SearchBarCard({
  query,
  setQuery,
  onSearch,
  loading,
}) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 12,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
        marginBottom: 20,
      }}
    >
      {/* input + button in a row */}
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <View style={{ flex: 1 }}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="e.g. 123 Rue Test, H2X, Montreal"
            placeholderTextColor={colors.textDim}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: '#fff',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: colors.textMain,
              fontSize: 16,
            }}
            returnKeyType="search"
            onSubmitEditing={onSearch}
          />
        </View>

        <TouchableOpacity
          onPress={onSearch}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontWeight: '600',
              fontSize: 16,
            }}
          >
            Search
          </Text>
        </TouchableOpacity>
      </View>

      {/* loading indicator */}
      {loading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
          <ActivityIndicator color={colors.primary} />
          <Text
            style={{
              marginLeft: 8,
              color: colors.textDim,
              fontSize: 14,
            }}
          >
            Searching…
          </Text>
        </View>
      ) : null}
    </View>
  );
}
