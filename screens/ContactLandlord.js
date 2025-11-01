import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import AppHeader from '../components/AppHeader';
import api from '../lib/api';
import { colors, textStyles } from '../theme';
import * as SecureStore from 'expo-secure-store';

export default function ContactLandlord({ route, navigation }) {
  const { propertyId, address } = route.params;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('Hi, I’m interested in renting. Is it available?');
  const [sending, setSending] = useState(false);

  async function sendInquiry() {
    if (!name.trim() || !email.trim() || !msg.trim()) {
      Alert.alert('Missing info', 'Please fill all fields.');
      return;
    }

    try {
      setSending(true);

      // we'll try to include token if logged in,
      // but backend doesn't require it.
      const token = await SecureStore.getItemAsync('token');

      const res = await api.post(
        '/inquiry',
        {
          propertyId,
          name,
          email,
          message: msg,
        },
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : undefined,
        }
      );

      console.log('INQUIRY sent:', res.status, res.data);

      Alert.alert(
        'Sent',
        'Your message was sent to the landlord/manager. They can now reach out to you directly.'
      );

      navigation.goBack();
    } catch (err) {
      console.log('INQUIRY error:', err.response?.data || err.message);
      Alert.alert('Error', 'Could not send your message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader
        title="Ask about renting"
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
              fontSize: 16,
              color: colors.textMain,
              marginBottom: 4,
            }}
          >
            {address || 'This property'}
          </Text>
          <Text style={[textStyles.dim, { fontSize: 14, lineHeight: 20 }]}>
            Send a message to the landlord / property manager.
          </Text>
        </View>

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
          <View style={{ gap: 4 }}>
            <Text
              style={{
                color: colors.textMain,
                fontWeight: '600',
                fontSize: 14,
              }}
            >
              Your name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Jane Doe"
              placeholderTextColor="#9ca3af"
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                backgroundColor: '#fff',
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: colors.textMain,
              }}
            />
          </View>

          <View style={{ gap: 4 }}>
            <Text
              style={{
                color: colors.textMain,
                fontWeight: '600',
                fontSize: 14,
              }}
            >
              Your email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@email.com"
              placeholderTextColor="#9ca3af"
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                backgroundColor: '#fff',
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: colors.textMain,
              }}
            />
          </View>

          <View style={{ gap: 4 }}>
            <Text
              style={{
                color: colors.textMain,
                fontWeight: '600',
                fontSize: 14,
              }}
            >
              Message
            </Text>
            <TextInput
              value={msg}
              onChangeText={setMsg}
              placeholder="I'm looking for a 1 bedroom for December..."
              placeholderTextColor="#9ca3af"
              multiline
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                backgroundColor: '#fff',
                paddingHorizontal: 12,
                paddingVertical: 10,
                minHeight: 100,
                textAlignVertical: 'top',
                color: colors.textMain,
              }}
            />
          </View>

          <TouchableOpacity
            disabled={sending}
            onPress={sendInquiry}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 8,
              paddingVertical: 12,
              alignItems: 'center',
              opacity: sending ? 0.6 : 1,
            }}
          >
            {sending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text
                style={{
                  color: '#fff',
                  fontWeight: '600',
                  fontSize: 16,
                }}
              >
                Send to landlord →
              </Text>
            )}
          </TouchableOpacity>

          <Text
            style={[
              textStyles.dim,
              { fontSize: 12, lineHeight: 16, textAlign: 'center' },
            ]}
          >
            We’ll pass this to the property owner/manager. We do not show
            their private number publicly.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
