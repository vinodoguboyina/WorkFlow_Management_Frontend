import React, { useState, useEffect } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { Button, IconButton, Modal, Portal, Text, TextInput, DataTable } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const CSVPreviewModal = ({ visible, onDismiss, parsedData, onCreateOrders }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    if (parsedData?.orders) {
      setOrders(parsedData.orders);
    }
  }, [parsedData]);

  const handleAddNew = () => {
    setOrders([...orders, {
      po_number: '',
      customer_details: '',
      product_name: '',
      quantity: 0,
      row_number: orders.length + 1
    }]);
  };

  const handleRemove = (index) => {
    setOrders(orders.filter((_, i) => i !== index));
  };

  const handleEdit = (index, field, value) => {
    const updated = [...orders];
    updated[index][field] = field === 'quantity' ? (parseInt(value) || 0) : value;
    setOrders(updated);
  };

  const handleCreate = async () => {
    const invalid = orders.filter(o => !o.po_number?.trim());
    if (invalid.length > 0) {
      Alert.alert('Error', 'All orders must have a PO Number');
      return;
    }

    setLoading(true);
    try {
      await onCreateOrders(orders);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.modal}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Preview & Edit Orders</Text>
            <Text style={styles.subtitle}>{orders.length} order(s) ready</Text>
          </View>
          <IconButton icon="close" onPress={onDismiss} />
        </View>

        {parsedData?.errors?.length > 0 && (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>⚠ {parsedData.errors.length} Error(s) Found</Text>
            {parsedData.errors.slice(0, 2).map((err, i) => (
              <Text key={i} style={styles.errorText}>• {err}</Text>
            ))}
            {parsedData.errors.length > 2 && (
              <Text style={styles.errorText}>... +{parsedData.errors.length - 2} more</Text>
            )}
          </View>
        )}

        <Button 
          mode="outlined" 
          icon="plus" 
          onPress={handleAddNew} 
          style={styles.addBtn}
          textColor="#344955"
        >
          Add New Order
        </Button>

        <ScrollView horizontal style={styles.tableScroll}>
          <DataTable style={styles.table}>
            <DataTable.Header style={styles.tableHeader}>
              <DataTable.Title style={styles.col1}><Text style={styles.headerText}>#</Text></DataTable.Title>
              <DataTable.Title style={styles.col2}><Text style={styles.headerText}>PO Number*</Text></DataTable.Title>
              <DataTable.Title style={styles.col3}><Text style={styles.headerText}>Customer</Text></DataTable.Title>
              <DataTable.Title style={styles.col3}><Text style={styles.headerText}>Product</Text></DataTable.Title>
              <DataTable.Title style={styles.col4}><Text style={styles.headerText}>Qty</Text></DataTable.Title>
              <DataTable.Title style={styles.col5}><Text style={styles.headerText}>Actions</Text></DataTable.Title>
            </DataTable.Header>

            <ScrollView style={styles.tableBody}>
              {orders.map((order, idx) => (
                <DataTable.Row key={idx} style={styles.row}>
                  <DataTable.Cell style={styles.col1}>
                    <Text style={styles.rowNum}>{idx + 1}</Text>
                  </DataTable.Cell>
                  
                  <DataTable.Cell style={styles.col2}>
                    {editingIndex === idx ? (
                      <TextInput
                        value={order.po_number}
                        onChangeText={(text) => handleEdit(idx, 'po_number', text)}
                        mode="outlined"
                        dense
                        style={styles.editInput}
                        error={!order.po_number}
                      />
                    ) : (
                      <Text 
                        style={[styles.cellText, !order.po_number && styles.errorText]}
                        onPress={() => setEditingIndex(idx)}
                      >
                        {order.po_number || 'Required'}
                      </Text>
                    )}
                  </DataTable.Cell>

                  <DataTable.Cell style={styles.col3}>
                    {editingIndex === idx ? (
                      <TextInput
                        value={order.customer_details}
                        onChangeText={(text) => handleEdit(idx, 'customer_details', text)}
                        mode="outlined"
                        dense
                        style={styles.editInput}
                      />
                    ) : (
                      <Text style={styles.cellText} onPress={() => setEditingIndex(idx)}>
                        {order.customer_details || '-'}
                      </Text>
                    )}
                  </DataTable.Cell>

                  <DataTable.Cell style={styles.col3}>
                    {editingIndex === idx ? (
                      <TextInput
                        value={order.product_name}
                        onChangeText={(text) => handleEdit(idx, 'product_name', text)}
                        mode="outlined"
                        dense
                        style={styles.editInput}
                      />
                    ) : (
                      <Text style={styles.cellText} onPress={() => setEditingIndex(idx)}>
                        {order.product_name || '-'}
                      </Text>
                    )}
                  </DataTable.Cell>

                  <DataTable.Cell style={styles.col4}>
                    {editingIndex === idx ? (
                      <TextInput
                        value={String(order.quantity)}
                        onChangeText={(text) => handleEdit(idx, 'quantity', text)}
                        keyboardType="numeric"
                        mode="outlined"
                        dense
                        style={styles.editInput}
                      />
                    ) : (
                      <Text style={styles.cellText} onPress={() => setEditingIndex(idx)}>
                        {order.quantity || 0}
                      </Text>
                    )}
                  </DataTable.Cell>

                  <DataTable.Cell style={styles.col5}>
                    <View style={styles.actionBtns}>
                      {editingIndex === idx ? (
                        <IconButton
                          icon="check"
                          size={18}
                          iconColor="#2E7D32"
                          onPress={() => setEditingIndex(null)}
                        />
                      ) : (
                        <IconButton
                          icon="pencil"
                          size={18}
                          iconColor="#1976D2"
                          onPress={() => setEditingIndex(idx)}
                        />
                      )}
                      <IconButton
                        icon="delete"
                        size={18}
                        iconColor="#B00020"
                        onPress={() => handleRemove(idx)}
                      />
                    </View>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </ScrollView>
          </DataTable>
        </ScrollView>

        {orders.length === 0 && (
          <View style={styles.empty}>
            <Icon name="table-off" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No orders to display</Text>
          </View>
        )}

        <View style={styles.footer}>
          <Button mode="outlined" onPress={onDismiss} style={styles.cancelBtn}>
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleCreate}
            buttonColor="#344955"
            loading={loading}
            disabled={loading || orders.length === 0}
            style={styles.createBtn}
          >
            Create {orders.length} Order(s)
          </Button>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    maxHeight: height * 0.85,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 12,
    marginBottom: 12,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#344955' },
  subtitle: { fontSize: 13, color: '#666', marginTop: 4 },
  errorBox: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  errorTitle: { fontSize: 14, fontWeight: '600', color: '#B00020', marginBottom: 6 },
  errorText: { fontSize: 12, color: '#C62828', marginVertical: 2 },
  addBtn: { marginBottom: 12, borderColor: '#344955' },
  tableScroll: { maxHeight: height * 0.5 },
  table: { minWidth: width * 1.5 },
  tableHeader: { backgroundColor: '#F5F5F5', height: 40 },
  headerText: { fontWeight: 'bold', fontSize: 13, color: '#344955' },
  tableBody: { maxHeight: height * 0.45 },
  row: { borderBottomWidth: 1, borderBottomColor: '#EEE', minHeight: 56 },
  col1: { flex: 0.5, justifyContent: 'center' },
  col2: { flex: 2, justifyContent: 'center' },
  col3: { flex: 2, justifyContent: 'center' },
  col4: { flex: 1, justifyContent: 'center' },
  col5: { flex: 1.5, justifyContent: 'center' },
  rowNum: { fontSize: 13, color: '#666', fontWeight: '600' },
  cellText: { fontSize: 13, color: '#344955' },
  editInput: { fontSize: 12, height: 36 },
  actionBtns: { flexDirection: 'row', gap: 4 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, color: '#999', marginTop: 8 },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginTop: 12,
  },
  cancelBtn: { flex: 1, borderColor: '#344955' },
  createBtn: { flex: 2 },
});

export default CSVPreviewModal;