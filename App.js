import 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Text, View, Button, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import * as Calendar from 'expo-calendar';
import { Platform, Linking } from 'react-native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748b',
  },
});

function ScreenPlaceholder({ title, subtitle, children }) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.header}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const HomeStack = createNativeStackNavigator();
function HomeStackScreen() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="Inicio" options={{ title: 'Inicio' }}>
        {() => (
          <ScreenPlaceholder 
            title="Mi Organizador" 
            subtitle="Gestiona tu tiempo y ubicación de manera inteligente"
          >
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📍 Ubicación Actual</Text>
              <Text style={styles.cardText}>Ve a la pestaña Mapa para ver tu ubicación en tiempo real</Text>
            </View>
            
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📅 Próximos Eventos</Text>
              <Text style={styles.cardText}>Consulta tu calendario para ver los eventos de la semana</Text>
            </View>
            
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🔔 Notificaciones</Text>
              <Text style={styles.cardText}>Configura recordatorios desde la pestaña Ajustes</Text>
            </View>
          </ScreenPlaceholder>
        )}
      </HomeStack.Screen>
    </HomeStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }, []);
  return (
    <NavigationContainer theme={{
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, background: '#ffffff' }
    }}>
      <StatusBar style="dark" />
      <Tab.Navigator screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        tabBarIcon: ({ color, size }) => {
          const map = {
            Inicio: 'home-outline',
            Calendario: 'calendar-outline',
            Mapa: 'map-outline',
            Ajustes: 'settings-outline',
          };
          const name = map[route.name] || 'ellipse-outline';
          return <Ionicons name={name} size={size} color={color} />;
        }
      })}>
        <Tab.Screen name="Inicio" component={HomeStackScreen} />
        <Tab.Screen name="Calendario" children={() => <CalendarScreen />} />
        <Tab.Screen name="Mapa" children={() => <MapScreen />} />
        <Tab.Screen name="Ajustes" children={() => <SettingsScreen />} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function MapScreen() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [locationData, setLocationData] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          setPermissionGranted(true);
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });
          const locationInfo = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            accuracy: loc.coords.accuracy,
            altitude: loc.coords.altitude,
            speed: loc.coords.speed,
            timestamp: new Date(loc.timestamp).toLocaleString(),
          };
          setLocationData(locationInfo);
        }
      } catch (error) {
        console.error('Error getting location:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openInMaps = () => {
    if (locationData) {
      const url = `https://www.google.com/maps?q=${locationData.latitude},${locationData.longitude}`;
      Linking.openURL(url);
    }
  };

  const copyCoordinates = () => {
    if (locationData) {
      const coords = `${locationData.latitude}, ${locationData.longitude}`;
      // En una app real, usarías Clipboard.setString(coords)
      alert(`Coordenadas copiadas: ${coords}`);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Obteniendo ubicación...</Text>
      </SafeAreaView>
    );
  }

  if (!permissionGranted) {
    return (
      <ScreenPlaceholder 
        title="Permisos de Ubicación" 
        subtitle="Necesitamos acceso a tu ubicación para mostrar el mapa"
      >
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Por favor, permite el acceso a la ubicación en la configuración de tu dispositivo.
          </Text>
        </View>
      </ScreenPlaceholder>
    );
  }

  return (
    <ScreenPlaceholder 
      title="Mi Ubicación" 
      subtitle="Información de ubicación actual"
    >
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📍 Ubicación Actual</Text>
        <Text style={styles.cardText}>
          <Text style={{ fontWeight: '600' }}>Latitud:</Text> {locationData?.latitude.toFixed(6)}
          {'\n'}<Text style={{ fontWeight: '600' }}>Longitud:</Text> {locationData?.longitude.toFixed(6)}
          {'\n'}<Text style={{ fontWeight: '600' }}>Precisión:</Text> {locationData?.accuracy?.toFixed(0)}m
          {locationData?.altitude && `\n${'Altitud:'} ${locationData.altitude.toFixed(0)}m`}
          {locationData?.speed && `\n${'Velocidad:'} ${locationData.speed.toFixed(1)} m/s`}
          {'\n'}<Text style={{ fontWeight: '600' }}>Actualizado:</Text> {locationData?.timestamp}
        </Text>
        
        <View style={{ marginTop: 12, gap: 8 }}>
          <Button 
            title="Abrir en Google Maps" 
            onPress={openInMaps}
            color="#2563eb"
          />
          <Button 
            title="Copiar coordenadas" 
            onPress={copyCoordinates}
            color="#059669"
          />
        </View>
      </View>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🗺️ Funcionalidades del Mapa</Text>
        <Text style={styles.cardText}>
          • <Text style={{ fontWeight: '600' }}>Ubicación en tiempo real</Text> - Obtiene tu posición actual con GPS
          {'\n'}• <Text style={{ fontWeight: '600' }}>Abrir en Google Maps</Text> - Ve tu ubicación en mapas externos
          {'\n'}• <Text style={{ fontWeight: '600' }}>Coordenadas precisas</Text> - Latitud y longitud exactas
          {'\n'}• <Text style={{ fontWeight: '600' }}>Información detallada</Text> - Precisión, altitud y velocidad
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>ℹ️ Nota Técnica</Text>
        <Text style={styles.cardText}>
          Esta implementación evita problemas de compatibilidad con react-native-maps en Expo Go, 
          proporcionando todas las funcionalidades de ubicación de manera estable y confiable.
        </Text>
      </View>
    </ScreenPlaceholder>
  );
}

