import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';
import { colors } from '../theme';

export default function EditReport({ route, navigation }) {
  const { reportId } = route.params;

  const [text, setText] = useState('');
  const [severity, setSeverity] = useState('3'); // keep as string for TextInput
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // load existing report so we can prefill
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/reports/${reportId}`);
        const data = res.data?.data || res.data;

        setText(data.text || '');
        setSeverity(
          data.severity != null ? String(data.severity) : '3'
        );
      } catch (err) {
        console.log('EditReport fetch error', err.response?.data || err.message);
        Alert.alert('Error', 'Could not load report to edit.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    })();
  }, [reportId, navigation]);

  async function saveChanges() {
    try {
      setSaving(true);

      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Sign in required', 'Please log in again.');
        setSaving(false);
        return;
      }

      // build PATCH body
      const payload = {
        text: text.trim(),
        severity: Number(severity),
      };

      const res = await api.patch(
        `/reports/${reportId}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // if PATCH worked:
      const updated = res.data?.data || res.data;

      // go back to ReportDetails with fresh data
      navigation.replace('ReportDetails', {
        reportId: updated.id || reportId,
      });

      Alert.alert('Saved', 'Your report was updated.');
    } catch (err) {
      console.log('saveChanges error', err.response?.data || err.message);
      Alert.alert('Error', 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={{ marginTop: 8, color: '#6b7280' }}>
          Loading…
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title="Edit Report"
        showBack={true}
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: 80,
            gap: 16,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Severity input */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                fontSize: 15,
                color: '#0f172a',
                marginBottom: 8,
              }}
            >
              How bad is it? (1–5)
            </Text>

            <TextInput
              value={severity}
              onChangeText={setSeverity}
              keyboardType="numeric"
              maxLength={1}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: '#0f172a',
                fontSize: 16,
                width: 80,
              }}
              placeholder="1-5"
              placeholderTextColor="#9ca3af"
            />

            <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 6 }}>
              5 means “urgent / dangerous”. 1 means “minor annoyance”.
            </Text>
          </View>

          {/* Text body input */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
            }}
          >
            <Text
              style={{
                fontWeight: '600',
                fontSize: 15,
                color: '#0f172a',
                marginBottom: 8,
              }}
            >
              Describe the issue
            </Text>

            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={5}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: '#0f172a',
                fontSize: 16,
                minHeight: 120,
                textAlignVertical: 'top',
              }}
              placeholder="Example: Heater broken for 2 weeks, landlord not replying."
              placeholderTextColor="#9ca3af"
            />

            <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 6 }}>
              Please don't include personal names or phone numbers.
            </Text>
          </View>

          {/* Save button */}
          <TouchableOpacity
            disabled={saving}
            onPress={saveChanges}
            style={{
              backgroundColor: colors.primary,
              opacity: saving ? 0.5 : 1,
              borderRadius: 8,
              paddingVertical: 14,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.primary,
              marginBottom: 24,
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontWeight: '600',
                fontSize: 16,
              }}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
