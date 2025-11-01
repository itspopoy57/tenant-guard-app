import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  InputAccessoryView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';

const ACCESSORY_ID = 'rentcheckDone';

export default function RentCheck({ navigation }) {
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [rent, setRent] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState(null); // {riskLevel, summary, avgScore, issuesCount}

  async function runCheck() {
    try {
      if (!address.trim() || !city.trim() || !rent.trim() || !bedrooms.trim()) {
        Alert.alert('Missing info', 'Please fill all fields.');
        return;
      }

      setLoading(true);

      const token = await SecureStore.getItemAsync('token');

      const res = await api.post(
        '/rentcheck',
        {
          address,
          city,
          rent: Number(rent),
          bedrooms: bedrooms.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(res.data.data || res.data);
      Keyboard.dismiss();
    } catch (e) {
      console.log('rentcheck error', e.response?.data || e.message);
      Alert.alert('Error', e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 140 }}
        >
          <Text style={{ fontSize: 22, fontWeight: 'bold' }}>Rent Check</Text>
          <Text style={{ color: '#475569' }}>
            Before you sign, see if the rent is fair and if this place has problems.
          </Text>

          {/* Address */}
          <View>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>Address</Text>
            <TextInput
              placeholder="123 Rue Example Apt 2"
              value={address}
              onChangeText={setAddress}
              style={{
                borderWidth: 1,
                borderColor: '#cbd5e1',
                borderRadius: 8,
                padding: 12,
              }}
              returnKeyType="next"
            />
          </View>

          {/* City */}
          <View>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>City</Text>
            <TextInput
              placeholder="Montreal"
              value={city}
              onChangeText={setCity}
              style={{
                borderWidth: 1,
                borderColor: '#cbd5e1',
                borderRadius: 8,
                padding: 12,
              }}
              returnKeyType="next"
            />
          </View>

          {/* Rent */}
          <View>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>Monthly rent ($)</Text>
            <TextInput
              placeholder="1600"
              value={rent}
              onChangeText={setRent}
              keyboardType="numeric"
              style={{
                borderWidth: 1,
                borderColor: '#cbd5e1',
                borderRadius: 8,
                padding: 12,
              }}
              returnKeyType="next"
            />
          </View>

          {/* Bedrooms */}
          <View>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>Bedrooms</Text>
            <TextInput
              placeholder="2"
              value={bedrooms}
              onChangeText={setBedrooms}
              keyboardType="numeric"
              style={{
                borderWidth: 1,
                borderColor: '#cbd5e1',
                borderRadius: 8,
                padding: 12,
              }}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              inputAccessoryViewID={Platform.OS === 'ios' ? ACCESSORY_ID : undefined}
            />
          </View>

          <View style={{}}>
            <Button
              title={loading ? 'Checking…' : 'Check this place'}
              onPress={runCheck}
              disabled={loading}
            />
          </View>

          {/* Result card */}
          {result && (
            <View
              style={{
                marginTop: 24,
                borderWidth: 1,
                borderColor:
                  result.riskLevel === 'high'
                    ? '#ef4444'
                    : result.riskLevel === 'medium'
                    ? '#eab308'
                    : '#10b981',
                backgroundColor:
                  result.riskLevel === 'high'
                    ? '#fee2e2'
                    : result.riskLevel === 'medium'
                    ? '#fef9c3'
                    : '#d1fae5',
                borderRadius: 12,
                padding: 16,
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                {result.riskLevel === 'high'
                  ? '⚠️ Risky'
                  : result.riskLevel === 'medium'
                  ? '⚠ Kinda high'
                  : '✅ Looks OK'}
              </Text>

              <Text style={{ fontSize: 16, color: '#111827' }}>{result.summary}</Text>

              {typeof result.avgScore === 'number' && (
                <Text style={{ fontSize: 14, color: '#334155' }}>
                  Tenant rating: {result.avgScore.toFixed(1)}★
                </Text>
              )}

              {typeof result.issuesCount === 'number' && (
                <Text style={{ fontSize: 14, color: '#334155' }}>
                  Reported issues: {result.issuesCount}
                </Text>
              )}
            </View>
          )}
        </ScrollView>

        {/* iOS keyboard accessory */}
        {Platform.OS === 'ios' && (
          <InputAccessoryView nativeID={ACCESSORY_ID}>
            <View
              style={{
                alignItems: 'flex-end',
                padding: 8,
                backgroundColor: '#f2f2f2',
                borderTopWidth: 1,
                borderColor: '#d4d4d4',
              }}
            >
              <Button title="Done" onPress={Keyboard.dismiss} />
            </View>
          </InputAccessoryView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
