import { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';

import api from '../lib/api';
import { colors } from '../theme';
import AppHeader from '../components/AppHeader';

// chunked cards
import PropertyHeaderCard from '../components/PropertyHeaderCard';
import PropertyClaimCard from '../components/PropertyClaimCard';
import PropertyLandlordCard from '../components/PropertyLandlordCard';
import PropertyActionsCard from '../components/PropertyActionsCard';
import PropertyRatingsCard from '../components/PropertyRatingsCard';
import PropertyReportsCard from '../components/PropertyReportsCard';

export default function Property({ route, navigation }) {
  const { id } = route.params;

  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);

  // watchlist state ("is this saved?")
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false); // disable spam taps

  // landlord contact card state
  const [contactLoading, setContactLoading] = useState(true);
  const [contactLocked, setContactLocked] = useState(true);
  const [contactInfo, setContactInfo] = useState(null);

  // who am I (for claim status)?
  const [currentUserId, setCurrentUserId] = useState(null);

  //
  // load logged-in user id once (from SecureStore 'user')
  //
  useEffect(() => {
    (async () => {
      try {
        const u = await SecureStore.getItemAsync('user');
        if (u) {
          const parsed = JSON.parse(u);
          if (parsed?.id) {
            setCurrentUserId(parsed.id);
          }
        }
      } catch (err) {
        console.log('could not load user from secure store', err.message);
      }
    })();
  }, []);

  //
  // 1. fetch property data
  //
  async function fetchProperty() {
    try {
      const res = await api.get(`/properties/${id}`);
      // backend returns either {data: {...}} or just {...}
      const data = res.data?.data || res.data;
      setP(data);
    } catch (err) {
      console.log('fetchProperty error', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }

  //
  // 2. check if THIS property is on my watchlist
  //
  async function fetchSavedFlag() {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        setSaved(false); // logged-out can't have watchlist
        return;
      }

      const res = await api.get(`/watchlist/isSaved/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data?.data || res.data;
      setSaved(!!data?.saved);
    } catch (err) {
      console.log('fetchSavedFlag error', err?.response?.data || err.message);
      // fail closed
      setSaved(false);
    }
  }

  //
  // 2.5. fetch gated landlord contact info
  // GET /properties/:id/landlordContact
  //
  async function fetchLandlordContact() {
    try {
      setContactLoading(true);

      const token = await SecureStore.getItemAsync('token');

      const res = await api.get(`/properties/${id}/landlordContact`, {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : undefined,
      });

      const data = res.data?.data || res.data;

      // controller sends:
      // { locked: true } OR
      // { locked: false, landlord: { name, email, phoneMasked } }
      setContactLocked(!!data.locked);
      setContactInfo(data.landlord || null);
    } catch (err) {
      console.log(
        'fetchLandlordContact error',
        err?.response?.data || err.message
      );
      // safest fallback: locked
      setContactLocked(true);
      setContactInfo(null);
    } finally {
      setContactLoading(false);
    }
  }

  //
  // 3. toggle handler for the star button (watchlist)
  //
  async function toggleWatchlist() {
    try {
      setSaving(true);

      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Please log in', 'You need to sign in to save buildings.');
        return;
      }

      const res = await api.post(
        '/watchlist',
        { propertyId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // backend returns { saved: true/false }
      const data = res.data?.data || res.data;
      const nowSaved = !!data?.saved;
      setSaved(nowSaved);
    } catch (err) {
      console.log('WATCHLIST toggle ERR:', err?.response?.data || err.message);
      Alert.alert('Error', 'Could not update saved list.');
    } finally {
      setSaving(false);
    }
  }

  //
  // 4. confirmIssue for "I have this too"
  //
  async function confirmIssue(reportId) {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        console.log('No token, user not logged in');
        return;
      }

      const res = await api.post(
        `/confirm/reports/${reportId}/confirm`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newCount = res.data?.data?.confirmations ?? null;

      // update local copy of reports so the UI bumps right away
      setP(prev => {
        if (!prev) return prev;
        const updatedReports = (prev.reports || []).map(r => {
          if (r.id === reportId) {
            return {
              ...r,
              _confirmationsCount:
                newCount ??
                ((r._confirmationsCount ||
                  r.confirmationsCount ||
                  0) + 1),
            };
          }
          return r;
        });
        return { ...prev, reports: updatedReports };
      });
    } catch (err) {
      console.log(
        'confirmIssue error',
        err?.response?.data || err.message
      );
    }
  }

  //
  // 5. INITIAL LOAD
  //
  useEffect(() => {
    fetchProperty();
    fetchSavedFlag();
    fetchLandlordContact();
  }, [id]);

  //
  // 6. REFRESH WHEN COMING BACK (after creating report/rating etc.)
  //
  useFocusEffect(
    useCallback(() => {
      fetchProperty();
      fetchSavedFlag();
      fetchLandlordContact();
    }, [id])
  );

  //
  // 7. loading state
  //
  if (loading || !p) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        edges={['top', 'left', 'right']}
      >
        <ActivityIndicator />
        <Text style={{ marginTop: 8, color: '#6b7280' }}>
          Loading property…
        </Text>
      </SafeAreaView>
    );
  }

  //
  // 8. figure out claim state for THIS user
  //
  // We expect backend /properties/:id to include p.claims like:
  // [{ userId: 'abc', status: 'pending' }, ...]
  const myClaim = Array.isArray(p.claims)
    ? p.claims.find(c => c.userId === currentUserId)
    : null;

  const isClaimedByMe = !!myClaim;
  const claimStatus = myClaim?.status || null;

  //
  // 9. header subtitle "Avg 4.2★ · Montreal, QC"
  //
  const subtitle = p.ratingsSummary
    ? `Avg ${p.ratingsSummary.avg.toFixed(1)}★ · ${p.city}, ${p.province}`
    : `${p.city}, ${p.province}`;

  //
  // 10. render
  //
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title={null}
        subtitle={subtitle}
        showBack={true}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          paddingBottom: 80,
        }}
      >
        {/* address / stats / save star */}
        <PropertyHeaderCard
          p={p}
          saved={saved}
          saving={saving}
          onToggleSave={toggleWatchlist}
        />

        {/* "I live here" / claim tenant status / first-report CTA */}
        <PropertyClaimCard
          property={p}
          navigation={navigation}
          isClaimedByMe={isClaimedByMe}
          claimStatus={claimStatus}
        />

        {/* landlord contact (masked or locked) */}
        <PropertyLandlordCard
          loading={contactLoading}
          locked={contactLocked}
          landlord={contactInfo}
          onClaimPress={() => {
            // right now, if it's locked, we can nudge them:
            // you *could* navigate to Profile or just alert.
            Alert.alert(
              'Tenants only',
              'Mark yourself as living here first. Once you’re verified, you’ll see landlord contact info.'
            );
          }}
        />

        {/* actions: Report issue / Rate this Place / Rent Check */}
        <PropertyActionsCard
          propertyId={id}
          navigation={navigation}
        />

        {/* tenant ratings */}
        <PropertyRatingsCard ratings={p.ratings} />

        {/* tenant issues */}
        <PropertyReportsCard
          reports={p.reports}
          onConfirm={confirmIssue}
          navigation={navigation}
        />
      </ScrollView>
    </View>
  );
}
