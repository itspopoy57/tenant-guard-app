// app/screens/Saved.js
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';
import { colors, textStyles } from '../theme';

export default function Saved({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rows, setRows] = useState([]);

  async function fetchSaved() {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Not signed in', 'Please log in again');
        setRows([]);
        return;
      }

      const res = await api.get('/watchlist', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];

      setRows(data);
    } catch (err) {
      console.log('WATCHLIST list ERR:', err.response?.data || err.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  // pull-to-refresh
  async function onRefresh() {
    setRefreshing(true);
    await fetchSaved();
    setRefreshing(false);
  }

  useEffect(() => {
    fetchSaved();
  }, []);

  function openProperty(propId) {
    navigation.navigate('Property', { id: propId });
  }

  // loading state
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          paddingTop: 40,
          alignItems: 'center',
        }}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={{ color: colors.textDim, marginTop: 8 }}>
          Loading saved buildings…
        </Text>
      </View>
    );
  }

  const empty = !rows || rows.length === 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title="Saved"
        showBack={false}
      />

      <ScrollView
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 80,
        }}
      >
        {empty ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.card,
              borderRadius: 12,
              padding: 16,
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
              Nothing saved yet
            </Text>
            <Text style={[textStyles.dim, { fontSize: 14, lineHeight: 20 }]}>
              Tap the “Save” star on a building to keep an eye on it.
            </Text>
          </View>
        ) : (
          rows.map((b) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => openProperty(b.id)}
              style={{
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
              }}
            >
              {/* Address */}
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 16,
                  color: colors.textMain,
                  marginBottom: 4,
                }}
              >
                {b.address || 'Unknown address'}
              </Text>

              {/* City / PC */}
              <Text
                style={{
                  color: colors.textDim,
                  fontSize: 14,
                  marginBottom: 12,
                }}
              >
                {b.city} {b.province} {b.postalCode}
              </Text>

              {/* little pills row */}
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                {/* rating pill */}
                {b.avgRating != null && (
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
                      ⭐ {Number(b.avgRating).toFixed(1)} / 5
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

                {/* issues pill */}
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
                    {b.issuesCount ?? 0} reports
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
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
