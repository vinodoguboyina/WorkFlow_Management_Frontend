import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useEffect, useState, useCallback } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';
import { Button, Card, Chip, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_BASE_URL } from '../../Config/auth';
import CSVPreviewModal from './CSVPreviewModal';

const { width, height } = Dimensions.get('window');

const OrderManagement = ({ superadminId, onUpdate }) => {
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [formData, setFormData] = useState({ 
    po_number: '', 
    customer_details: '', 
    product_name: '', 
    quantity: '' 
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders`);
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      setDownloadingTemplate(true);
      
      // Create CSV template with headers and sample data
      const csvContent = `po_number,customer_details,product_name,quantity
PO0001,Company Name, City, Country,Product Name 1,100
PO0002,Another Company, Location,Product Name 2,250
PO0003,Customer Inc, Address,Product Name 3,500`;

      // Create file path
      const fileUri = FileSystem.documentDirectory + 'order_import_template.csv';
      
      // Write CSV content to file
// Corrected Line
await FileSystem.writeAsStringAsync(fileUri, csvContent, {
  encoding: 'utf8',
});
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Download Order Import Template',
          UTI: 'public.comma-separated-values-text'
        });
        Alert.alert('Success', 'Template downloaded successfully!');
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error downloading template:', error);
      Alert.alert('Error', 'Failed to download template');
    } finally {
      setDownloadingTemplate(false);
    }
  };
// ... rest of the component code ...
  const handleCreate = async () => {
    if (!formData.po_number.trim()) {
      Alert.alert('Error', 'PO Number is required');
      return;
    }

    const quantity = parseInt(formData.quantity) || 0;
    if (quantity < 0) {
      Alert.alert('Error', 'Quantity must be 0 or greater');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        po_number: formData.po_number.trim(),
        customer_details: formData.customer_details.trim() || "",
        product_name: formData.product_name.trim() || "",
        quantity
      };

      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Order created successfully');
        setFormData({ po_number: '', customer_details: '', product_name: '', quantity: '' });
        setShowForm(false);
        fetchOrders();
        onUpdate();
      } else {
        Alert.alert('Error', data.detail || 'Failed to create order');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const picked = result.assets?.[0] || result;
      const formData = new FormData();
      formData.append('file', {
        uri: picked.uri,
        type: picked.mimeType || 'application/octet-stream',
        name: picked.name || 'upload',
      });

      setUploading(true);
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders/parse-csv`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const data = await response.json();

      if (response.ok) {
        setParsedData(data);
        setPreviewVisible(true);
      } else {
        Alert.alert('Error', data.detail || 'Failed to parse file');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to process file');
    } finally {
      setUploading(false);
    }
  };

  const handleBulkCreate = async (editedOrders) => {
    try {
      const payload = editedOrders.map(order => ({
        po_number: order.po_number,
        customer_details: order.customer_details || "",
        product_name: order.product_name || "",
        quantity: order.quantity || 0
      }));

      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders/bulk-create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', `✓ Created: ${data.created_count} order(s)${data.error_count > 0 ? `\n✗ Errors: ${data.error_count}` : ''}`);
        setPreviewVisible(false);
        setParsedData(null);
        fetchOrders();
        onUpdate();
      } else {
        Alert.alert('Error', data.detail || 'Failed to create orders');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      'Confirm Clear All',
      'This will delete ALL orders and their stages. This action cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders/clear-all`, { method: 'DELETE' });
              const data = await response.json();
              if (response.ok) {
                Alert.alert('Success', `${data.deleted_count} order(s) deleted`);
                fetchOrders();
                onUpdate();
              } else {
                Alert.alert('Error', 'Failed to clear orders');
              }
            } catch (error) {
              Alert.alert('Error', 'Network error');
            }
          },
        },
      ]
    );
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders/${orderId}`);
      const data = await response.json();
      setOrderDetails(data);
      setDetailsVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch order details');
    }
  };

  const handleDelete = (orderId, poNumber) => {
    Alert.alert('Confirm Delete', `Delete order ${poNumber}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/superadmin/${superadminId}/orders/${orderId}`, { method: 'DELETE' });
            if (response.ok) {
              Alert.alert('Success', 'Order deleted');
              fetchOrders();
              onUpdate();
            } else {
              Alert.alert('Error', 'Failed to delete order');
            }
          } catch (error) {
            Alert.alert('Error', 'Network error');
          }
        },
      },
    ]);
  };

  const getStatusColor = (status) => {
    if (status === 'Completed') return '#2E7D32';
    if (status === 'In Progress') return '#1976D2';
    return '#E65100';
  };

  const renderOrder = useCallback(({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardRow}>
          <TouchableOpacity 
            style={styles.cardTouchable}
            onPress={() => fetchOrderDetails(item.id)}
            activeOpacity={0.7}
          >
            <View style={styles.iconBox}>
              <Icon name={item.is_completed ? 'check-circle' : 'package-variant'} size={36} color={item.is_completed ? '#2E7D32' : '#F9AA33'} />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{item.po_number}</Text>
              <Text style={styles.cardSubtitle}>{item.product_name || 'No product name'}</Text>
              <Text style={styles.customerText}>
                <Icon name="account" size={14} /> {item.customer_details || 'No customer'}
              </Text>
              <View style={styles.statusRow}>
                <Chip mode="flat" style={[styles.statusChip, { backgroundColor: `${getStatusColor(item.current_stage)}20` }]} textStyle={[styles.statusText, { color: getStatusColor(item.current_stage) }]} icon="progress-clock">
                  {item.current_stage}
                </Chip>
                <Text style={styles.qtyText}>Qty: {item.quantity || 0}</Text>
              </View>
            </View>
          </TouchableOpacity>
          <View style={styles.actions}>
            <IconButton 
              icon="eye" 
              iconColor="#1976D2" 
              size={22} 
              onPress={() => fetchOrderDetails(item.id)}
              style={styles.actionBtn}
            />
            <IconButton 
              icon="delete" 
              iconColor="#D32F2F" 
              size={22} 
              onPress={() => handleDelete(item.id, item.po_number)}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </Card.Content>
    </Card>
  ), []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Order Management</Text>
        <View style={styles.headerBtns}>
          <Button 
            mode="outlined" 
            onPress={handleDownloadTemplate} 
            icon="download" 
            style={styles.templateBtn} 
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            loading={downloadingTemplate}
            disabled={downloadingTemplate}
            textColor="#4CAF50"
          >
            Template
          </Button>
          <Button 
            mode="outlined" 
            onPress={handleFileUpload} 
            icon="upload" 
            style={styles.uploadBtn} 
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            loading={uploading} 
            disabled={uploading}
          >
            Upload
          </Button>
          <Button 
            mode="contained" 
            onPress={() => setShowForm(!showForm)} 
            icon={showForm ? 'close' : 'plus'} 
            style={styles.addBtn} 
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            buttonColor="#F9AA33"
          >
            {showForm ? 'Close' : 'Add'}
          </Button>
          <Button
            mode="contained"
            onPress={handleClearAll}
            icon="delete-sweep"
            style={styles.clearAllBtn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            buttonColor="#D32F2F"
          >
            Clear All
          </Button>
        </View>
      </View>

      {showForm && (
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.formTitle}>Create New Order</Text>
            <TextInput label="PO Number *" value={formData.po_number} onChangeText={(text) => setFormData(prev => ({ ...prev, po_number: text }))} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="file-document" />} />
            <TextInput label="Customer Details" value={formData.customer_details} onChangeText={(text) => setFormData(prev => ({ ...prev, customer_details: text }))} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="account" />} />
            <TextInput label="Product Name" value={formData.product_name} onChangeText={(text) => setFormData(prev => ({ ...prev, product_name: text }))} mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="package-variant" />} />
            <TextInput label="Quantity" value={formData.quantity} onChangeText={(text) => setFormData(prev => ({ ...prev, quantity: text }))} keyboardType="numeric" mode="outlined" style={styles.input} outlineColor="#344955" activeOutlineColor="#F9AA33" left={<TextInput.Icon icon="counter" />} placeholder="Default: 0" />
            <Button mode="contained" onPress={handleCreate} loading={loading} disabled={loading} style={styles.submitBtn} buttonColor="#344955">
              Create Order
            </Button>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="package-variant-closed-remove" size={80} color="#999" />
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySubtext}>Create orders to track production</Text>
          </View>
        }
      />

      <CSVPreviewModal visible={previewVisible} onDismiss={() => { setPreviewVisible(false); setParsedData(null); }} parsedData={parsedData} onCreateOrders={handleBulkCreate} />

      <Portal>
        <Modal visible={detailsVisible} onDismiss={() => setDetailsVisible(false)} contentContainerStyle={styles.modal}>
          {orderDetails && (
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{orderDetails.order.po_number}</Text>
                <IconButton icon="close" size={24} onPress={() => setDetailsVisible(false)} />
              </View>
              <View style={styles.modalContent}>
                <View style={styles.detailRow}>
                  <Icon name="package-variant" size={20} color="#666" />
                  <Text style={styles.detailLabel}>Product:</Text>
                  <Text style={styles.detailValue}>{orderDetails.order.product_name || 'Not specified'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icon name="account" size={20} color="#666" />
                  <Text style={styles.detailLabel}>Customer:</Text>
                  <Text style={styles.detailValue}>{orderDetails.order.customer_details || 'Not specified'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icon name="counter" size={20} color="#666" />
                  <Text style={styles.detailLabel}>Quantity:</Text>
                  <Text style={styles.detailValue}>{orderDetails.order.quantity || 0}</Text>
                </View>
                <Text style={styles.stagesTitle}>Production Stages</Text>
                {orderDetails.stages.map((stage, index) => (
                  <View key={stage.stage_id} style={styles.stageItem}>
                    <View style={styles.stageNum}>
                      <Text style={styles.stageNumText}>{index + 1}</Text>
                    </View>
                    <View style={styles.stageInfo}>
                      <Text style={styles.stageName}>{stage.stage_name}</Text>
                      <Text style={styles.stageWorkhead}>
                        <Icon name="account-hard-hat" size={14} /> {stage.workhead_name}
                      </Text>
                      <Chip mode="flat" style={[styles.stageChip, { backgroundColor: `${getStatusColor(stage.status)}20` }]} textStyle={[styles.stageChipText, { color: getStatusColor(stage.status) }]}>
                        {stage.status}
                      </Chip>
                      {stage.remarks && <Text style={styles.stageRemarks}>Note: {stage.remarks}</Text>}
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15, 
    paddingHorizontal: 5,
    flexWrap: 'wrap',
    gap: 10
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#344955' },
  headerBtns: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10,
    flexWrap: 'wrap'
  },
  templateBtn: {
    borderRadius: 10,
    borderColor: '#4CAF50',
    borderWidth: 1.5,
    minWidth: 110
  },
  uploadBtn: { 
    borderRadius: 10, 
    borderColor: '#344955',
    borderWidth: 1.5,
    minWidth: 100
  },
  addBtn: { 
    borderRadius: 10,
    minWidth: 100
  },
  clearAllBtn: {
    borderRadius: 10,
    minWidth: 110
  },
  btnContent: {
    height: 42,
    paddingHorizontal: 8
  },
  btnLabel: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3
  },
  formCard: { marginBottom: 15, borderRadius: 15, backgroundColor: '#FFF', elevation: 4 },
  formTitle: { fontSize: 18, fontWeight: '600', color: '#344955', marginBottom: 15 },
  input: { marginBottom: 12, backgroundColor: '#FFF' },
  submitBtn: { marginTop: 10, borderRadius: 10 },
  list: { paddingBottom: 20 },
  card: { marginBottom: 12, borderRadius: 15, backgroundColor: '#FFF', elevation: 3 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTouchable: { flexDirection: 'row', flex: 1 },
  iconBox: { width: 55, height: 55, borderRadius: 27.5, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#344955' },
  cardSubtitle: { fontSize: 15, color: '#666', marginTop: 3 },
  customerText: { fontSize: 13, color: '#999', marginTop: 3 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, justifyContent: 'space-between' },
  statusChip: { marginTop: 4 },
  statusText: { fontSize: 12 },
  qtyText: { fontSize: 14, color: '#666', fontWeight: '600' },
  actions: { 
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  actionBtn: {
    margin: 0,
    backgroundColor: '#F5F5F5',
    borderRadius: 8
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 50 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 10 },
  emptySubtext: { fontSize: 14, color: '#BBB', marginTop: 5 },
  modal: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 15, maxHeight: height * 0.8 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#E0E0E0', paddingBottom: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#344955' },
  modalContent: { maxHeight: height * 0.6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  detailLabel: { fontSize: 15, color: '#666', marginLeft: 8, fontWeight: '600' },
  detailValue: { fontSize: 15, color: '#344955', marginLeft: 8, flex: 1 },
  stagesTitle: { fontSize: 18, fontWeight: 'bold', color: '#344955', marginTop: 15, marginBottom: 12 },
  stageItem: { flexDirection: 'row', marginBottom: 12, padding: 12, backgroundColor: '#F5F5F5', borderRadius: 10 },
  stageNum: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#344955', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stageNumText: { color: '#F9AA33', fontWeight: 'bold', fontSize: 14 },
  stageInfo: { flex: 1 },
  stageName: { fontSize: 16, fontWeight: '600', color: '#344955' },
  stageWorkhead: { fontSize: 13, color: '#666', marginTop: 3 },
  stageChip: { marginTop: 5, alignSelf: 'flex-start' },
  stageChipText: { fontSize: 12 },
  stageRemarks: { fontSize: 13, color: '#666', fontStyle: 'italic', marginTop: 5 },
});

export default OrderManagement;