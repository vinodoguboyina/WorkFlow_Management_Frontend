import { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, IconButton, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../../Config/auth';

const { width, height } = Dimensions.get('window');

const ManagerManagement = ({ superadminId, onUpdate }) => {
  const [managers, setManagers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', employee_id: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/managers`);
      const data = await response.json();
      setManagers(data);
    } catch (error) {
      console.error('Error fetching managers:', error);
    }
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.employee_id || !formData.password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/managers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        Alert.alert('Success', 'Manager created successfully');
        setFormData({ name: '', employee_id: '', password: '' });
        setShowForm(false);
        fetchManagers();
        onUpdate();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to create manager');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (managerId, managerName) => {
    Alert.alert('Confirm Delete', `Delete ${managerName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/managers/${managerId}`, { method: 'DELETE' });
            if (response.ok) {
              Alert.alert('Success', 'Manager deleted');
              fetchManagers();
              onUpdate();
            } else {
              Alert.alert('Error', 'Failed to delete manager');
            }
          } catch (error) {
            Alert.alert('Error', 'Network error');
          }
        },
      },
    ]);
  };

  const renderManager = useCallback(({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Icon name="briefcase" size={40} color="#F9AA33" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>ID: {item.employee_id}</Text>
            <Text style={styles.cardDate}>Added: {new Date(item.created_at).toLocaleDateString()}</Text>
          </View>
          <IconButton icon="delete" iconColor="#B00020" size={24} onPress={() => handleDelete(item.id, item.name)} />
        </View>
      </Card.Content>
    </Card>
  ), []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manager Management</Text>
        <Button
          mode="contained"
          onPress={() => setShowForm(!showForm)}
          icon={showForm ? 'close' : 'plus'}
          style={styles.addButton}
          buttonColor="#F9AA33"
          textColor="#344955"
        >
          {showForm ? 'Cancel' : 'Add Manager'}
        </Button>
      </View>

      {showForm && (
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.formTitle}>Create New Manager</Text>
            <TextInput
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              mode="outlined"
              style={styles.input}
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              left={<TextInput.Icon icon="account" />}
              theme={{ colors: { text: '#344955' } }}
              textColor="#344955"
            />
            <TextInput
              label="Employee ID"
              value={formData.employee_id}
              onChangeText={(text) => setFormData(prev => ({ ...prev, employee_id: text }))}
              mode="outlined"
              style={styles.input}
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              left={<TextInput.Icon icon="card-account-details" />}
              theme={{ colors: { text: '#344955' } }}
              textColor="#344955"
            />
            <TextInput
              label="Password"
              value={formData.password}
              onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
              secureTextEntry={!showPassword}
              mode="outlined"
              style={styles.input}
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              left={<TextInput.Icon icon="lock" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowPassword(prev => !prev)}
                />
              }
              theme={{ colors: { text: '#344955', placeholder: '#999999' } }}
              textColor="#344955"
            />
            <Button
              mode="contained"
              onPress={handleCreate}
              loading={loading}
              disabled={loading}
              style={styles.submitButton}
              buttonColor="#344955"
              textColor="#FFFFFF"
            >
              Create Manager
            </Button>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={managers}
        renderItem={renderManager}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="briefcase-off" size={80} color="#999" />
            <Text style={styles.emptyText}>No managers found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  title: { fontSize: width * 0.05, fontWeight: 'bold', color: '#344955' },
  addButton: { borderRadius: 10 },
  formCard: { marginBottom: height * 0.02, borderRadius: 15, backgroundColor: '#FFFFFF', elevation: 4 },
  formTitle: { fontSize: width * 0.045, fontWeight: '600', color: '#344955', marginBottom: height * 0.02 },
  input: { marginBottom: height * 0.015, backgroundColor: '#FFFFFF' },
  submitButton: { marginTop: height * 0.01, borderRadius: 10 },
  list: { paddingBottom: height * 0.02 },
  card: { marginBottom: height * 0.015, borderRadius: 15, backgroundColor: '#FFFFFF', elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: width * 0.15, height: width * 0.15, borderRadius: (width * 0.15) / 2, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  cardContent: { flex: 1, marginLeft: width * 0.03 },
  cardTitle: { fontSize: width * 0.045, fontWeight: 'bold', color: '#344955' },
  cardSubtitle: { fontSize: width * 0.035, color: '#666', marginTop: height * 0.005 },
  cardDate: { fontSize: width * 0.03, color: '#999', marginTop: height * 0.005 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: height * 0.05 },
  emptyText: { fontSize: width * 0.04, color: '#999', marginTop: height * 0.01 },
});

export default ManagerManagement;