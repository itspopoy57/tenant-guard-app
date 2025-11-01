import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Button } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';


export default function Home({ navigation }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState([]);

  async function fetchList() {
    const res = await api.get('/properties', { params: { q } });
    setData(res.data.data || res.data);
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function addSample() {
    const token = await SecureStore.getItemAsync('token');
    const res = await api.post(
      '/properties',
      { address: '123 Rue Test', city: 'Montreal', province: 'QC', postalCode: 'H2X 1X1' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await fetchList();
    alert('Added property: ' + (res.data.data?.address || res.data.address));
  }

  return (
    <View style={{ padding: 16, gap: 10 }}>
      <Button title="Rent Check" onPress={() => navigation.navigate('RentCheck')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          placeholder="Search address/postal code"
          value={q}
          onChangeText={setQ}
          onSubmitEditing={fetchList}
          style={{ flex: 1, borderWidth: 1, padding: 10, borderRadius: 6 }}
        />
        <Button title="Go" onPress={fetchList} />
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{ padding: 10, borderWidth: 1, borderRadius: 6 }}
            onPress={() => navigation.navigate('Property', { id: item.id })}
          >
            <Text style={{ fontWeight: 'bold' }}>{item.address}</Text>
            <Text>{item.city} • {item.province} • {item.postalCode}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text>No properties yet. Tap “Add sample”.</Text>}
      />

      <Button title="Add sample property" onPress={addSample} />
    </View>
  );
}
