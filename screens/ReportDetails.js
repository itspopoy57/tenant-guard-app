import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';
import { colors } from '../theme';

// chunked cards
import ReportInfoCard from '../components/report/ReportInfoCard';
import ReportTenantsCard from '../components/report/ReportTenantsCard';
import ReportStatusUpdateCard from '../components/report/ReportStatusUpdateCard';
import ReportBuildingLinkCard from '../components/report/ReportBuildingLinkCard';

// NEW
import ReportContactTimelineCard from '../components/report/ReportContactTimelineCard';
import AddContactFormCard from '../components/report/AddContactFormCard';

export default function ReportDetails({ route, navigation }) {
  const { reportId } = route.params;

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [confirming, setConfirming] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const [currentUserId, setCurrentUserId] = useState(null);

  // NEW: controls the inline "log contact attempt" form
  const [showAddForm, setShowAddForm] = useState(false);

  // NEW: bump this key to force timeline to refetch
  const [reloadContactsKey, setReloadContactsKey] = useState(0);

  // load logged in user
  useEffect(() => {
    (async () => {
      try {
        const u = await SecureStore.getItemAsync('user');
        if (u) {
          const parsed = JSON.parse(u);
          setCurrentUserId(parsed.id);
        }
      } catch (err) {
        console.log('could not load user from secure store', err.message);
      }
    })();
  }, []);

  // fetch one report
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/reports/${reportId}`);
        const data = res.data?.data || res.data;
        setReport(data);
      } catch (err) {
        console.log('ReportDetails fetch error', err.response?.data || err.message);
        Alert.alert('Error', 'Could not load this report.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    })();
  }, [reportId, navigation]);

  function renderStatusBadge(status) {
    if (!status) return null;

    let bg = '#e5e7eb';
    let border = '#9ca3af';
    let textColor = '#374151';
    let label = status;

    if (status === 'fixed') {
      bg = '#d1fae5';
      border = '#10b981';
      textColor = '#065f46';
      label = 'Fixed';
    } else if (status === 'ignored' || status === 'open' || status === 'unresolved') {
      bg = '#fee2e2';
      border = '#ef4444';
      textColor = '#991b1b';
      label = status === 'ignored' ? 'Still not fixed' : 'Open';
    }

    return (
      <View
        style={{
          alignSelf: 'flex-start',
          backgroundColor: bg,
          borderColor: border,
          borderWidth: 1,
          borderRadius: 6,
          paddingHorizontal: 8,
          paddingVertical: 4,
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '600',
            color: textColor,
          }}
        >
          {label}
        </Text>
      </View>
    );
  }

  // "I have this too"
  async function confirmIssue() {
    try {
      setConfirming(true);
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Sign in required', 'Please log in again.');
        return;
      }

      // NOTE we changed backend to /reports/:id/confirm in routes.
      // Let's call that now instead of /confirm/reports/:id/confirm
      const res = await api.post(
        `/reports/${reportId}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const newCount =
        res.data?.data?.confirmations ??
        res.data?.confirmations ??
        null;

      setReport(prev =>
        prev
          ? {
              ...prev,
              _confirmationsCount:
                newCount ??
                ((prev._confirmationsCount ||
                  prev.confirmationsCount ||
                  0) + 1),
            }
          : prev
      );
    } catch (err) {
      console.log('confirmIssue error', err.response?.data || err.message);
      Alert.alert('Error', 'Could not confirm this issue.');
    } finally {
      setConfirming(false);
    }
  }

  // PATCH status = fixed / ignored / open
  async function updateStatus(newStatus) {
    try {
      setStatusUpdating(true);

      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Sign in required', 'Please log in again.');
        return;
      }

      const res = await api.patch(
        `/reports/${reportId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const mergedStatus =
        res.data?.data?.status ||
        res.data?.status ||
        newStatus;

      setReport(prev =>
        prev ? { ...prev, status: mergedStatus } : prev
      );
    } catch (e) {
      console.log('updateStatus error', e.response?.data || e.message);
      Alert.alert('Error', 'Could not update status.');
    } finally {
      setStatusUpdating(false);
    }
  }

  function goToEdit() {
    navigation.navigate('EditReport', { reportId });
  }

  async function deleteReport() {
    Alert.alert(
      'Delete this report?',
      'This will remove it for everyone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await SecureStore.getItemAsync('token');
              if (!token) {
                Alert.alert('Sign in required', 'Please log in again.');
                return;
              }

              await api.delete(`/reports/${reportId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });

              Alert.alert('Removed', 'Your report was deleted.');
              navigation.goBack();
            } catch (err) {
              console.log('deleteReport error', err.response?.data || err.message);
              Alert.alert('Error', 'Could not delete.');
            }
          },
        },
      ]
    );
  }

  if (loading || !report) {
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
        <Text
          style={{
            marginTop: 8,
            color: '#6b7280',
          }}
        >
          Loading issue…
        </Text>
      </View>
    );
  }

  // normalize for display
  const cat = report.category || report.type || report.issueType || 'Issue';
  const sev = report.severity ?? report.level ?? '?';
  const bodyText = report.text || report.description || '';
  const confirmations =
    report._confirmationsCount ??
    report.confirmationsCount ??
    (report.confirmations?.length || 0);

  const isMine = currentUserId && report?.user?.id === currentUserId;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title="Reported Issue"
        showBack={true}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          paddingBottom: 40,
        }}
      >
        {/* 1. Core info */}
        <ReportInfoCard
          cat={cat}
          sev={sev}
          status={report.status || 'open'}
          bodyText={bodyText}
          mediaUrl={report.mediaUrl}
          reporterEmail={report.user?.email}
          renderStatusBadge={renderStatusBadge}
        />

        {/* 2. Social proof */}
        <ReportTenantsCard
          confirmations={confirmations}
          confirming={confirming}
          onConfirm={confirmIssue}
        />

        {/* 3. Update status */}
        <ReportStatusUpdateCard
          statusUpdating={statusUpdating}
          onMarkFixed={() => updateStatus('fixed')}
          onMarkOpen={() => updateStatus('ignored')} // or 'open'
        />

        {/* 4. Contact timeline */}
        <ReportContactTimelineCard
          key={reloadContactsKey} // force refetch when this key changes
          reportId={reportId}
          onAddPress={() => setShowAddForm(true)}
        />

        {/* 5. Inline Add Contact form (only visible when user tapped button) */}
        {showAddForm && (
          <AddContactFormCard
            reportId={reportId}
            onClose={() => setShowAddForm(false)}
            onSaved={() => {
              // after saving, bump key so ReportContactTimelineCard refetches
              setReloadContactsKey((k) => k + 1);
            }}
          />
        )}

        {/* 6. Manage my report (only if I own it) */}
        {isMine && (
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 12,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                fontSize: 15,
                color: '#0f172a',
              }}
            >
              Manage my report
            </Text>

            <TouchableOpacity
              onPress={goToEdit}
              style={{
                backgroundColor: '#fff',
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: 15,
                }}
              >
                Edit report ✍️
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={deleteReport}
              style={{
                backgroundColor: '#fee2e2',
                borderWidth: 1,
                borderColor: '#ef4444',
                borderRadius: 8,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#991b1b',
                  fontWeight: '600',
                  fontSize: 15,
                }}
              >
                Delete this report 🗑
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 7. Link back to building */}
        <ReportBuildingLinkCard
          onPress={() =>
            navigation.navigate('Property', {
              id: report.propertyId,
            })
          }
        />
      </ScrollView>
    </View>
  );
}
