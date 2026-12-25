import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import CariKota from './screens/CariKota';
import Cuaca from './screens/Cuaca';

// Stack = tumpukan layar. Layar baru muncul di atas, tombol back membuangnya.
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="light" translucent />
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: '#07162B' },
            }}
          >
            <Stack.Screen name="CariKota" component={CariKota} />
            <Stack.Screen name="Cuaca" component={Cuaca} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
