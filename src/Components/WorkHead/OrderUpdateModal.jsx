import { useEffect, useState } from 'react';
import { Alert, Dimensions, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { Button, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const OrderUpdateModal = ({ visible, order, onClose, onUpdate }) => {
  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (visible) {
      setStatus('');
      setRemarks(order?.remarks || '');
    }
  }, [visible, order]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    
    if (!order) {
      Alert.alert('No order selected', 'Please select an order to update.');
      return;
    }

    if (!status) {
      Alert.alert('Select Status', 'Please select a status to update.');
      return;
    }

    if (order.status === 'Completed') {
      Alert.alert('Cannot Update', 'This order is already completed.');
      return;
    }

    Alert.alert(
      'Confirm Update',
      `Update status to "${status}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdating(true);
            const success = await onUpdate({ status, remarks: remarks.trim() });
            setUpdating(false);
            if (success) onClose();
          },
        },
      ]
    );
  };

  const getStatusColor = (s) => {
    if (s === 'Completed') return '#2E7D32';
    if (s === 'In Progress') return '#1976D2';
    return '#E65100';
  };

  if (!order) return null;

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onClose} contentContainerStyle={styles.modal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.header}>
                <Text style={styles.title}>Update Order</Text>
                <IconButton icon="close" size={20} onPress={onClose} />
              </View>

              <View style={styles.info}>
                <Text style={styles.infoText}><Text style={styles.label}>PO:</Text> {order.po_number}</Text>
                <Text style={styles.infoText}><Text style={styles.label}>Product:</Text> {order.product_name}</Text>
                <Text style={styles.infoText}><Text style={styles.label}>Qty:</Text> {order.quantity}</Text>
              </View>

              <Text style={styles.sectionTitle}>Select Status</Text>
              <View style={styles.statusGrid}>
                {['In Progress', 'Completed'].map((s) => (
                  <TouchableWithoutFeedback key={s} onPress={() => setStatus(s)}>
                    <View style={[
                      styles.statusCard,
                      { borderColor: getStatusColor(s) },
                      status === s && { backgroundColor: `${getStatusColor(s)}20`, borderWidth: 3 }
                    ]}>
                      <Icon
                        name={s === 'Completed' ? 'check-circle' : 'progress-clock'}
                        size={30}
                        color={getStatusColor(s)}
                      />
                      <Text style={[styles.statusText, { color: getStatusColor(s) }]}>{s}</Text>
                      {status === s && (
                        <Icon
                          name="check"
                          size={20}
                          color={getStatusColor(s)}
                          style={styles.checkIcon}
                        />
                      )}
                    </View>
                  </TouchableWithoutFeedback>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Remarks (Optional)</Text>
              <TextInput
                value={remarks}
                onChangeText={setRemarks}
                mode="outlined"
                multiline
                numberOfLines={3}
                style={styles.input}
                outlineColor="#CCC"
                activeOutlineColor="#F9AA33"
                placeholder="Add notes..."
                placeholderTextColor="#888"
                maxLength={300}
                returnKeyType="done"
                blurOnSubmit
              />

              <View style={styles.actions}>
                <Button mode="outlined" onPress={onClose} disabled={updating} style={styles.btnCancel}>
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={handleSubmit}
                  loading={updating}
                  disabled={updating}
                  buttonColor="#344955"
                  textColor="#FFFFFF"
                  style={styles.btnSubmit}
                >
                  Update
                </Button>
              </View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    margin: width * 0.05,
    borderRadius: 15,
    maxHeight: height * 0.85,
    padding: width * 0.04,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 10,
    marginBottom: 15,
  },
  title: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#344955',
  },
  info: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  infoText: {
    fontSize: width * 0.036,
    color: '#666',
    marginBottom: 5,
  },
  label: {
    fontWeight: '700',
    color: '#344955',
  },
  sectionTitle: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#344955',
    marginBottom: 10,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statusCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 3,
    borderRadius: 10,
    borderWidth: 2,
    backgroundColor: '#FFF',
    position: 'relative',
  },
  statusText: {
    fontSize: width * 0.03,
    fontWeight: '600',
    marginTop: 5,
    textAlign: 'center',
  },
  checkIcon: {
    position: 'absolute',
    top: 5,
    right: 5,
  },
  input: {
    backgroundColor: '#FFF',
    marginBottom: 15,
    fontSize: width * 0.036,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  btnCancel: {
    borderColor: '#999',
  },
  btnSubmit: {
    minWidth: width * 0.3,
  },
});

export default OrderUpdateModal;