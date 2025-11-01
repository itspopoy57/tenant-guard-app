import React, { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';
import { colors } from '../theme';

// chunked components
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import ProfileActivityList from '../components/profile/ProfileActivityList';
import ProfileSessionCard from '../components/profile/ProfileSessionCard';

export default function Profile({ navigation }) {
  const [user, setUser] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // load cached user
      const u = await SecureStore.getItemAsync('user');
      if (u) {
        try {
          setUser(JSON.parse(u));
        } catch {
          setUser(null);
        }
      }

      // load fresh activity
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/users/me/activity', {
          headers: { Authorization: `Bearer ${token}` },
        });

        // activity is expected to look like:
        // {
        //   reports: [...],
        //   stats?: {
        //     reportsFiled: number,
        //     issuesConfirmed: number,
        //     ratingsPosted: number
        //   }
        // }
        const data = res.data?.data || res.data || {};
        setActivity(data);
      } catch (err) {
        console.log('activity fetch error', err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function signOut() {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }

  // derive the headline stats we want to show in ProfileHeaderCard
  const stats = {
    reportsFiled:
      activity?.stats?.reportsFiled ??
      activity?.reports?.length ??
      0,
    issuesConfirmed:
      activity?.stats?.issuesConfirmed ??
      activity?.confirmationsCount ??
      0,
    ratingsPosted:
      activity?.stats?.ratingsPosted ??
      activity?.ratingsCount ??
      0,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title="Profile" showBack={false} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* top user card w/ badges + stats */}
        <ProfileHeaderCard user={user} stats={stats} />

        {/* recent activity + "View all your reports" button */}
        <ProfileActivityList
          loading={loading}
          activity={activity}
          navigation={navigation} // needed so the button can do navigation.navigate('MyReports')
        />

        {/* sign out card */}
        <ProfileSessionCard onSignOut={signOut} />
      </ScrollView>
    </View>
  );
}
