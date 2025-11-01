import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import { colors, textStyles } from '../theme';

export default function Register({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('tenant'); // 'tenant' | 'landlord'
  const [loading, setLoading] = useState(false);

  async function doRegister() {
    try {
      setLoading(true);

      const body = { email, password, role };
      console.log('REGISTER →', body, api.defaults.baseURL);

      const res = await api.post('/auth/register', body);
      console.log('REGISTER RESPONSE:', res.status, res.data);

      if (res.data?.data?.token) {
        const token = res.data.data.token;
        const user = res.data.data.user;

        await SecureStore.setItemAsync('token', token);
        await SecureStore.setItemAsync('user', JSON.stringify(user));

        // go to app
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        Alert.alert('Error', 'Invalid response from server');
      }
    } catch (err) {
      console.log(
        'REGISTER ERR:',
        err.response?.data || err.message
      );
      Alert.alert(
        'Signup failed',
        err.response?.data?.error || err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function RoleButton({ value, label }) {
    const active = role === value;
    return (
      <TouchableOpacity
        onPress={() => setRole(value)}
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? colors.primary : '#fff',
          borderRadius: 8,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: active ? '#fff' : colors.textMain,
            fontWeight: '600',
            fontSize: 15,
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        padding: 24,
        justifyContent: 'center',
      }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          padding: 20,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
          gap: 16,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text style={[textStyles.screenTitle]}>
            Create your account
          </Text>
          <Text style={[textStyles.dim]}>
            You're anonymous to other tenants. We just need to know
            who you are.
          </Text>
        </View>

        {/* Email */}
        <View>
          <Text
            style={{
              fontWeight: '600',
              marginBottom: 6,
              color: colors.textMain,
            }}
          >
            Email
          </Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: '#fff',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: colors.textMain,
            }}
          />
        </View>

        {/* Password */}
        <View>
          <Text
            style={{
              fontWeight: '600',
              marginBottom: 6,
              color: colors.textMain,
            }}
          >
            Password
          </Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: '#fff',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: colors.textMain,
            }}
          />
        </View>

        {/* Role selector */}
        <View style={{ gap: 8 }}>
          <Text
            style={{
              fontWeight: '600',
              color: colors.textMain,
            }}
          >
            I am a…
          </Text>

          <View
            style={{
              flexDirection: 'row',
              gap: 12,
            }}
          >
            <RoleButton value="tenant" label="Tenant / Renter" />
            <RoleButton value="landlord" label="Landlord" />
          </View>

          <Text style={[textStyles.dim, { fontSize: 12, lineHeight: 16 }]}>
            • Tenants can report problems, rate buildings, and see safety
            issues.
            {'\n'}• Landlords can receive rental inquiries and post
            available units.
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          onPress={doRegister}
          disabled={loading}
          style={{
            backgroundColor: colors.primary,
            borderRadius: 8,
            paddingVertical: 14,
            alignItems: 'center',
            opacity: loading ? 0.5 : 1,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontWeight: '600',
              fontSize: 16,
            }}
          >
            {loading ? 'Creating…' : 'Sign up'}
          </Text>
        </TouchableOpacity>

        {/* Back to login */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={{ alignItems: 'center', paddingVertical: 8 }}
        >
          <Text
            style={{
              color: colors.textDim,
              fontSize: 14,
              textDecorationLine: 'underline',
            }}
          >
            Already have an account? Log in
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
