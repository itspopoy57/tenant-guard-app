import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// screens
import Login from './screens/Login';
import FindPlace from './screens/FindPlace';
import Property from './screens/Property';
import RentCheck from './screens/RentCheck';
import ReportNew from './screens/ReportNew';
import RatingNew from './screens/RatingNew';
import Profile from './screens/Profile';
import MyReports from './screens/MyReports';
import ReportDetails from './screens/ReportDetails';
import EditReport from './screens/EditReport';
import Saved from './screens/Saved';
import Register from './screens/Register';


// --- Bottom tabs (Search / Saved / Profile)
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // we draw our own headers (AppHeader in each screen)
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        // super lightweight "icon" so we don't need vector-icons yet
        tabBarIcon: ({ color }) => {
          let symbol = '🏠';
          if (route.name === 'FindPlace') symbol = '🔍';
          if (route.name === 'Saved') symbol = '⭐';
          if (route.name === 'Profile') symbol = '👤';
          return (
            <Text style={{ color, fontSize: 16, marginBottom: -2 }}>
              {symbol}
            </Text>
          );
        },
      })}
    >
      <Tab.Screen
        name="FindPlace"
        component={FindPlace}
        options={{ title: 'Search' }}
      />

      <Tab.Screen
        name="Saved"
        component={Saved}
        options={{ title: 'Saved' }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

// --- Stack (Login -> Tabs -> detail screens)
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false, // all screens use custom AppHeader instead
        }}
      >
        {/* 1. unauth screen */}
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Register" component={Register} />


        {/* 2. main app shell with tabs */}
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* 3. detail / modal- screens on top of tabs */}
        <Stack.Screen name="Property" component={Property} />
        <Stack.Screen name="RentCheck" component={RentCheck} />
        <Stack.Screen name="ReportNew" component={ReportNew} />
        <Stack.Screen name="RatingNew" component={RatingNew} />
        <Stack.Screen name="EditReport" component={EditReport} />

        {/* 4. activity screens */}
        <Stack.Screen name="MyReports" component={MyReports} />
        <Stack.Screen name="ReportDetails" component={ReportDetails} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