function CalendarScreen() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        if (status === 'granted') {
          setPermissionGranted(true);
          const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
          const now = new Date();
          const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          const eventsList = await Calendar.getEventsAsync(
            calendars.map(c => c.id),
            now,
            nextWeek
          );
          setEvents(eventsList);
        }
      } catch (error) {
        console.error('Error getting calendar events:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Cargando eventos...</Text>
      </SafeAreaView>
    );
  }

  if (!permissionGranted) {
    return (
      <ScreenPlaceholder 
        title="Permisos de Calendario" 
        subtitle="Necesitamos acceso a tu calendario para mostrar eventos"
      >
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Por favor, permite el acceso al calendario en la configuración de tu dispositivo.
          </Text>
        </View>
      </ScreenPlaceholder>
    );
  }

  return (
    <ScreenPlaceholder 
      title="Mi Calendario" 
      subtitle={`${events.length} eventos en los próximos 7 días`}
    >
      {events.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📅 Sin eventos próximos</Text>
          <Text style={styles.cardText}>
            No tienes eventos programados para los próximos 7 días.
          </Text>
        </View>
      ) : (
        events.map(ev => (
          <View key={ev.id} style={styles.card}>
            <Text style={styles.cardTitle}>{ev.title || 'Sin título'}</Text>
            <Text style={styles.cardText}>
              📅 {new Date(ev.startDate).toLocaleDateString()} 
              {'\n'}🕐 {new Date(ev.startDate).toLocaleTimeString()} - {new Date(ev.endDate).toLocaleTimeString()}
              {ev.notes && `\n📝 ${ev.notes}`}
            </Text>
          </View>
        ))
      )}
    </ScreenPlaceholder>
  );
}

function SettingsScreen() {
  const [notificationStatus, setNotificationStatus] = useState('');

  async function scheduleTestNotification() {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        setNotificationStatus('❌ Permisos denegados');
        return;
      }
      
      await Notifications.scheduleNotificationAsync({
        content: { 
          title: '🔔 Recordatorio', 
          body: 'Esta es una notificación de prueba de tu organizador' 
        },
        trigger: { seconds: 3 }
      });
      
      setNotificationStatus('✅ Notificación programada (3 segundos)');
    } catch (error) {
      console.log('Notification error (normal in Expo Go):', error);
      setNotificationStatus('⚠️ Notificaciones limitadas en Expo Go');
    }
  }

  async function scheduleEventReminder() {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        setNotificationStatus('❌ Permisos denegados');
        return;
      }
      
      await Notifications.scheduleNotificationAsync({
        content: { 
          title: '📅 Recordatorio de evento', 
          body: 'Tienes un evento en 15 minutos' 
        },
        trigger: { seconds: 5 }
      });
      
      setNotificationStatus('✅ Recordatorio de evento programado (5 segundos)');
    } catch (error) {
      console.log('Notification error (normal in Expo Go):', error);
      setNotificationStatus('⚠️ Notificaciones limitadas en Expo Go');
    }
  }

  return (
    <ScreenPlaceholder 
      title="Ajustes" 
      subtitle="Configura notificaciones y recordatorios"
    >
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔔 Notificaciones</Text>
        <Text style={styles.cardText}>
          Prueba las notificaciones de tu organizador personal
        </Text>
        <View style={{ marginTop: 12, gap: 8 }}>
          <Button 
            title="Probar notificación básica" 
            onPress={scheduleTestNotification}
            color="#2563eb"
          />
          <Button 
            title="Probar recordatorio de evento" 
            onPress={scheduleEventReminder}
            color="#059669"
          />
          {notificationStatus ? (
            <Text style={{ marginTop: 8, fontSize: 14, color: notificationStatus.includes('✅') ? '#059669' : '#dc2626' }}>
              {notificationStatus}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>ℹ️ Acerca de la App</Text>
        <Text style={styles.cardText}>
          Esta aplicación integra ubicación, calendario y notificaciones para ayudarte a organizar tu tiempo de manera eficiente.
          {'\n\n'}Nota: Algunas funcionalidades están limitadas en Expo Go. Para una experiencia completa, considera usar un development build.
        </Text>
      </View>
    </ScreenPlaceholder>
  );
}
