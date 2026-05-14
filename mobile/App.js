import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

// Context Providers (à créer dans ARTIFACT 2)
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CultureProvider } from './src/context/CultureContext';
import { SyncProvider } from './src/context/SyncContext';

// Screens Auth (à créer dans ARTIFACT 3)
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';

// Screens Main (à créer dans ARTIFACT 4)
import AddCultureScreen from './src/screens/Main/AddCultureScreen';
import AdviceScreen from './src/screens/Main/AdviceScreen';
import CultureDetailScreen from './src/screens/Main/CultureDetailScreen';
import CulturesListScreen from './src/screens/Main/CulturesListScreen';
import HomeScreen from './src/screens/Main/HomeScreen';
import ObservationsScreen from './src/screens/Main/ObservationsScreen';
import ProfileScreen from './src/screens/Main/ProfileScreen';
import WeatherScreen from './src/screens/Main/WeatherScreen';

// Color palette
const COLORS = {
  primary: '#2E7D32',
  secondary: '#558B2F',
  accent: '#FFA726',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ============================================
// AUTH NAVIGATOR (Stack)
// ============================================
function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{ animationEnabled: false }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen}
        options={{ 
          animationEnabled: true,
          presentation: 'modal'
        }}
      />
    </Stack.Navigator>
  );
}

// ============================================
// HOME STACK
// ============================================
function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="HomeScreenStack"
        component={HomeScreen}
        options={{
          title: 'Accueil',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CultureDetail"
        component={CultureDetailScreen}
        options={({ route }) => ({
          title: route.params?.nomChamp || 'Détails Culture',
        })}
      />
    </Stack.Navigator>
  );
}

// ============================================
// CULTURES STACK
// ============================================
function CulturesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="CulturesListScreenStack"
        component={CulturesListScreen}
        options={{
          title: 'Mes Cultures',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="AddCultureStackScreen"
        component={AddCultureScreen}
        options={{
          title: 'Ajouter une Culture',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="CultureDetailStack"
        component={CultureDetailScreen}
        options={({ route }) => ({
          title: route.params?.nomChamp || 'Détails',
        })}
      />
    </Stack.Navigator>
  );
}

// ============================================
// OBSERVATIONS STACK
// ============================================
function ObservationsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="ObservationsStackScreen"
        component={ObservationsScreen}
        options={{
          title: 'Observations',
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}

// ============================================
// ADVICE STACK
// ============================================
function AdviceStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="AdviceStackScreen"
        component={AdviceScreen}
        options={{
          title: 'Conseils Agricoles',
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}

// ============================================
// PROFILE STACK
// ============================================
function ProfileStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="ProfileStackScreen"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="Weather"
        component={WeatherScreen}
        options={{
          title: 'Météo',
        }}
      />
    </Stack.Navigator>
  );
}

// ============================================
// MAIN NAVIGATOR (Bottom Tabs)
// ============================================
function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 0,
        },
        tabBarIconStyle: {
          marginBottom: -5,
        },
        icon: ({ color, size }) => {
          let iconName;
          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Cultures':
              iconName = 'leaf';
              break;
            case 'Observations':
              iconName = 'eye';
              break;
            case 'Advice':
              iconName = 'bulb';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'home';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          title: 'Accueil',
        }}
      />
      <Tab.Screen
        name="Cultures"
        component={CulturesStack}
        options={{
          title: 'Cultures',
        }}
      />
      <Tab.Screen
        name="Observations"
        component={ObservationsStack}
        options={{
          title: 'Observations',
        }}
      />
      <Tab.Screen
        name="Advice"
        component={AdviceStack}
        options={{
          title: 'Conseils',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          title: 'Profil',
        }}
      />
    </Tab.Navigator>
  );
}

// ============================================
// ROOT NAVIGATOR (Auth or Main)
// ============================================
function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

// ============================================
// APP ROOT
// ============================================
export default function App() {
  return (
    <AuthProvider>
      <CultureProvider>
        <SyncProvider>
          <RootNavigator />
        </SyncProvider>
      </CultureProvider>
    </AuthProvider>
  );
}
