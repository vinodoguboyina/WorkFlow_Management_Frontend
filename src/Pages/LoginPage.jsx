import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../Config/auth';

const { width, height } = Dimensions.get('window');

const ROLES_CONFIG = [
  { key: 'superadmin', endpoint: '/superadmin/login', dashboard: 'SuperAdminDashboard' },
  { key: 'manager', endpoint: '/manager/login', dashboard: 'ManagerDashboard' },
  { key: 'workhead', endpoint: '/workhead/login', dashboard: 'WorkHeadDashboard' },
];

export const handleLogout = async (navigation) => {
  try {
    await AsyncStorage.multiRemove(['userData', 'userRole', 'dashboard', 'employeeId']);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
    return true;
  } catch (error) {
    console.error('Error during logout:', error);
    Alert.alert('Error', 'Failed to logout. Please try again.');
    return false;
  }
};

const LoginPage = ({ navigation }) => {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const userRole = await AsyncStorage.getItem('userRole');
      const dashboard = await AsyncStorage.getItem('dashboard');

      if (userData && userRole && dashboard) {
        navigation.replace(dashboard, { userData: JSON.parse(userData) });
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleLogin = async () => {
    if (!employeeId || !password) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let successfulLogin = false;

      for (const roleConfig of ROLES_CONFIG) {
        const { key, endpoint, dashboard } = roleConfig;

        try {
          const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              employee_id: employeeId,
              password: password,
            }),
          });

          if (response.ok) {
            const loginData = await response.json();
            successfulLogin = true;
            
            await AsyncStorage.setItem('userData', JSON.stringify(loginData));
            await AsyncStorage.setItem('userRole', key);
            await AsyncStorage.setItem('dashboard', dashboard);
            await AsyncStorage.setItem('employeeId', employeeId);
            
            navigation.replace(dashboard, { userData: loginData });
            break; 
          }
        } catch (err) {
          console.error(`Attempt for role ${key} failed:`, err);
        }
      }

      if (!successfulLogin) {
        setError('Invalid credentials or role not found.');
      }

    } catch (err) {
      setError('An unexpected network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Icon name="factory" size={width * 0.2} color="#F9AA33" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Icon name="factory" size={width * 0.2} color="#F9AA33" />
          <Text style={styles.title}>Workflow Manager</Text>
          <Text style={styles.subtitle}>Production Tracking System</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.inputContainer}>
            <TextInput
              label="Employee ID"
              value={employeeId}
              onChangeText={setEmployeeId}
              mode="outlined"
              style={styles.input}
              left={<TextInput.Icon icon="card-account-details" />}
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              theme={{ colors: { text: '#344955' } }}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              mode="outlined"
              style={styles.input}
              left={<TextInput.Icon icon="lock" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              theme={{ 
                colors: { 
                  text: '#344955',
                  placeholder: '#999999'
                } 
              }}
              textColor="#344955"
            />

            {error ? (
              <View style={styles.errorContainer}>
                <Icon name="alert-circle" size={20} color="#B00020" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.loginButton}
              contentStyle={styles.loginButtonContent}
              labelStyle={styles.loginButtonLabel}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 Workflow Management System</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#344955',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#F9AA33',
    fontSize: width * 0.045,
    marginTop: height * 0.02,
    fontWeight: 'bold',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: width * 0.05,
    minHeight: height,
  },
  header: {
    alignItems: 'center',
    marginBottom: height * 0.04,
  },
  title: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: height * 0.02,
  },
  subtitle: {
    fontSize: width * 0.04,
    color: '#F9AA33',
    marginTop: height * 0.01,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: width * 0.05,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  inputContainer: {
    marginTop: height * 0.02,
  },
  input: {
    marginBottom: height * 0.02,
    backgroundColor: '#FFFFFF',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE6E6',
    padding: width * 0.03,
    borderRadius: 8,
    marginBottom: height * 0.02,
  },
  errorText: {
    color: '#B00020',
    marginLeft: width * 0.02,
    fontSize: width * 0.035,
  },
  loginButton: {
    marginTop: height * 0.01,
    backgroundColor: '#344955',
    borderRadius: 12,
  },
  loginButtonContent: {
    paddingVertical: height * 0.01,
  },
  loginButtonLabel: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
    marginTop: height * 0.03,
  },
  footerText: {
    color: '#F9AA33',
    fontSize: width * 0.03,
  },
});

export default LoginPage;