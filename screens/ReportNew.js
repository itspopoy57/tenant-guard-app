import { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  Text,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  InputAccessoryView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';

const ACCESSORY_ID = 'reportAccessory';

export default function ReportNew({ route, navigation }) {
  const { propertyId } = route.params;

  // form fields
  const [category, setCategory] = useState('heating');
  const [severity, setSeverity] = useState('3'); // 1-5
  const [text, setText] = useState('');

  // image
  const [imageDataUrl, setImageDataUrl] = useState(null);

  // ui state
  const [uploading, setUploading] = useState(false);

  // helper: compress & convert to data URL
  async function imageAssetToDataUrl(asset) {
    console.log('imageAssetToDataUrl: got asset', asset);

    const manipulated = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 1024 } }],
      {
        compress: 0.6,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    if (!manipulated.base64) {
      throw new Error('No base64 from manipulator');
    }

    const dataUrl = `data:image/jpeg;base64,${manipulated.base64}`;
    console.log('imageAssetToDataUrl: returning dataUrl length', dataUrl.length);
    return dataUrl;
  }

  // Pick from library
  async function pickImage() {
    try {
      console.log('pickImage: start');

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('pickImage: perm result', perm);

      if (!perm.granted) {
        Alert.alert(
          'Permission needed',
          'Please allow photo access to pick an image.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType ? ImagePicker.MediaType.Images : 'images',
        allowsEditing: false,
        quality: 0.7,
      });

      console.log('pickImage: result', result);

      if (result.canceled) {
        console.log('pickImage: user canceled');
        return;
      }

      const asset = result.assets?.[0];
      if (!asset) {
        Alert.alert('Error', 'Could not read selected image.');
        return;
      }

      const dataUrl = await imageAssetToDataUrl(asset);
      setImageDataUrl(dataUrl);
      Keyboard.dismiss();
    } catch (err) {
      console.log('pickImage ERROR', err);
      Alert.alert('Error', 'Could not open library.');
    }
  }

  // Take a photo
  async function takePhoto() {
    try {
      console.log('takePhoto: start');

      const perm = await ImagePicker.requestCameraPermissionsAsync();
      console.log('takePhoto: perm result', perm);

      if (!perm.granted) {
        Alert.alert(
          'Permission needed',
          'Please allow camera access to take a photo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.7,
      });

      console.log('takePhoto: result', result);

      if (result.canceled) {
        console.log('takePhoto: user canceled');
        return;
      }

      const asset = result.assets?.[0];
      if (!asset) {
        Alert.alert('Error', 'Could not read camera image.');
        return;
      }

      const dataUrl = await imageAssetToDataUrl(asset);
      setImageDataUrl(dataUrl);
      Keyboard.dismiss();
    } catch (err) {
      console.log('takePhoto ERROR', err);
      Alert.alert('Error', 'Could not open camera.');
    }
  }

  async function submit() {
    // front-end validation BEFORE calling API
    if (!text || text.trim().length < 1) {
      Alert.alert(
        'Describe the issue',
        'Please type a short description so others understand the problem.'
      );
      return;
    }

    if (Number.isNaN(Number(severity)) || Number(severity) < 1 || Number(severity) > 5) {
      Alert.alert(
        'Severity must be 1-5',
        'Please enter a number from 1 (minor) to 5 (urgent).'
      );
      return;
    }

    try {
      setUploading(true);

      const token = await SecureStore.getItemAsync('token');

      // 1. upload image first (if any)
      let mediaUrl = null;
      if (imageDataUrl) {
        console.log('submit: uploading image...');
        const up = await api.post(
          '/upload',
          { dataUrl: imageDataUrl },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
          }
        );
        console.log('submit: upload response', up.data);

        mediaUrl = up.data?.data?.url || up.data?.url || null;
      }

      // 2. send report
      console.log('submit: creating report');
      const rep = await api.post(
        '/reports',
        {
          propertyId,
          category,
          severity: Number(severity),
          text,
          mediaUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log('submit: report response', rep.data);

      Alert.alert('Report submitted', 'Thank you for your report.');
      navigation.goBack();
    } catch (e) {
      console.log('submit ERROR', e?.response?.data || e.message);
      Alert.alert('Error', e.response?.data?.error || e.message);
    } finally {
      setUploading(false);
    }
  }

  const keyboardOffset = 90;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={{
              padding: 16,
              gap: 16,
              paddingBottom: 160,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={{ fontSize: 22, fontWeight: '700', color: '#111827' }}>
              New Issue Report
            </Text>

            {/* CATEGORY */}
            <View>
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 16,
                  color: '#111827',
                  marginBottom: 6,
                }}
              >
                Category
              </Text>
              <TextInput
                placeholder="ex: heating, water leak, pests…"
                placeholderTextColor="#94a3b8"
                value={category}
                onChangeText={setCategory}
                returnKeyType="next"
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

            {/* SEVERITY */}
            <View>
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 16,
                  color: '#111827',
                  marginBottom: 6,
                }}
              >
                Severity (1 = minor, 5 = urgent)
              </Text>
              <TextInput
                placeholder="1 - 5"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={severity}
                onChangeText={setSeverity}
                returnKeyType="next"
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

            {/* DESCRIPTION */}
            <View>
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 16,
                  color: '#111827',
                  marginBottom: 6,
                }}
              >
                Describe the issue <Text style={{ color: '#dc2626' }}>*required</Text>
              </Text>
              <TextInput
                placeholder="Tell future tenants what's happening (no heat, mold smell, unsafe door, etc.)"
                placeholderTextColor="#94a3b8"
                value={text}
                onChangeText={setText}
                multiline
                blurOnSubmit={true}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
                inputAccessoryViewID={
                  Platform.OS === 'ios' ? ACCESSORY_ID : undefined
                }
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  backgroundColor: '#fff',
                  padding: 12,
                  borderRadius: 10,
                  minHeight: 120,
                  textAlignVertical: 'top',
                  fontSize: 16,
                  color: '#111827',
                }}
              />
            </View>

            {/* PHOTO SECTION */}
            <View
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                backgroundColor: '#F9FAFB',
                borderRadius: 12,
                padding: 12,
              }}
            >
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 16,
                  color: '#111827',
                  marginBottom: 8,
                }}
              >
                Photo evidence (optional)
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 12,
                }}
              >
                Add a picture so other tenants (and maybe the city 👀) can see
                it's real.
              </Text>

              <View style={{ gap: 8 }}>
                <Button
                  title="Pick photo from library"
                  onPress={pickImage}
                />
                <Button
                  title="Take a photo now"
                  onPress={takePhoto}
                />
              </View>

              {imageDataUrl && (
                <View style={{ marginTop: 12, gap: 8 }}>
                  <Image
                    source={{ uri: imageDataUrl }}
                    style={{
                      width: '100%',
                      height: 180,
                      borderRadius: 8,
                      backgroundColor: '#000',
                    }}
                    resizeMode="cover"
                  />
                  <Button
                    title="Remove photo"
                    color="#b91c1c"
                    onPress={() => setImageDataUrl(null)}
                  />
                </View>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>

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
            title={uploading ? 'Submitting…' : 'Submit report'}
            onPress={submit}
            disabled={uploading}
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
