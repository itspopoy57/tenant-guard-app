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

// quick-tap chips
const DEFAULT_PROS = ['Quiet', 'Responsive landlord', 'Good heating', 'Clean common areas'];
const DEFAULT_CONS = ['Noisy', 'Slow repairs', 'Poor insulation', 'Old appliances'];

const ACCESSORY_ID = 'ratingAccessory';

export default function RatingNew({ route, navigation }) {
  const { propertyId } = route.params;

  // overall required (1-5)
  const [overall, setOverall] = useState('5');

  // optional detail scores (1-5 or empty)
  const [maintenance, setMaintenance] = useState('');
  const [noise, setNoise] = useState('');
  const [response, setResponse] = useState('');

  // pros/cons chips
  const [pros, setPros] = useState([]);
  const [cons, setCons] = useState([]);

  // free text note
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);

  function toggle(list, setList, value) {
    setList(
      list.includes(value)
        ? list.filter(x => x !== value)
        : [...list, value]
    );
  }

  async function submit() {
    // FRONTEND VALIDATION
    const overallNum = Number(overall);
    if (
      Number.isNaN(overallNum) ||
      overallNum < 1 ||
      overallNum > 5
    ) {
      Alert.alert(
        'Overall rating required',
        'Overall rating must be a number from 1 to 5.'
      );
      return;
    }

    // optional numeric fields, convert '' -> undefined
    const maintenanceNum =
      maintenance === '' ? undefined : Number(maintenance);
    const noiseNum =
      noise === '' ? undefined : Number(noise);
    const responseNum =
      response === '' ? undefined : Number(response);

    // if user typed something non-numeric in optional fields
    if (
      (maintenance !== '' && Number.isNaN(maintenanceNum)) ||
      (noise !== '' && Number.isNaN(noiseNum)) ||
      (response !== '' && Number.isNaN(responseNum))
    ) {
      Alert.alert(
        'Invalid score',
        'Detailed scores must be numbers (1-5) or left blank.'
      );
      return;
    }

    try {
      setSubmitting(true);

      const token = await SecureStore.getItemAsync('token');

      // build request body to match backend expectations
      const body = {
        propertyId,
        overall: overallNum,          // 🔥 this is what Prisma expects
        pros,
        cons,
        note,
        maintenance: maintenanceNum,
        noise: noiseNum,
        response: responseNum,
      };

      // send rating
      await api.post('/ratings', body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert('Thanks!', 'Your rating was submitted.');
      navigation.goBack();
    } catch (e) {
      console.log('submit rating ERROR', e?.response?.data || e.message);
      Alert.alert('Error', e.response?.data?.error || e.message);
    } finally {
      setSubmitting(false);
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
          contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 140 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Rate this place</Text>

          {/* Overall score (REQUIRED) */}
          <View>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>
              Overall score (1–5) <Text style={{ color: '#dc2626' }}>*required</Text>
            </Text>
            <TextInput
              keyboardType="numeric"
              value={overall}
              onChangeText={setOverall}
              placeholder="5"
              placeholderTextColor="#94a3b8"
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              inputAccessoryViewID={Platform.OS === 'ios' ? ACCESSORY_ID : undefined}
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                backgroundColor: '#F8FAFC',
                padding: 12,
                borderRadius: 10,
                fontSize: 16,
                color: '#111827',
              }}
            />
          </View>

          {/* Quick Pros chips */}
          <View>
            <Text style={{ marginBottom: 6, fontWeight: '600' }}>What was good?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {DEFAULT_PROS.map(p => (
                <Text
                  key={p}
                  onPress={() => toggle(pros, setPros, p)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: pros.includes(p) ? '#10b981' : '#94a3b8',
                    backgroundColor: pros.includes(p) ? '#d1fae5' : 'white',
                    color: '#111827',
                    fontSize: 14,
                  }}
                >
                  + {p}
                </Text>
              ))}
            </View>
          </View>

          {/* Quick Cons chips */}
          <View>
            <Text style={{ marginBottom: 6, fontWeight: '600' }}>What sucked?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {DEFAULT_CONS.map(c => (
                <Text
                  key={c}
                  onPress={() => toggle(cons, setCons, c)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: cons.includes(c) ? '#ef4444' : '#94a3b8',
                    backgroundColor: cons.includes(c) ? '#fee2e2' : 'white',
                    color: '#111827',
                    fontSize: 14,
                  }}
                >
                  − {c}
                </Text>
              ))}
            </View>
          </View>

          {/* Optional note */}
          <View>
            <Text style={{ marginBottom: 6, fontWeight: '600' }}>Anything else?</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              placeholder="Example: Great location but walls are thin."
              placeholderTextColor="#94a3b8"
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              inputAccessoryViewID={Platform.OS === 'ios' ? ACCESSORY_ID : undefined}
              style={{
                borderWidth: 1,
                borderColor: '#CBD5E1',
                backgroundColor: '#fff',
                padding: 12,
                borderRadius: 10,
                minHeight: 100,
                textAlignVertical: 'top',
                fontSize: 16,
                color: '#111827',
              }}
            />
          </View>

          {/* Detailed (optional) */}
          <View>
            <Text style={{ fontSize: 16, fontWeight: '700', marginBottom: 8 }}>
              Detailed scores (optional)
            </Text>

            {/* Maintenance */}
            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontWeight: '600', marginBottom: 4 }}>
                Maintenance / repairs (1-5 or blank)
              </Text>
              <TextInput
                keyboardType="numeric"
                value={maintenance}
                onChangeText={setMaintenance}
                placeholder="e.g. 4"
                placeholderTextColor="#94a3b8"
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  backgroundColor: '#F8FAFC',
                  padding: 12,
                  borderRadius: 10,
                  fontSize: 16,
                  color: '#111827',
                }}
              />
            </View>

            {/* Noise */}
            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontWeight: '600', marginBottom: 4 }}>
                Noise level (1 = very loud, 5 = very quiet)
              </Text>
              <TextInput
                keyboardType="numeric"
                value={noise}
                onChangeText={setNoise}
                placeholder="e.g. 3"
                placeholderTextColor="#94a3b8"
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  backgroundColor: '#F8FAFC',
                  padding: 12,
                  borderRadius: 10,
                  fontSize: 16,
                  color: '#111827',
                }}
              />
            </View>

            {/* Response */}
            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontWeight: '600', marginBottom: 4 }}>
                Landlord response speed (1 = ignores you, 5 = fast)
              </Text>
              <TextInput
                keyboardType="numeric"
                value={response}
                onChangeText={setResponse}
                placeholder="e.g. 2"
                placeholderTextColor="#94a3b8"
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  backgroundColor: '#F8FAFC',
                  padding: 12,
                  borderRadius: 10,
                  fontSize: 16,
                  color: '#111827',
                }}
              />
            </View>
          </View>
        </ScrollView>

        {/* Sticky bottom submit bar */}
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: 16,
            backgroundColor: '#FFFFFFEE',
            borderTopWidth: 1,
            borderColor: '#e5e7eb',
          }}
        >
          <Button
            title={submitting ? 'Submitting…' : 'Submit rating'}
            onPress={submit}
            disabled={submitting}
          />
        </View>

        {/* iOS keyboard accessory with Done button */}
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
