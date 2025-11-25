import { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, IconButton, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../../Config/auth';

const { width, height } = Dimensions.get('window');

const WorkHeadManagement = ({ superadminId, onUpdate }) => {
  const [workheads, setWorkheads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', employee_id: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchWorkheads();
  }, []);

  const fetchWorkheads = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/workheads`);
      const data = await response.json();
      setWorkheads(data);
    } catch (error) {
      console.error('Error fetching workheads:', error);
    }
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.employee_id || !formData.password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/workheads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        Alert.alert('Success', 'WorkHead created successfully');
        setFormData({ name: '', employee_id: '', password: '' });
        setShowForm(false);
        fetchWorkheads();
        onUpdate();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to create workhead');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (workheadId, workheadName) => {
    Alert.alert('Confirm Delete', `Delete ${workheadName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/workheads/${workheadId}`, { method: 'DELETE' });
            const data = await response.json();
            if (response.ok) {
              Alert.alert('Success', 'WorkHead deleted');
              fetchWorkheads();
              onUpdate();
            } else {
              Alert.alert('Error', data.detail || 'Failed to delete workhead');
            }
          } catch (error) {
            Alert.alert('Error', 'Network error');
          }
        },
      },
    ]);
  };

  const renderWorkHead = useCallback(({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Icon name="account-hard-hat" size={40} color="#F9AA33" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>ID: {item.employee_id}</Text>
            <Chip
              mode="flat"
              style={item.stage_assigned ? styles.stageChip : styles.noStageChip}
              textStyle={item.stage_assigned ? styles.stageChipText : styles.noStageChipText}
              icon={item.stage_assigned ? 'stairs' : 'alert'}
            >
              {item.stage_assigned || 'No Stage Assigned'}
            </Chip>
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
        <Text style={styles.title} numberOfLines={2}>WorkHead Management</Text>
        <Button
          mode="contained"
          onPress={() => setShowForm(!showForm)}
          icon={showForm ? 'close' : 'plus'}
          style={styles.addButton}
          buttonColor="#F9AA33"
          textColor="#344955"
        >
          {showForm ? 'Cancel' : 'Add WorkHead'}
        </Button>
      </View>

      {showForm && (
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.formTitle}>Create New WorkHead</Text>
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
              Create WorkHead
            </Button>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={workheads}
        renderItem={renderWorkHead}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="account-hard-hat-outline" size={80} color="#999" />
            <Text style={styles.emptyText}>No workheads found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: height * 0.02 },
  title: { fontSize: width * 0.05, fontWeight: 'bold', color: '#344955', flexShrink: 1, maxWidth: width * 0.6 },
  addButton: { borderRadius: 10, flexShrink: 0 },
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
  stageChip: { backgroundColor: '#E8F5E9', marginTop: height * 0.008, alignSelf: 'flex-start' },
  stageChipText: { color: '#2E7D32', fontSize: width * 0.03 },
  noStageChip: { backgroundColor: '#FFF3E0', marginTop: height * 0.008, alignSelf: 'flex-start' },
  noStageChipText: { color: '#E65100', fontSize: width * 0.03 },
  cardDate: { fontSize: width * 0.03, color: '#999', marginTop: height * 0.008 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: height * 0.05 },
  emptyText: { fontSize: width * 0.04, color: '#999', marginTop: height * 0.01 },
});

export default WorkHeadManagement;