import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { useTodoStore } from '../stores/todoStore';

interface TodoFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function TodoForm({ onClose, onSuccess }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const { addTodo, isLoading, error } = useTodoStore();
  const { user } = useAuthStore();


  const handleTakePhoto = async () => {
    try {

      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisos requeridos', 'Se necesita acceso a la cámara');
        return;
      }

      setIsTakingPhoto(true);
      
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhoto(result.assets[0].uri);
        console.log('📸 Foto tomada:', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error tomando foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    } finally {
      setIsTakingPhoto(false);
    }
  };

  const handleGetLocation = async () => {
    try {
      setIsGettingLocation(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisos requeridos', 'Se necesita acceso a la ubicación');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      let address = '';
      try {
        const [reverseGeocode] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        if (reverseGeocode) {
          const parts = [];
          if (reverseGeocode.street) parts.push(reverseGeocode.street);
          if (reverseGeocode.city) parts.push(reverseGeocode.city);
          if (reverseGeocode.region) parts.push(reverseGeocode.region);
          address = parts.join(', ');
        }
      } catch (geocodeError) {
        console.log('No se pudo obtener dirección:', geocodeError);
      }

      Alert.alert(
        'Ubicación obtenida',
        `📍 Lat: ${location.coords.latitude.toFixed(4)}\n` +
        `Lon: ${location.coords.longitude.toFixed(4)}\n` +
        (address ? `Dirección: ${address}` : ''),
        [{ text: 'OK' }]
      );


      console.log('📍 Ubicación:', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address,
      });
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación');
    } finally {
      setIsGettingLocation(false);
    }
  };


  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa un título para la tarea');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    try {

      const todoData: any = {
        title: title.trim(),
      };

    if (photo && photo.startsWith('http')) {

      todoData.image = photo;
      console.log('🖼️ Usando URL de imagen web:', photo);
    } else if (photo) {

      console.log('⚠️ Imagen local. En esta prueba, no se enviará.');
      console.log('ℹ️ Para subir imágenes locales necesitamos implementar uploadImage primero.');
      

      const continueWithoutImage = await new Promise((resolve) => {
        Alert.alert(
          'Imagen local',
          'Las imágenes locales requieren configuración adicional.\n¿Deseas crear la tarea sin imagen por ahora?',
          [
            { text: 'Cancelar', onPress: () => resolve(false) },
            { text: 'Crear sin imagen', onPress: () => resolve(true) },
          ]
        );
      });
      
      if (!continueWithoutImage) {
        return;
      }
    }


      const includeLocation = await new Promise((resolve) => {
        Alert.alert(
          'Incluir ubicación',
          '¿Deseas agregar tu ubicación actual a la tarea?',
          [
            { text: 'No', onPress: () => resolve(false), style: 'cancel' },
            { text: 'Sí', onPress: () => resolve(true) },
          ]
        );
      });

       if (includeLocation) {
      try {
        setIsGettingLocation(true);
        
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permiso denegado', 'No se pudo acceder a la ubicación');
        } else {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          todoData.location = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,

          };
          
          console.log('📍 Ubicación obtenida:', todoData.location);
          
          Alert.alert(
            'Ubicación obtenida',
            `Lat: ${location.coords.latitude.toFixed(6)}\n` +
            `Lon: ${location.coords.longitude.toFixed(6)}`,
            [{ text: 'OK' }]
          );
        }
      } catch (locationError) {
        console.error('Error obteniendo ubicación:', locationError);
        Alert.alert('Error', 'No se pudo obtener la ubicación');
      } finally {
        setIsGettingLocation(false);
      }
    }


    console.log('🚀 Datos a enviar al crear tarea:', {
      title: todoData.title,
      hasLocation: !!todoData.location,
      hasImage: !!todoData.image,
      imageType: todoData.image ? (todoData.image.startsWith('http') ? 'URL web' : 'URI local') : 'none'
    });

      const newTodo = await addTodo(todoData);
      
      if (newTodo) {
        Alert.alert('Éxito', 'Tarea creada correctamente', [
          { 
            text: 'OK', 
            onPress: () => {

              setTitle('');
              setPhoto(null);
              onClose();
              

              if (onSuccess) onSuccess();
            }
          }
        ]);
      }
    } catch (error) {

      console.error('Error en handleSubmit:', error);
    }
  };


  const handleRemovePhoto = () => {
    Alert.alert(
      'Eliminar foto',
      '¿Estás seguro de que quieres eliminar la foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', onPress: () => setPhoto(null), style: 'destructive' },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>Nueva Tarea</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Campo de título */}
      <View style={styles.section}>
        <Text style={styles.label}>Título *</Text>
        <TextInput
          style={styles.titleInput}
          placeholder="¿Qué necesitas hacer?"
          value={title}
          onChangeText={setTitle}
          maxLength={200}
          multiline
          numberOfLines={3}
        />
        <Text style={styles.charCount}>{title.length}/200</Text>
      </View>

      {/* Sección de foto */}
      <View style={styles.section}>
        <Text style={styles.label}>Foto (opcional)</Text>
        
        {photo ? (
          <View style={styles.photoContainer}>
            <Image source={{ uri: photo }} style={styles.photoPreview} />
            <View style={styles.photoActions}>
              <TouchableOpacity 
                style={styles.photoActionButton}
                onPress={() => handleTakePhoto()}
                disabled={isTakingPhoto}
              >
                <Ionicons name="camera" size={20} color="#007AFF" />
                <Text style={styles.photoActionText}>Tomar otra</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.photoActionButton, { borderColor: '#FF3B30' }]}
                onPress={handleRemovePhoto}
              >
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                <Text style={[styles.photoActionText, { color: '#FF3B30' }]}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.photoButton}
            onPress={handleTakePhoto}
            disabled={isTakingPhoto}
          >
            {isTakingPhoto ? (
              <ActivityIndicator color="#007AFF" />
            ) : (
              <>
                <Ionicons name="camera" size={28} color="#007AFF" />
                <Text style={styles.photoButtonText}>Tomar foto</Text>
                <Text style={styles.photoButtonSubtext}>Opcional</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Sección de ubicación */}
      <View style={styles.section}>
        <Text style={styles.label}>Ubicación (opcional)</Text>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={handleGetLocation}
          disabled={isGettingLocation}
        >
          {isGettingLocation ? (
            <ActivityIndicator color="#34C759" />
          ) : (
            <>
              <Ionicons name="location" size={24} color="#34C759" />
              <Text style={styles.locationButtonText}>Obtener ubicación actual</Text>
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.locationHint}>
          La ubicación se agregará cuando crees la tarea
        </Text>
      </View>

      {/* Botones de acción */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onClose}
          disabled={isLoading}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, (!title.trim() || isLoading) && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!title.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Crear Tarea</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Espacio al final para scroll */}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  photoButton: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  photoButtonSubtext: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  photoContainer: {
    alignItems: 'center',
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  photoActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 20,
    gap: 6,
  },
  photoActionText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#34C759',
    borderRadius: 8,
    padding: 16,
    gap: 12,
  },
  locationButtonText: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  locationHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    padding: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 40,
  },
});