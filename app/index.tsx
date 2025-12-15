import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useAuthStore } from '../stores/authStore';

export default function Index() {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (user) {
      router.replace('/(tabs)/todos');
    } else {
      router.replace('/login');
    }
  }, [user]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Cargando...</Text>
    </View>
  );
}




/*import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';

export default function Index() {
  const router = useRouter();
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Cargando aplicación...</Text>
      <TouchableOpacity
        onPress={() => router.push('/test')}
        style={{ marginTop: 20, padding: 10, backgroundColor: '#007AFF', borderRadius: 8 }}
      >
        <Text style={{ color: '#fff' }}>Ir a Pruebas</Text>
      </TouchableOpacity>
    </View>
  );
}*/
