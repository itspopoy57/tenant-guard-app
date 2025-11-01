import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { colors, textStyles } from '../theme';
import api from '../lib/api';
import AppHeader from '../components/AppHeader';

export default function AddProperty({ route, navigation }) {
  // We passed { prefillAddress } when navigating here
  const prefill = route?.params?.prefillAddress || '';

  const [address, setAddress] = useState(prefill);
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);

  async function submitNewProperty() {
    if (!address.trim() || !city.trim()) {
      Alert.alert('Missing info', 'Address and city are required.');
      return;
    }

    try {
      setSaving(true);

      // create on backend
      const res = await api.post('/properties', {
        address: address.trim(),
        city: city.trim(),
        province: province.trim(),
        postalCode: postalCode.trim(),
        landlordId: null, // we don't collect landlord yet
      });

      console.log('AddProperty created:', res.data);

      // backend might wrap response in {data: ...}
      const created =
        res.data?.data
          ? res.data.data
          : res.data;

      if (!created?.id) {
        throw new Error('No property id returned');
      }

      // go straight to that Property screen
      navigation.replace('Property', { id: created.id });

    } catch (err) {
      console.log('AddProperty error', err?.response?.data || err.message);
      Alert.alert(
        'Error',
        err?.response?.data?.error ||
          'Could not create property. Try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header with back button */}
    <AppHeader
      title="Add building"
      subtitle="Help other renters"
      showBack={true}
      compact={true}
    />


      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Text
          style={[
            textStyles.screenTitle,
            { marginTop: 12, marginBottom: 4, color: colors.textMain },
          ]}
        >
          Add this building
        </Text>

        <Text style={[textStyles.dim, { marginBottom: 16 }]}>
          This helps future renters know what they’re walking into.
        </Text>

        {/* Address */}
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.label}>Street address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="1234 Rue Example"
            placeholderTextColor={colors.textDim}
            style={styles.input}
          />
        </View>

        {/* City */}
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.label}>City</Text>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="Montreal"
            placeholderTextColor={colors.textDim}
            style={styles.input}
          />
        </View>

        {/* Province / State */}
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.label}>Province / State</Text>
          <TextInput
            value={province}
            onChangeText={setProvince}
            placeholder="QC"
            placeholderTextColor={colors.textDim}
            style={styles.input}
          />
        </View>

        {/* Postal code */}
        <View style={{ marginBottom: 24 }}>
          <Text style={styles.label}>Postal code</Text>
          <TextInput
            value={postalCode}
            onChangeText={setPostalCode}
            placeholder="H4W 3R1"
            placeholderTextColor={colors.textDim}
            style={styles.input}
            autoCapitalize="characters"
          />
        </View>

        {/* Submit button */}
        <TouchableOpacity
          disabled={saving}
          onPress={submitNewProperty}
          style={{
            backgroundColor: colors.primary,
            borderRadius: 8,
            paddingVertical: 14,
            alignItems: 'center',
            opacity: saving ? 0.6 : 1,
            marginBottom: 32,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontWeight: '600',
              fontSize: 16,
            }}
          >
            {saving ? 'Saving…' : 'Save & View Building'}
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 12,
            lineHeight: 16,
            color: colors.textDim,
            textAlign: 'center',
            marginBottom: 32,
          }}
        >
          By adding this building you confirm you actually lived here or
          are currently renting here.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = {
  label: {
    fontWeight: '600',
    color: colors.textMain,
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textMain,
    fontSize: 16,
  },
};
