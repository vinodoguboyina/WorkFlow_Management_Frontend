import { useState, useEffect } from 'react';
import { 
  Alert, 
  Dimensions, 
  Modal, 
  StyleSheet, 
  TouchableOpacity, 
  View,
  ScrollView
} from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../../Config/auth';

const { width, height } = Dimensions.get('window');

const StageReassignmentModal = ({ 
  visible, 
  onDismiss, 
  stage, 
  workheads, 
  superadminId,
  onSuccess 
}) => {
  const [selectedWorkheadId, setSelectedWorkheadId] = useState(null);
  const [stageName, setStageName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Initialize state when modal opens or stage changes
  useEffect(() => {
    if (visible && stage) {
      setStageName(stage.stage_name || '');
      setSelectedWorkheadId(stage.workhead_id || null);
      setShowDropdown(false);
    }
  }, [visible, stage]);

  const handleUpdate = async () => {
    if (!stageName.trim()) {
      Alert.alert('Error', 'Stage name is required');
      return;
    }

    if (!selectedWorkheadId) {
      Alert.alert('Error', 'Please select a workhead');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/superadmin/${superadminId}/stages/${stage.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stage_name: stageName,
            workhead_id: selectedWorkheadId
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Stage updated successfully');
        onSuccess();
        onDismiss();
      } else {
        Alert.alert('Error', data.detail || 'Failed to update stage');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedWorkhead = workheads.find(wh => wh.id === selectedWorkheadId);

  if (!stage) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <TouchableOpacity 
        style={styles.overlay}
        activeOpacity={1}
        onPress={onDismiss}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          style={styles.modalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Icon name="pencil-box" size={24} color="#F9AA33" />
              <Text style={styles.title}>Edit Stage</Text>
            </View>
            <TouchableOpacity onPress={onDismiss} style={styles.closeButton}>
              <Icon name="close" size={24} color="#344955" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent}>
            <View style={styles.contentContainer}>
              {/* Stage Name Section */}
              <View style={styles.section}>
                <View style={styles.labelContainer}>
                  <Icon name="stairs" size={18} color="#344955" />
                  <Text style={styles.label}>Stage Name</Text>
                </View>
                <TextInput
                  value={stageName}
                  onChangeText={setStageName}
                  mode="outlined"
                  style={styles.input}
                  outlineColor="#E0E0E0"
                  activeOutlineColor="#F9AA33"
                  placeholder="Enter stage name"
                  placeholderTextColor="#999"
                />
              </View>

              {/* WorkHead Assignment Section */}
              <View style={styles.section}>
                <View style={styles.labelContainer}>
                  <Icon name="account-hard-hat" size={18} color="#344955" />
                  <Text style={styles.label}>Assign to WorkHead</Text>
                </View>
                
                <TouchableOpacity 
                  style={[
                    styles.dropdownButton,
                    selectedWorkhead && styles.dropdownButtonSelected,
                    showDropdown && styles.dropdownButtonActive
                  ]}
                  onPress={() => setShowDropdown(!showDropdown)}
                >
                  <View style={styles.dropdownLeft}>
                    <Icon 
                      name="account-hard-hat" 
                      size={20} 
                      color={selectedWorkhead ? "#F9AA33" : "#999"} 
                    />
                    <Text style={[
                      styles.dropdownButtonText,
                      selectedWorkhead && styles.dropdownButtonTextSelected
                    ]}>
                      {selectedWorkhead 
                        ? `${selectedWorkhead.name}` 
                        : 'Select WorkHead'}
                    </Text>
                  </View>
                  <Icon 
                    name={showDropdown ? "chevron-up" : "chevron-down"} 
                    size={24} 
                    color="#344955" 
                  />
                </TouchableOpacity>

                {selectedWorkhead && !showDropdown && (
                  <View style={styles.selectedInfoCompact}>
                    <Text style={styles.selectedIdText}>
                      ID: {selectedWorkhead.employee_id}
                    </Text>
                    {selectedWorkhead.stage_count > 0 && (
                      <View style={styles.stageCountBadge}>
                        <Icon name="stairs" size={12} color="#666" />
                        <Text style={styles.stageCountBadgeText}>
                          {selectedWorkhead.stage_count} assigned
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {showDropdown && (
                  <Card style={styles.dropdownCard}>
                    <ScrollView style={styles.dropdownScroll}>
                      <Card.Content style={styles.dropdownContent}>
                        {workheads.map((wh, index) => (
                          <TouchableOpacity
                            key={wh.id}
                            style={[
                              styles.dropdownItem,
                              wh.id === selectedWorkheadId && styles.dropdownItemSelected,
                              index === workheads.length - 1 && styles.dropdownItemLast
                            ]}
                            onPress={() => {
                              setSelectedWorkheadId(wh.id);
                              setShowDropdown(false);
                            }}
                          >
                            <Icon 
                              name="account-hard-hat" 
                              size={22} 
                              color={wh.id === selectedWorkheadId ? "#F9AA33" : "#666"} 
                            />
                            <View style={styles.dropdownItemText}>
                              <Text style={[
                                styles.workheadName,
                                wh.id === selectedWorkheadId && styles.workheadNameSelected
                              ]}>
                                {wh.name}
                              </Text>
                              <Text style={styles.workheadId}>ID: {wh.employee_id}</Text>
                              {wh.stage_count > 0 && (
                                <View style={styles.stageCountTag}>
                                  <Icon name="stairs" size={10} color="#F9AA33" />
                                  <Text style={styles.stageCountText}>
                                    {wh.stage_count} stage{wh.stage_count > 1 ? 's' : ''} assigned
                                  </Text>
                                </View>
                              )}
                            </View>
                            {wh.id === selectedWorkheadId && (
                              <Icon name="check-circle" size={22} color="#F9AA33" />
                            )}
                          </TouchableOpacity>
                        ))}
                      </Card.Content>
                    </ScrollView>
                  </Card>
                )}
              </View>

              {/* Change Summary */}
              {(stageName !== stage.stage_name || selectedWorkheadId !== stage.workhead_id) && (
                <View style={styles.changeSummary}>
                  <View style={styles.changeSummaryHeader}>
                    <Icon name="information" size={18} color="#2196F3" />
                    <Text style={styles.changeSummaryTitle}>Changes to be made:</Text>
                  </View>
                  {stageName !== stage.stage_name && (
                    <View style={styles.changeItem}>
                      <Text style={styles.changeLabel}>Stage name:</Text>
                      <Text style={styles.changeOld}>{stage.stage_name}</Text>
                      <Icon name="arrow-right" size={14} color="#666" />
                      <Text style={styles.changeNew}>{stageName}</Text>
                    </View>
                  )}
                  {selectedWorkheadId !== stage.workhead_id && selectedWorkhead && (
                    <View style={styles.changeItem}>
                      <Text style={styles.changeLabel}>WorkHead:</Text>
                      <Text style={styles.changeOld}>{stage.workhead_name}</Text>
                      <Icon name="arrow-right" size={14} color="#666" />
                      <Text style={styles.changeNew}>{selectedWorkhead.name}</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              mode="outlined"
              onPress={onDismiss}
              style={styles.cancelButton}
              textColor="#344955"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleUpdate}
              loading={loading}
              disabled={loading || !stageName.trim() || !selectedWorkheadId}
              style={styles.updateButton}
              buttonColor="#344955"
            >
              Update Stage
            </Button>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    width: '100%',
    maxHeight: height * 0.85,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#344955',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    maxHeight: height * 0.6,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#344955',
  },
  input: {
    backgroundColor: '#FFF',
    fontSize: 15,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 14,
    backgroundColor: '#FFF',
  },
  dropdownButtonSelected: {
    borderColor: '#F9AA33',
    backgroundColor: '#FFFBF0',
  },
  dropdownButtonActive: {
    borderColor: '#344955',
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dropdownButtonText: {
    fontSize: 15,
    color: '#999',
  },
  dropdownButtonTextSelected: {
    color: '#344955',
    fontWeight: '600',
  },
  selectedInfoCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  selectedIdText: {
    fontSize: 13,
    color: '#666',
  },
  stageCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stageCountBadgeText: {
    fontSize: 11,
    color: '#666',
  },
  dropdownCard: {
    marginTop: 8,
    borderRadius: 12,
    elevation: 3,
    maxHeight: height * 0.35,
  },
  dropdownScroll: {
    maxHeight: height * 0.35,
  },
  dropdownContent: {
    padding: 0,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 12,
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemSelected: {
    backgroundColor: '#FFFBF0',
  },
  dropdownItemText: {
    flex: 1,
  },
  workheadName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#344955',
  },
  workheadNameSelected: {
    color: '#F9AA33',
  },
  workheadId: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  stageCountTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  stageCountText: {
    fontSize: 11,
    color: '#F9AA33',
    fontWeight: '500',
  },
  changeSummary: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  changeSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  changeSummaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976D2',
  },
  changeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  changeLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  changeOld: {
    fontSize: 13,
    color: '#666',
    textDecorationLine: 'line-through',
  },
  changeNew: {
    fontSize: 13,
    color: '#2E7D32',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  cancelButton: {
    flex: 1,
    borderColor: '#344955',
    borderWidth: 1.5,
  },
  updateButton: {
    flex: 1,
  },
});

export default StageReassignmentModal;