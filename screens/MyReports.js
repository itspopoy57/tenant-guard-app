import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';
import { colors, textStyles } from '../theme';

export default function MyReports({ navigation }) {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (!token) {
          setReports([]);
          setLoading(false);
          return;
        }

        const res = await api.get('/users/me/reports', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];

        setReports(data);
      } catch (e) {
        console.log('MyReports fetch error:', e.response?.data || e.message);
        setReports([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // UI pieces
  function renderReportCard(r) {
    const buildingLabel = r.property
      ? `${r.property.address} · ${r.property.city}, ${r.property.province}`
      : 'Unknown building';

    return (
      <TouchableOpacity
        key={r.id}
        onPress={() => navigation.navigate('ReportDetails', { reportId: r.id })}
        style={{
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontWeight: '600',
            fontSize: 15,
            color: colors.textMain,
            marginBottom: 4,
          }}
        >
          [{r.category}] severity {r.severity ?? '?'} /5
        </Text>

        <Text
          style={{
            fontSize: 13,
            color: colors.textDim,
            marginBottom: 8,
          }}
        >
          {r.status ? `Status: ${r.status}` : 'Status: open'}
        </Text>

        <Text
          style={{
            fontSize: 14,
            color: colors.textMain,
            lineHeight: 20,
            marginBottom: 8,
          }}
          numberOfLines={3}
        >
          {r.text}
        </Text>

        {r.mediaUrl ? (
          <Image
            source={{ uri: r.mediaUrl }}
            style={{
              width: '100%',
              height: 140,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 8,
            }}
            resizeMode="cover"
          />
        ) : null}

        <Text
          style={{
            fontSize: 12,
            color: colors.textDim,
          }}
        >
          {buildingLabel}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title="My Reports"
        showBack={true}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 40,
        }}
      >
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <ActivityIndicator color={colors.primary} />
            <Text style={{ color: colors.textDim, marginTop: 8 }}>
              Loading your reports…
            </Text>
          </View>
        ) : reports && reports.length > 0 ? (
          reports.map(renderReportCard)
        ) : (
          <View
            style={{
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              padding: 16,
            }}
          >
            <Text style={{ fontWeight: '600', color: colors.textMain, fontSize: 16, marginBottom: 4 }}>
              You haven't reported anything yet
            </Text>
            <Text style={[textStyles.dim, { fontSize: 13, lineHeight: 18 }]}>
              See something unsafe or unfair where you live? You can report an
              issue from any building screen. Photos help other renters stay
              safe.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
