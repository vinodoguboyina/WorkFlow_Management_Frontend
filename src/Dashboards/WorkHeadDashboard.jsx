import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Modal, Platform, RefreshControl, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DashboardStats from '../Components/WorkHead/DashboardStats';
import OrderCard from '../Components/WorkHead/OrderCard';
import OrderUpdateModal from '../Components/WorkHead/OrderUpdateModal';
import { API_BASE_URL } from '../Config/auth';
import { handleLogout } from '../Pages/LoginPage';

const { width, height } = Dimensions.get('window');

const WorkHeadDashboard = ({ route, navigation }) => {
  const { userData } = route.params;
  const [refreshing, setRefreshing] = useState(false);
  const [ordersData, setOrdersData] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  // History view states
  const [showHistory, setShowHistory] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/workhead/${userData.workhead_id}/orders`),
        fetch(`${API_BASE_URL}/workhead/${userData.workhead_id}/dashboard`),
      ]);

      if (ordersRes.ok && statsRes.ok) {
        setOrdersData(await ordersRes.json());
        setDashboardStats(await statsRes.json());
      } else {
        throw new Error('Failed to fetch');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const onLogoutPress = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          onPress: () => handleLogout(navigation),
          style: 'destructive'
        },
      ]
    );
  };

  const getFilteredOrders = () => {
    if (!ordersData) return [];
    const { orders } = ordersData;

    let byStatus = orders;

    if (showHistory) {
      byStatus = orders.filter(o => o.status === 'Completed');
      
      // Apply date filter ONLY if both dates are selected
      if (fromDate && toDate) {
        const from = new Date(fromDate);
        const to = new Date(toDate);
        from.setHours(0, 0, 0, 0);
        to.setHours(23, 59, 59, 999);
        
        byStatus = byStatus.filter(order => {
          const orderDate = new Date(order.updated_at);
          return orderDate >= from && orderDate <= to;
        });
      }
    } else {
      byStatus = orders.filter(o => o.status !== 'Completed');
      
      switch (filterStatus) {
        case 'all':
          byStatus = byStatus;
          break;
        case 'in_progress': 
          byStatus = byStatus.filter(o => o.status === 'In Progress'); 
          break;
        case 'pending': 
          byStatus = byStatus.filter(o => o.status === 'Pending'); 
          break;
        case 'current': 
          byStatus = byStatus.filter(o => o.is_current_stage); 
          break;
        case 'completed':
          byStatus = orders.filter(o => o.status === 'Completed');
          break;
        default: 
          byStatus = byStatus;
      }
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter(o => String(o.po_number || '').toLowerCase().includes(q));
  };

  const handleOrderPress = (order) => {
    if (showHistory) {
      Alert.alert('View Only', 'This is a completed order in history view.');
      return;
    }

    if (order.status === 'Completed') {
      Alert.alert('Not Allowed', 'This stage is already completed.');
      return;
    }
    if (!order.is_current_stage) {
      Alert.alert('Not Allowed', 'Please wait until the previous stage is completed before updating your status.');
      return;
    }
    setSelectedOrder(order);
    setUpdateModalVisible(true);
  };

  const handleUpdateOrder = async (updateData) => {
    if (!selectedOrder) return false;

    try {
      const res = await fetch(
        `${API_BASE_URL}/workhead/${userData.workhead_id}/orders/${selectedOrder.order_id}/update`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData),
        }
      );

      const data = await res.json();

      if (res.ok) {
        Alert.alert('Success', 'Order updated successfully');
        await fetchData();
        return true;
      } else {
        Alert.alert('Error', data.detail || 'Update failed');
        return false;
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
      return false;
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Select Date';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const onFromDateChange = (event, selectedDate) => {
    setShowFromPicker(false);
    if (selectedDate) {
      setFromDate(selectedDate);
    }
  };

  const onToDateChange = (event, selectedDate) => {
    setShowToPicker(false);
    if (selectedDate) {
      setToDate(selectedDate);
    }
  };

  const clearDateFilters = () => {
    setFromDate(null);
    setToDate(null);
  };

  if (!ordersData || !dashboardStats) {
    return (
      <View style={styles.loading}>
        <Icon name="loading" size={50} color="#F9AA33" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const filteredOrders = getFilteredOrders();

  const filterButtons = [
    { value: 'all', label: 'All', icon: 'format-list-bulleted' },
    { value: 'pending', label: 'Pending', icon: 'clock-outline' },
    { value: 'in_progress', label: 'Working', icon: 'progress-wrench' },
    { value: 'completed', label: 'Done', icon: 'check-circle' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {showHistory && (
            <TouchableOpacity onPress={() => setShowHistory(false)} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color="#F9AA33" />
            </TouchableOpacity>
          )}
          <View>
            <Text style={styles.headerTitle}>
              {showHistory ? 'Order History' : 'WorkHead Dashboard'}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {!showHistory && (
            <>
              <TouchableOpacity 
                onPress={() => setProfileModalVisible(true)}
                style={styles.profileButton}
              >
                <Icon name="account-circle" size={28} color="#F9AA33" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setShowHistory(true)}
                style={styles.historyButton}
              >
                <Icon name="history" size={24} color="#F9AA33" />
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity onPress={onLogoutPress}>
            <Icon name="logout" size={24} color="#F9AA33" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Profile Modal */}
      <Modal
        visible={profileModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setProfileModalVisible(false)}
        >
          <View style={styles.profileModal}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setProfileModalVisible(false)}
            >
              <Icon name="close" size={24} color="#344955" />
            </TouchableOpacity>

            <View style={styles.profileHeader}>
              <View style={styles.profileIconContainer}>
                <Icon name="account-circle" size={80} color="#F9AA33" />
              </View>
              <Text style={styles.profileName}>{userData.name}</Text>
              <Text style={styles.profileRole}>Work Head</Text>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <Icon name="badge-account" size={24} color="#344955" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Employee ID</Text>
                  <Text style={styles.detailValue}>{userData.employee_id}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Icon name="stairs" size={24} color="#344955" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Stage</Text>
                  <Text style={styles.detailValue}>{userData.stage_name}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Icon name="identifier" size={24} color="#344955" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>WorkHead ID</Text>
                  <Text style={styles.detailValue}>{userData.workhead_id}</Text>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Date Pickers */}
      {showFromPicker && (
        <DateTimePicker
          value={fromDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onFromDateChange}
          maximumDate={toDate || new Date()}
        />
      )}
      {showToPicker && (
        <DateTimePicker
          value={toDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onToDateChange}
          minimumDate={fromDate || undefined}
          maximumDate={new Date()}
        />
      )}

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F9AA33']} />}
        showsVerticalScrollIndicator={false}
      >
        {showHistory ? (
          <View style={styles.filterSection}>
            <View style={styles.filterHeaderRow}>
              <Text style={styles.filterLabel}>Filter by Date Range </Text>
              {(fromDate || toDate) && (
                <TouchableOpacity onPress={clearDateFilters} style={styles.clearButton}>
                  <Icon name="close-circle" size={18} color="#F44336" />
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.dateFiltersRow}>
              <TouchableOpacity
                style={[styles.dateButton, fromDate && styles.dateButtonSelected]}
                onPress={() => setShowFromPicker(true)}
                activeOpacity={0.7}
              >
                <Icon name="calendar-start" size={20} color={fromDate ? "#F9AA33" : "#344955"} />
                <View style={styles.dateTextContainer}>
                  <Text style={styles.dateLabel}>From</Text>
                  <Text style={[styles.dateValue, !fromDate && styles.dateValuePlaceholder]}>
                    {formatDate(fromDate)}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dateButton, toDate && styles.dateButtonSelected]}
                onPress={() => setShowToPicker(true)}
                activeOpacity={0.7}
              >
                <Icon name="calendar-end" size={20} color={toDate ? "#F9AA33" : "#344955"} />
                <View style={styles.dateTextContainer}>
                  <Text style={styles.dateLabel}>To</Text>
                  <Text style={[styles.dateValue, !toDate && styles.dateValuePlaceholder]}>
                    {formatDate(toDate)}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.statsCard}>
              <Icon name="check-circle" size={32} color="#4CAF50" />
              <View style={styles.statsTextContainer}>
                <Text style={styles.statsValue}>{filteredOrders.length}</Text>
                <Text style={styles.statsLabel}>
                  {fromDate && toDate ? 'Orders in Range' : 'Total Completed Orders'}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <DashboardStats statistics={dashboardStats.statistics} />
        )}

        <View style={styles.ordersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {showHistory ? 'History' : 'My Orders'}
            </Text>
            <View style={styles.searchContainer}>
              <TextInput
                placeholder="Search PO"
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchBar}
                placeholderTextColor="#888"
              />
            </View>
          </View>

          {!showHistory && (
            <View style={styles.filterContainer}>
              {filterButtons.map((button) => (
                <TouchableOpacity
                  key={button.value}
                  style={[
                    styles.filterButton,
                    filterStatus === button.value && styles.filterButtonActive
                  ]}
                  onPress={() => setFilterStatus(button.value)}
                >
                  <Icon 
                    name={button.icon} 
                    size={16} 
                    color={filterStatus === button.value ? '#FFF' : '#344955'} 
                  />
                  <Text style={[
                    styles.filterButtonText,
                    filterStatus === button.value && styles.filterButtonTextActive
                  ]}>
                    {button.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.ordersListContainer}>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((item) => (
                <OrderCard 
                  key={item.order_id.toString()} 
                  order={item} 
                  onUpdate={handleOrderPress}
                  showCompletedDate={showHistory}
                />
              ))
            ) : (
              <View style={styles.empty}>
                <Icon 
                  name={showHistory ? "history" : "package-variant-closed-remove"} 
                  size={60} 
                  color="#999" 
                />
                <View style={styles.emptyTextContainer}>
                  <Text style={styles.emptyText}>
                    {showHistory ? 'No completed orders found' : 'No orders found'}
                  </Text>
                  {showHistory && (fromDate || toDate) && (
                    <Text style={styles.emptySubText}>
                      Try adjusting or clearing the date filter
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <OrderUpdateModal
        visible={updateModalVisible}
        order={selectedOrder}
        onClose={() => {
          setUpdateModalVisible(false);
          setSelectedOrder(null);
        }}
        onUpdate={handleUpdateOrder}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  loadingText: { marginTop: 16, fontSize: width * 0.04, color: '#666' },
  header: {
    backgroundColor: '#344955',
    paddingTop: height * 0.05,
    paddingBottom: 12,
    paddingHorizontal: width * 0.05,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileButton: {
    padding: 4,
  },
  historyButton: {
    padding: 4,
  },
  headerTitle: { fontSize: width * 0.05, fontWeight: '600', color: '#FFF' },
  content: { flex: 1, padding: width * 0.04 },

  // Profile Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  profileModal: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    padding: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  profileIconContainer: {
    marginBottom: 12,
  },
  profileName: {
    fontSize: width * 0.055,
    fontWeight: 'bold',
    color: '#344955',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: width * 0.038,
    color: '#F9AA33',
    fontWeight: '600',
  },
  profileDetails: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
  },
  detailText: {
    marginLeft: 16,
    flex: 1,
  },
  detailLabel: {
    fontSize: width * 0.032,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#344955',
  },

  filterSection: {
    backgroundColor: '#FFF',
    padding: width * 0.04,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#344955',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    fontSize: width * 0.032,
    color: '#F44336',
    fontWeight: '600',
  },
  dateFiltersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateButtonSelected: {
    backgroundColor: '#FFF9E6',
    borderColor: '#F9AA33',
  },
  dateTextContainer: {
    marginLeft: 10,
    flex: 1,
  },
  dateLabel: {
    fontSize: width * 0.03,
    color: '#666',
  },
  dateValue: {
    fontSize: width * 0.036,
    fontWeight: '600',
    color: '#344955',
    marginTop: 2,
  },
  dateValuePlaceholder: {
    color: '#999',
    fontWeight: '400',
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 10,
  },
  statsTextContainer: {
    marginLeft: 16,
  },
  statsValue: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  statsLabel: {
    fontSize: width * 0.035,
    color: '#2E7D32',
  },

  ordersSection: { marginTop: 8, marginBottom: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: { fontSize: width * 0.048, fontWeight: 'bold', color: '#344955' },
  searchContainer: {
    width: '55%',
  },
  searchBar: {
    height: 40,
    borderRadius: 24,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    fontSize: width * 0.034,
  },
  filterContainer: { 
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  filterButtonActive: {
    backgroundColor: '#F9AA33',
    borderColor: '#F9AA33',
    elevation: 4,
    shadowOpacity: 0.2,
  },
  filterButtonText: {
    fontSize: width * 0.032,
    color: '#344955',
    fontWeight: '600',
    marginLeft: 4,
  },
  filterButtonTextActive: {
    color: '#FFF',
  },
  ordersListContainer: {
    gap: 12,
  },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyTextContainer: { alignItems: 'center' },
  emptyText: { fontSize: width * 0.04, color: '#999', marginTop: 12 },
  emptySubText: {
    fontSize: width * 0.035,
    color: '#BBB',
    marginTop: 8,
  },
});

export default WorkHeadDashboard;