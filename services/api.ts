import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';


const API_URL = 'http://localhost:5000';

// Para Android emulador usar: 'http://10.0.2.2:5000'
// Para dispositivo físico usar: 'http://TU_IP_LOCAL:5000'

console.log('🔗 Conectando a BACKEND LOCAL:', API_URL);


const api = axios.create({
  baseURL: API_URL, 
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});


api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('🔑 Token agregado a la petición');
      } else {
        console.log('⚠️  No hay token disponible');
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}: ${response.status}`);
    return response;
  },
  async (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    
    return Promise.reject(error);
  }
);


export const authService = {
  login: async (email: string, password: string) => {
    console.log('🔐 Intentando login para:', email);

    const fakeToken = 'dev-token-' + Date.now();
    await AsyncStorage.setItem('@auth_token', fakeToken);
    await AsyncStorage.setItem('@user_data', JSON.stringify({ email }));
    
    console.log('✅ Login simulado exitoso');
    return { 
      success: true, 
      user: { email },
      token: fakeToken
    };
  },

  register: async (userData: { email: string; password: string }) => {
    console.log('📝 Registrando usuario:', userData.email);

    const fakeToken = 'dev-token-' + Date.now();
    await AsyncStorage.setItem('@auth_token', fakeToken);
    await AsyncStorage.setItem('@user_data', JSON.stringify({ email: userData.email }));
    
    return { 
      success: true, 
      user: { email: userData.email },
      token: fakeToken
    };
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem('@auth_token');
      await AsyncStorage.removeItem('@user_data');
      console.log('👋 Logout completado');
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  getCurrentUser: async () => {
    try {
      const userData = await AsyncStorage.getItem('@user_data');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },
};


export const todoService = {

  getTodos: async () => {
    console.log('📥 Obteniendo tareas del backend local...');
    try {
      const response = await api.get('/api/tareas'); 
      console.log(`✅ ${response.data?.tareas?.length || 0} tareas recibidas`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo tareas:', error);
      return { success: false, tareas: [] };
    }
  },


  createTodo: async (todoData: {
    title: string;
    image?: any; 
    location?: {
      latitude: number;
      longitude: number;
      address?: string;
    };
  }) => {
    console.log('📤 Creando tarea en backend local...');
    
  
    const formData = new FormData();
    

    formData.append('titulo', todoData.title);
    

    if (todoData.location) {
      formData.append('ubicacion', JSON.stringify({
        latitude: todoData.location.latitude,
        longitude: todoData.location.longitude,
        address: todoData.location.address || ''
      }));
      console.log('📍 Ubicación incluida');
    }
    

    let hasImage = false;
    if (todoData.image?.uri) {
      const uri = todoData.image.uri;
      const filename = uri.split('/').pop() || 'foto.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('imagen', {
        uri: uri,
        type: type,
        name: filename
      } as any);
      
      hasImage = true;
      console.log('🖼️ Imagen agregada:', { filename, type });
    }
    

    try {
      const token = await AsyncStorage.getItem('@auth_token');
      
      console.log('📨 Enviando a:', `${API_URL}/api/tareas`);
      console.log('📊 Datos:', {
        titulo: todoData.title,
        hasImage: hasImage,
        hasLocation: !!todoData.location
      });
      
      const response = await fetch(`${API_URL}/api/tareas`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',

        },
        body: formData,
      });
      
      const data = await response.json();
      console.log('✅ Respuesta del backend:', data);
      return data;
      
    } catch (error) {
      console.error('❌ Error en createTodo:', error);
      throw error;
    }
  },


  deleteTodo: async (id: string) => {
    console.log(`🗑️ Eliminando tarea ${id} del backend local`);
    try {
      const response = await api.delete(`/api/tareas/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando tarea:', error);
      throw error;
    }
  },


  updateTodo: async (id: string, updates: { completed?: boolean; title?: string }) => {
    console.log(`✏️ Actualizando tarea ${id}:`, updates);
    

    console.log('⚠️  Update no implementado en backend local');
    return { success: false, message: 'Update no disponible' };
  },
};

export default api;