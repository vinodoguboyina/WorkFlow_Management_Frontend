import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import LoginPage from './src/Pages/LoginPage';
import SuperAdminDashboard from './src/Dashboards/SuperAdminDashboard';
import ManagerDashboard from './src/Dashboards/ManagerDashboard';
import WorkHeadDashboard from './src/Dashboards/WorkHeadDashboard';

const Stack = createNativeStackNavigator();

const theme = {
  colors: {
    primary: '#344955',
    secondary: '#F9AA33',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#000000',
    error: '#B00020',
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginPage} />
          <Stack.Screen name="SuperAdminDashboard" component={SuperAdminDashboard} />
          <Stack.Screen name="ManagerDashboard" component={ManagerDashboard} />
          <Stack.Screen name="WorkHeadDashboard" component={WorkHeadDashboard} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}