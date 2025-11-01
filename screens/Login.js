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

export default function Login({ navigation }) {
  const [email, setEmail] = useState('john@test.com');
  const [password, setPassword] = useState('test');
  const [loading, setLoading] = useState(false);

  async function doLogin() {
    try {
      setLoading(true);

      console.log('LOGIN →', email, api.defaults.baseURL);

      const res = await api.post('/auth/login', { email, password });
      console.log('LOGIN RESPONSE:', res.status, res.data);

      if (res.data?.data?.token) {
        const token = res.data.data.token;
        const user = res.data.data.user;

        // store token + user (now includes role)
        await SecureStore.setItemAsync('token', token);
        await SecureStore.setItemAsync('user', JSON.stringify(user));

        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        Alert.alert('Error', 'Invalid login response');
      }
    } catch (err) {
      console.log('LOGIN ERR:', err.response?.data || err.message);
      Alert.alert(
        'Login failed',
        err.response?.data?.error || err.message
      );
    } finally {
      setLoading(false);
    }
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
          <Text style={[textStyles.screenTitle]}>Tenant Guard</Text>
          <Text style={[textStyles.dim]}>Log in to continue</Text>
        </View>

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

        <TouchableOpacity
          onPress={doLogin}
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
            {loading ? 'Signing in…' : 'Sign in'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
          style={{ alignItems: 'center', paddingVertical: 8 }}
        >
          <Text
            style={{
              color: colors.textDim,
              fontSize: 14,
              textDecorationLine: 'underline',
            }}
          >
            Don't have an account? Create one
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
