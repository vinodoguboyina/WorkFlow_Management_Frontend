import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const ProfileModal = ({ visible, onClose, userData, userType }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.header}>
                <Icon name="account-circle" size={60} color="#F9AA33" />
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              {/* User Details */}
              <View style={styles.detailsContainer}>
                <Text style={styles.userName}>{userData.name}</Text>
                <View style={styles.roleTag}>
                  <Icon 
                    name={userType === 'manager' ? 'account-tie' : 'account-hard-hat'} 
                    size={16} 
                    color="#F9AA33" 
                  />
                  <Text style={styles.roleText}>
                    {userType === 'manager' ? 'Manager' : 'Work Head'}
                  </Text>
                </View>

                <View style={styles.divider} />

                {/* Info Rows */}
                <View style={styles.infoRow}>
                  <Icon name="badge-account" size={20} color="#666" />
                  <View style={styles.infoTextContainer}>
                    <Text style={styles.infoLabel}>Employee ID</Text>
                    <Text style={styles.infoValue}>{userData.employee_id}</Text>
                  </View>
                </View>

                {userType === 'workhead' && userData.stage_name && (
                  <View style={styles.infoRow}>
                    <Icon name="stairs" size={20} color="#666" />
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoLabel}>Assigned Stage</Text>
                      <Text style={styles.infoValue}>{userData.stage_name}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <Icon name="shield-account" size={20} color="#666" />
                  <View style={styles.infoTextContainer}>
                    <Text style={styles.infoLabel}>Account Type</Text>
                    <Text style={styles.infoValue}>
                      {userType === 'manager' ? 'Manager Account' : 'Work Head Account'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.85,
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#344955',
    paddingVertical: 24,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  detailsContainer: {
    padding: 20,
  },
  userName: {
    fontSize: width * 0.055,
    fontWeight: 'bold',
    color: '#344955',
    textAlign: 'center',
    marginBottom: 8,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'center',
    gap: 6,
  },
  roleText: {
    color: '#F9AA33',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: width * 0.032,
    color: '#888',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: width * 0.04,
    color: '#344955',
    fontWeight: '600',
  },
});

export default ProfileModal;