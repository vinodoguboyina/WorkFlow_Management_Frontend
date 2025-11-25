import { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Card, IconButton, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../../Config/auth';

const { width, height } = Dimensions.get('window');

const StageManagement = ({ superadminId, onUpdate }) => {
  const [stages, setStages] = useState([]);
  const [workheads, setWorkheads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({ stage_name: '', workhead_id: null });
  const [selectedWorkhead, setSelectedWorkhead] = useState(null);

  useEffect(() => {
    fetchStages();
    fetchWorkheads();
  }, []);

  const fetchStages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/stages`);
      const data = await response.json();
      setStages(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch stages');
      setStages([]);
    }
  };

  const fetchWorkheads = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/workheads`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data || !Array.isArray(data)) {
        setWorkheads([]);
        return;
      }
      
      const validWorkheads = data
        .filter(wh => wh && wh.id && wh.name)
        .map(wh => ({
          id: wh.id,
          name: wh.name,
          employee_id: wh.employee_id || 'N/A',
          stage_assigned: wh.stage_assigned || null,
          stage_id: wh.stage_id || null,
          superadmin_id: wh.superadmin_id,
          created_at: wh.created_at
        }));
      
      setWorkheads(validWorkheads);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch workheads');
      setWorkheads([]);
    }
  };

  const handleCreate = async () => {
    if (!formData.stage_name || !formData.stage_name.trim()) {
      Alert.alert('Error', 'Please enter a stage name');
      return;
    }
    
    if (!formData.workhead_id) {
      Alert.alert('Error', 'Please select a workhead');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/stages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Stage created successfully');
        setFormData({ stage_name: '', workhead_id: null });
        setSelectedWorkhead(null);
        setShowForm(false);
        setShowDropdown(false);
        fetchStages();
        fetchWorkheads();
        onUpdate();
      } else {
        Alert.alert('Error', data.detail || 'Failed to create stage');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (stageId, stageName) => {
    Alert.alert('Confirm Delete', `Delete stage "${stageName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/stages/${stageId}`, { method: 'DELETE' });
            const data = await response.json();
            if (response.ok) {
              Alert.alert('Success', 'Stage deleted');
              fetchStages();
              fetchWorkheads();
              onUpdate();
            } else {
              Alert.alert('Error', data.detail || 'Failed to delete stage');
            }
          } catch (error) {
            Alert.alert('Error', 'Network error');
          }
        },
      },
    ]);
  };

  const availableWorkheads = workheads.filter(wh => !wh.stage_assigned);

  const handleWorkheadSelect = (workhead) => {
    setFormData({ stage_name: formData.stage_name, workhead_id: workhead.id });
    setSelectedWorkhead({ id: workhead.id, name: workhead.name, employee_id: workhead.employee_id });
    setShowDropdown(false);
  };

  const renderStage = useCallback(({ item, index }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.stageNumber}>
            <Text style={styles.stageNumberText}>{index + 1}</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.stage_name}</Text>
            <View style={styles.workheadInfo}>
              <Icon name="account-hard-hat" size={16} color="#666" />
              <Text style={styles.cardSubtitle}> {item.workhead_name}</Text>
            </View>
            <Text style={styles.employeeId}>ID: {item.workhead_employee_id}</Text>
            <Text style={styles.cardDate}>Created: {new Date(item.created_at).toLocaleDateString()}</Text>
          </View>
          <IconButton icon="delete" iconColor="#B00020" size={24} onPress={() => handleDelete(item.id, item.stage_name)} />
        </View>
      </Card.Content>
    </Card>
  ), []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Stage Management</Text>
        <Button
          mode="contained"
          onPress={() => setShowForm(!showForm)}
          icon={showForm ? 'close' : 'plus'}
          style={styles.addButton}
          buttonColor="#F9AA33"
          textColor="#344955"
          disabled={availableWorkheads.length === 0 && !showForm}
        >
          {showForm ? 'Cancel' : 'Add Stage'}
        </Button>
      </View>

      {availableWorkheads.length === 0 && !showForm && (
        <Card style={styles.warningCard}>
          <Card.Content>
            <View style={styles.warningContent}>
              <Icon name="alert" size={30} color="#E65100" />
              <Text style={styles.warningText}>
                All workheads are assigned. Create more workheads to add new stages.
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}

      {showForm && (
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.formTitle}>Create New Stage</Text>
            <TextInput
              label="Stage Name"
              value={formData.stage_name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, stage_name: text }))}
              mode="outlined"
              style={styles.input}
              outlineColor="#344955"
              activeOutlineColor="#F9AA33"
              left={<TextInput.Icon icon="stairs" />}
            />
            
            <TouchableOpacity 
              style={[
                styles.dropdownButton,
                selectedWorkhead && styles.dropdownButtonSelected
              ]}
              onPress={() => setShowDropdown(!showDropdown)}
            >
              <Icon name="account-hard-hat" size={20} color="#344955" style={styles.dropdownIcon} />
              <Text style={[
                styles.dropdownButtonText,
                selectedWorkhead && styles.dropdownButtonTextSelected
              ]}>
                {selectedWorkhead ? `${selectedWorkhead.name} (${selectedWorkhead.employee_id})` : 'Select WorkHead'}
              </Text>
              {selectedWorkhead && (
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    setSelectedWorkhead(null);
                    setFormData({ stage_name: formData.stage_name, workhead_id: null });
                  }}
                  style={styles.clearButton}
                >
                  <Icon name="close-circle" size={20} color="#B00020" />
                </TouchableOpacity>
              )}
              <Icon name={showDropdown ? "chevron-up" : "chevron-down"} size={24} color="#344955" />
            </TouchableOpacity>

            {showDropdown && (
              <Card style={styles.dropdownCard}>
                <Card.Content style={styles.dropdownContent}>
                  {availableWorkheads.length > 0 ? (
                    availableWorkheads.map((wh) => (
                      <TouchableOpacity
                        key={wh.id}
                        style={styles.dropdownItem}
                        onPress={() => handleWorkheadSelect(wh)}
                      >
                        <Icon name="account-hard-hat" size={20} color="#666" />
                        <Text style={styles.dropdownItemText}>
                          {wh.name} ({wh.employee_id})
                        </Text>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <Text style={styles.noItemsText}>No available workheads</Text>
                  )}
                </Card.Content>
              </Card>
            )}
            
            {selectedWorkhead && (
              <View style={styles.selectedWorkhead}>
                <Icon name="check-circle" size={20} color="#2E7D32" />
                <Text style={styles.selectedWorkheadText}>
                  Selected: {selectedWorkhead.name} ({selectedWorkhead.employee_id})
                </Text>
              </View>
            )}
            
            <Button
              mode="contained"
              onPress={handleCreate}
              loading={loading}
              disabled={loading || availableWorkheads.length === 0}
              style={styles.submitButton}
              buttonColor="#344955"
              textColor="#FFFFFF"
            >
              Create Stage
            </Button>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={stages}
        renderItem={renderStage}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="stairs" size={80} color="#999" />
            <Text style={styles.emptyText}>No stages found</Text>
            <Text style={styles.emptySubtext}>Create stages to organize workflow</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: height * 0.02 },
  title: { fontSize: width * 0.05, fontWeight: 'bold', color: '#344955' },
  addButton: { borderRadius: 10 },
  warningCard: { marginBottom: height * 0.02, borderRadius: 15, backgroundColor: '#FFF3E0', elevation: 2 },
  warningContent: { flexDirection: 'row', alignItems: 'center' },
  warningText: { flex: 1, marginLeft: width * 0.03, fontSize: width * 0.035, color: '#E65100' },
  formCard: { marginBottom: height * 0.02, borderRadius: 15, backgroundColor: '#FFFFFF', elevation: 4 },
  formTitle: { fontSize: width * 0.045, fontWeight: '600', color: '#344955', marginBottom: height * 0.02 },
  input: { marginBottom: height * 0.015, backgroundColor: '#FFFFFF' },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#344955',
    borderRadius: 5,
    padding: width * 0.03,
    marginBottom: height * 0.015,
    backgroundColor: '#FFFFFF',
  },
  dropdownButtonSelected: {
    borderColor: '#F9AA33',
    backgroundColor: '#FFF8E1',
  },
  dropdownIcon: {
    marginRight: width * 0.02,
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: width * 0.038,
    color: '#344955',
  },
  dropdownButtonTextSelected: {
    color: '#344955',
    fontWeight: '600',
  },
  clearButton: {
    padding: width * 0.01,
    marginRight: width * 0.02,
  },
  dropdownCard: {
    marginBottom: height * 0.015,
    borderRadius: 10,
    elevation: 2,
    maxHeight: height * 0.3,
  },
  dropdownContent: {
    padding: 0,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: width * 0.03,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dropdownItemText: {
    marginLeft: width * 0.02,
    fontSize: width * 0.038,
    color: '#344955',
  },
  noItemsText: {
    padding: width * 0.03,
    textAlign: 'center',
    color: '#999',
    fontSize: width * 0.035,
  },
  selectedWorkhead: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#E8F5E9', 
    padding: width * 0.03, 
    borderRadius: 8, 
    marginBottom: height * 0.015 
  },
  selectedWorkheadText: { marginLeft: width * 0.02, fontSize: width * 0.035, color: '#2E7D32' },
  submitButton: { marginTop: height * 0.01, borderRadius: 10 },
  list: { paddingBottom: height * 0.02 },
  card: { marginBottom: height * 0.015, borderRadius: 15, backgroundColor: '#FFFFFF', elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  stageNumber: { width: width * 0.12, height: width * 0.12, borderRadius: (width * 0.12) / 2, backgroundColor: '#344955', justifyContent: 'center', alignItems: 'center' },
  stageNumberText: { fontSize: width * 0.05, fontWeight: 'bold', color: '#F9AA33' },
  cardContent: { flex: 1, marginLeft: width * 0.03 },
  cardTitle: { fontSize: width * 0.045, fontWeight: 'bold', color: '#344955' },
  workheadInfo: { flexDirection: 'row', alignItems: 'center', marginTop: height * 0.005 },
  cardSubtitle: { fontSize: width * 0.035, color: '#666' },
  employeeId: { fontSize: width * 0.03, color: '#999', marginTop: height * 0.003 },
  cardDate: { fontSize: width * 0.03, color: '#999', marginTop: height * 0.005 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: height * 0.05 },
  emptyText: { fontSize: width * 0.04, color: '#999', marginTop: height * 0.01 },
  emptySubtext: { fontSize: width * 0.035, color: '#BBB', marginTop: height * 0.005 },
});

export default StageManagement;