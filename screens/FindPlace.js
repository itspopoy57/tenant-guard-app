import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import api from '../lib/api';
import { colors, textStyles } from '../theme';
import AppHeader from '../components/AppHeader';

import SearchBarCard from '../components/SearchBarCard';
import SearchResultsList from '../components/SearchResultsList';

export default function FindPlace({ navigation }) {
  // start clean instead of "1234 rue"
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  async function runSearch() {
    const q = query.trim();
    if (!q) return;

    try {
      setLoading(true);
      setHasSearched(true); // user actually searched at least once

      console.log('SEARCH runSearch q=', q, api.defaults.baseURL);

      // try new endpoint first
      const res = await api
        .get('/properties/search', {
          params: { q },
        })
        .catch(async (err) => {
          // fallback to legacy /properties?q=
          console.log(
            'SEARCH /properties/search failed, trying /properties',
            err?.response?.data || err.message
          );
          return api.get('/properties', {
            params: { q },
          });
        });

      console.log('SEARCH response:', res.status, res.data);

      // normalize payload shape
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
        ? res.data.data
        : [];

      setResults(data);
    } catch (e) {
      console.log('SEARCH error:', e.response?.data || e.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function openProperty(item) {
    navigation.navigate('Property', { id: item.id });
  }

  // decides what to show under "Results"
  function renderResultsSection() {
    const noResults =
      hasSearched &&
      !loading &&
      (!results || results.length === 0);

    if (noResults) {
      return (
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 16,
            marginTop: 16,
            marginBottom: 24,
          }}
        >
          <View style={{ gap: 12 }}>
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
                If this address is real and has problems, you can be
                the first to report it. Add it and protect the next
                renter.
              </Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AddProperty', {
                  prefillAddress: query.trim(),
                })
              }
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  fontWeight: '600',
                  fontSize: 16,
                }}
              >
                Add this building
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Otherwise (either not searched yet OR we have results OR we're loading)
    return (
      <SearchResultsList
        query={query}
        results={results}
        loading={loading}
        onPressResult={openProperty}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
    <AppHeader
      title={null}
      subtitle={null}
      showBack={false}
      compact={true}
      rightLabel="Account"
      onRightPress={() => navigation.navigate('Profile')}
    />


      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title + helper text */}
        <Text
          style={[
            textStyles.screenTitle,
            {
              marginBottom: 4,
              marginTop: 12,
              color: colors.textMain,
            },
          ]}
        >
          Find a building
        </Text>

        <Text
          style={[
            textStyles.dim,
            { marginBottom: 16 },
          ]}
        >
          Search by address, postal code, or city.
        </Text>

        {/* Search card (input + button + loading state) */}
        <SearchBarCard
          query={query}
          setQuery={setQuery}
          onSearch={runSearch}
          loading={loading}
        />

        {/* Results / empty state / CTA */}
        {renderResultsSection()}
      </ScrollView>
    </View>
  );
}
