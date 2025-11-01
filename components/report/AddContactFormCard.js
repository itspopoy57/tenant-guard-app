import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../../lib/api';
import { colors } from '../../theme';

export default function AddContactFormCard({
  reportId,
  onClose,
  onSaved,
}) {
  const [status, setStatus] = useState('reported');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    try {
      setSubmitting(true);

      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Sign in required', 'Please log in again.');
        return;
      }

      await api.post(
        `/reports/${reportId}/contact`,
        { status, note },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // tell parent we saved, so it can refresh + hide form
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.log('addContact submit error', err.response?.data || err.message);
      Alert.alert('Error', 'Could not save contact attempt.');
    } finally {
      setSubmitting(false);
    }
  }

  function StatusOption({ value, label }) {
    const active = status === value;
    return (
      <TouchableOpacity
        onPress={() => setStatus(value)}
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? '#eef2ff' : '#fff',
          borderRadius: 8,
          paddingVertical: 10,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            fontWeight: '600',
            color: active ? colors.primary : '#0f172a',
            fontSize: 14,
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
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
        Log contact attempt
      </Text>

      {/* status row */}
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <StatusOption
          value="reported"
          label="Reported problem"
        />
        <StatusOption
          value="promised_fix"
          label="They promised fix"
        />
        <StatusOption
          value="ignored"
          label="Ignored me"
        />
      </View>

      {/* note box */}
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Optional notes (e.g. 'they said plumber Friday')"
        placeholderTextColor="#6b7280"
        multiline
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: '#fff',
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          minHeight: 80,
          textAlignVertical: 'top',
          color: '#0f172a',
          lineHeight: 20,
          fontSize: 14,
        }}
      />

      {/* buttons row */}
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
        }}
      >
        <TouchableOpacity
          onPress={onClose}
          disabled={submitting}
          style={{
            flex: 1,
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: submitting ? 0.5 : 1,
          }}
        >
          <Text
            style={{
              color: '#0f172a',
              fontWeight: '600',
              fontSize: 15,
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={submit}
          disabled={submitting}
          style={{
            flex: 1,
            backgroundColor: colors.primary,
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: submitting ? 0.5 : 1,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontWeight: '600',
              fontSize: 15,
            }}
          >
            {submitting ? 'Saving…' : 'Save log'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
