import React, { useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const CSVPreviewModal = ({ visible, onDismiss, parsedData, onCreateOrders }) => {
  const [editableOrders, setEditableOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (parsedData?.orders) {
      setEditableOrders(parsedData.orders);
    }
  }, [parsedData]);

  const handleFieldChange = (index, field, value) => {
    const updated = [...editableOrders];
    updated[index][field] = value;
    setEditableOrders(updated);
  };

  const handleRemoveOrder = (index) => {
    const updated = editableOrders.filter((_, i) => i !== index);
    setEditableOrders(updated);
  };

  const handleAddNewOrder = () => {
    const newOrder = {
      row_number: editableOrders.length + 1,
      po_number: '',
      customer_details: '',
      product_name: '',
      quantity: 0
    };
    setEditableOrders([...editableOrders, newOrder]);
  };

  const handleCreateAll = async () => {
    if (editableOrders.length === 0) {
      Alert.alert('Error', 'No orders to create');
      return;
    }

    const invalid = editableOrders.filter(order => !order.po_number || order.po_number.trim() === '');
    if (invalid.length > 0) {
      Alert.alert('Error', 'All orders must have a PO Number');
      return;
    }

    setLoading(true);
    try {
      await onCreateOrders(editableOrders);
    } finally {
      setLoading(false);
    }
  };

  const renderOrderItem = ({ item, index }) => (
    <Card style={styles.orderCard}>
      <Card.Content>
        <View style={styles.orderHeader}>
          <Text style={styles.rowNumber}>Order {item.row_number}</Text>
          <IconButton icon="close" size={20} iconColor="#B00020" onPress={() => handleRemoveOrder(index)} />
        </View>

        <TextInput label="PO Number *" value={item.po_number} onChangeText={(text) => handleFieldChange(index, 'po_number', text)} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="file-document" />} error={!item.po_number} />

        <TextInput label="Customer Details" value={item.customer_details} onChangeText={(text) => handleFieldChange(index, 'customer_details', text)} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="account" />} />

        <TextInput label="Product Name" value={item.product_name} onChangeText={(text) => handleFieldChange(index, 'product_name', text)} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="package-variant" />} />

        <TextInput label="Quantity" value={String(item.quantity)} onChangeText={(text) => handleFieldChange(index, 'quantity', parseInt(text) || 0)} keyboardType="numeric" mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="counter" />} />
      </Card.Content>
    </Card>
  );

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.modal}>
        <View style={styles.modalHeader}>
          <View>
            <Text style={styles.modalTitle}>Preview & Edit Orders</Text>
            <Text style={styles.modalSubtitle}>{editableOrders.length} order(s) ready</Text>
          </View>
          <IconButton icon="close" size={24} onPress={onDismiss} />
        </View>

        {parsedData?.errors && parsedData.errors.length > 0 && (
          <Card style={styles.errorCard}>
            <Card.Content>
              <Text style={styles.errorTitle}>
                <Icon name="alert-circle" size={16} /> Errors Found
              </Text>
              {parsedData.errors.slice(0, 3).map((error, idx) => (
                <Text key={idx} style={styles.errorText}>• {error}</Text>
              ))}
              {parsedData.errors.length > 3 && (
                <Text style={styles.errorText}>... and {parsedData.errors.length - 3} more</Text>
              )}
            </Card.Content>
          </Card>
        )}

        <FlatList
          data={editableOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item, index) => `order-${index}`}
          contentContainerStyle={styles.ordersList}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="file-document-outline" size={60} color="#999" />
              <Text style={styles.emptyText}>No orders to display</Text>
            </View>
          }
        />

        <View style={styles.footer}>
          <Button mode="outlined" onPress={handleAddNewOrder} icon="plus" style={styles.addItemBtn} textColor="#F9AA33">
            Add Item
          </Button>
          <Button mode="outlined" onPress={onDismiss} style={styles.cancelBtn} textColor="#344955">
            Cancel
          </Button>
          <Button mode="contained" onPress={handleCreateAll} style={styles.createBtn} buttonColor="#344955" textColor="#FFFFFF" loading={loading} disabled={loading || editableOrders.length === 0}>
            Create {editableOrders.length}
          </Button>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: { backgroundColor: 'white', margin: 15, borderRadius: 15, maxHeight: height * 0.85, padding: 15 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#E0E0E0', paddingBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#344955' },
  modalSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  errorCard: { backgroundColor: '#FFEBEE', marginBottom: 12, borderRadius: 10 },
  errorTitle: { fontSize: 15, fontWeight: '600', color: '#B00020', marginBottom: 6 },
  errorText: { fontSize: 13, color: '#C62828', marginVertical: 2 },
  ordersList: { paddingBottom: 15 },
  orderCard: { marginBottom: 12, borderRadius: 12, backgroundColor: '#FAFAFA' },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  rowNumber: { fontSize: 15, fontWeight: '600', color: '#F9AA33' },
  input: { marginBottom: 10, backgroundColor: '#FFF' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  addItemBtn: { flex: 1, borderRadius: 10, borderColor: '#F9AA33' },
  cancelBtn: { flex: 1, borderRadius: 10, borderColor: '#344955' },
  createBtn: { flex: 1.5, borderRadius: 10 },
});

export default CSVPreviewModal;