import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ManagerManagement from '../Components/SuperAdmin/ManagerManagement';
import OrderManagement from '../Components/SuperAdmin/OrderManagement';
import StageManagement from '../Components/SuperAdmin/StageManagement';
import WorkHeadManagement from '../Components/SuperAdmin/WorkHeadManagement';
import { API_BASE_URL } from '../Config/auth';
import { handleLogout } from '../Pages/LoginPage';

const { width, height } = Dimensions.get('window');

const SuperAdminDashboard = ({ route, navigation }) => {
  const { userData } = route.params;
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    managers: 0,
    workheads: 0,
    stages: 0,
    orders: 0,
  });
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [allOrders, setAllOrders] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    if (userData && userData.superadmin_id) {
      fetchDashboardData();
    }
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [managers, workheads, stages, orders] = await Promise.all([
        fetch(`${API_BASE_URL}/superadmin/${userData.superadmin_id}/managers`).then(r => r.json()),
        fetch(`${API_BASE_URL}/superadmin/${userData.superadmin_id}/workheads`).then(r => r.json()),
        fetch(`${API_BASE_URL}/superadmin/${userData.superadmin_id}/stages`).then(r => r.json()),
        fetch(`${API_BASE_URL}/superadmin/${userData.superadmin_id}/orders`).then(r => r.json()),
      ]);

      setAllOrders(Array.isArray(orders) ? orders : []);
      setStats({
        managers: Array.isArray(managers) ? managers.length : 0,
        workheads: Array.isArray(workheads) ? workheads.length : 0,
        stages: Array.isArray(stages) ? stages.length : 0,
        orders: Array.isArray(orders) ? orders.length : 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({ managers: 0, workheads: 0, stages: 0, orders: 0 });
      setAllOrders([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const onLogoutPress = () => {
    Alert.alert(
      'Logout Confirmation',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => handleLogout(navigation)
        }
      ]
    );
  };

  const formatDate = (date) => {
    if (!date) return 'Select Date';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const onDateChange = (event, selectedDate, type) => {
    if (type === 'from') {
      setShowFromPicker(false);
      if (selectedDate) setFromDate(selectedDate);
    } else {
      setShowToPicker(false);
      if (selectedDate) setToDate(selectedDate);
    }
  };

  const getFilteredHistoryOrders = () => {
    const completedOrders = allOrders.filter(o => o.is_completed);
    
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      
      return completedOrders.filter(order => {
        const orderDate = new Date(order.updated_at);
        return orderDate >= from && orderDate <= to;
      });
    }
    
    return completedOrders;
  };

  const tabs = [
    { key: 'dashboard', label: 'Dashboard', icon: 'view-dashboard' },
    { key: 'managers', label: 'Managers', icon: 'briefcase' },
    { key: 'workheads', label: 'WorkHeads', icon: 'account-hard-hat' },
    { key: 'stages', label: 'Stages', icon: 'stairs' },
    { key: 'orders', label: 'Orders', icon: 'package-variant-closed' },
  ];

  const statCards = [
    { value: stats.managers, label: 'Managers', icon: 'briefcase', bg: '#344955', iconColor: '#F9AA33' },
    { value: stats.workheads, label: 'Work Heads', icon: 'account-hard-hat', bg: '#F9AA33', textColor: '#344955' },
    { value: stats.stages, label: 'Stages', icon: 'stairs', bg: '#232F34', iconColor: '#F9AA33' },
    { value: stats.orders, label: 'Orders', icon: 'package-variant-closed', bg: '#4A6572', iconColor: '#F9AA33' },
  ];

  const quickActions = [
    { label: 'Add Manager', icon: 'account-plus', tab: 'managers' },
    { label: 'Add WorkHead', icon: 'hard-hat', tab: 'workheads' },
    { label: 'Manage Stages', icon: 'format-list-numbered', tab: 'stages' },
    { label: 'Create Order', icon: 'plus-box', tab: 'orders' },
  ];

  // Profile Modal Component
  const ProfileModal = () => (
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
        <TouchableOpacity 
          activeOpacity={1} 
          style={styles.profileModal}
          onPress={(e) => e.stopPropagation()}
        >
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setProfileModalVisible(false)}
          >
            <Icon name="close" size={24} color="#344955" />
          </TouchableOpacity>

          <View style={styles.profileHeader}>
            <Icon name="account-circle" size={80} color="#F9AA33" />
            <Text style={styles.profileName}>{userData.name}</Text>
            <Text style={styles.profileRole}>Super Admin</Text>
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
              <Icon name="identifier" size={24} color="#344955" />
              <View style={styles.detailText}>
                <Text style={styles.detailLabel}>SuperAdmin ID</Text>
                <Text style={styles.detailValue}>{userData.superadmin_id}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );

  // Header Component
  const Header = () => (
    <View>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            {showHistory && (
              <TouchableOpacity onPress={() => setShowHistory(false)} style={styles.backButton}>
                <Icon name="arrow-left" size={24} color="#F9AA33" />
              </TouchableOpacity>
            )}
            <View>
              <Text style={styles.headerTitle}>
                {showHistory ? 'Order History' : 'Super Admin'}
              </Text>
              {showHistory && (
                <Text style={styles.headerSubtitle}>Completed Orders</Text>
              )}
            </View>
          </View>
          <View style={styles.headerActions}>
            {!showHistory && (
              <>
                <TouchableOpacity 
                  onPress={() => setProfileModalVisible(true)}
                  style={styles.iconButton}
                >
                  <Icon name="account-circle" size={28} color="#F9AA33" />
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setShowHistory(true)}
                  style={styles.iconButton}
                >
                  <Icon name="history" size={24} color="#F9AA33" />
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity onPress={onLogoutPress} style={styles.iconButton}>
              <Icon name="logout" size={24} color="#F9AA33" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {!showHistory && (
        <View style={styles.tabBar}>
          <FlatList
            horizontal
            data={tabs}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.tab, activeTab === item.key && styles.tabActive]}
                onPress={() => setActiveTab(item.key)}
              >
                <Icon name={item.icon} size={20} color={activeTab === item.key ? '#F9AA33' : '#FFFFFF'} />
                <Text style={[styles.tabText, activeTab === item.key && styles.tabTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );

  const renderHistoryOrder = ({ item }) => (
    <Card style={styles.historyCard}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.orderHeaderRow}>
          <View style={styles.orderLeftHeader}>
            <Icon name="check-circle" size={28} color="#4CAF50" />
            <View style={styles.orderTitleContainer}>
              <Text style={styles.orderPoNumber}>{item.po_number}</Text>
              <Text style={styles.orderProductName}>{item.product_name}</Text>
            </View>
          </View>
        </View>

        <View style={styles.orderDetailsRow}>
          <View style={styles.orderDetailItem}>
            <Icon name="account" size={14} color="#666" />
            <Text style={styles.orderDetailText}>{item.customer_details || 'No customer'}</Text>
          </View>
          <View style={styles.orderDetailItem}>
            <Icon name="package-variant" size={14} color="#666" />
            <Text style={styles.orderDetailText}>Qty: {item.quantity || 0}</Text>
          </View>
        </View>

        <View style={styles.orderFooter}>
          <Icon name="calendar-check" size={14} color="#999" />
          <Text style={styles.orderDate}>
            Completed: {new Date(item.updated_at).toLocaleDateString('en-IN')}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  if (showHistory) {
    const filteredOrders = getFilteredHistoryOrders();

    return (
      <View style={styles.container}>
        <Header />
        <ProfileModal />
        
        {showFromPicker && (
          <DateTimePicker
            value={fromDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, d) => onDateChange(e, d, 'from')}
            maximumDate={toDate || new Date()}
          />
        )}
        {showToPicker && (
          <DateTimePicker
            value={toDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, d) => onDateChange(e, d, 'to')}
            minimumDate={fromDate || undefined}
            maximumDate={new Date()}
          />
        )}

        <View style={styles.historyContent}>
          <View style={styles.filterSection}>
            <View style={styles.filterHeaderRow}>
              <Text style={styles.filterLabel}>Filter by Date Range</Text>
              {(fromDate || toDate) && (
                <TouchableOpacity 
                  onPress={() => { setFromDate(null); setToDate(null); }} 
                  style={styles.clearButton}
                >
                  <Icon name="close-circle" size={18} color="#F44336" />
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.dateFiltersRow}>
              <TouchableOpacity
                style={[styles.dateButton, fromDate && styles.dateButtonSelected]}
                onPress={() => setShowFromPicker(true)}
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

          <FlatList
            data={filteredOrders}
            renderItem={renderHistoryOrder}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.historyList}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#F9AA33']}
              />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Icon name="history" size={60} color="#999" />
                <Text style={styles.emptyText}>No completed orders found</Text>
                {(fromDate || toDate) && (
                  <Text style={styles.emptySubText}>Try adjusting or clearing the date filter</Text>
                )}
              </View>
            }
          />
        </View>
      </View>
    );
  }

  if (activeTab === 'dashboard') {
    return (
      <View style={styles.container}>
        <ProfileModal />
        <FlatList
          ListHeaderComponent={Header}
          data={[{ key: 'dashboard-content' }]}
          keyExtractor={(item) => item.key}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F9AA33']} />}
          renderItem={() => (
            <View style={styles.content}>
              <View style={styles.statsGrid}>
                {statCards.map((stat, idx) => (
                  <Card key={idx} style={[styles.statCard, { backgroundColor: stat.bg }]}>
                    <Card.Content style={styles.statCardContent}>
                      <Icon name={stat.icon} size={width * 0.12} color={stat.iconColor || stat.textColor || '#FFFFFF'} />
                      <Text style={[styles.statNumber, stat.textColor && { color: stat.textColor }]}>{stat.value}</Text>
                      <Text style={[styles.statLabel, stat.textColor && { color: stat.textColor }]}>{stat.label}</Text>
                    </Card.Content>
                  </Card>
                ))}
              </View>

              <View style={styles.quickActions}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.actionGrid}>
                  {quickActions.map((action, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.actionButton}
                      onPress={() => setActiveTab(action.tab)}
                    >
                      <Icon name={action.icon} size={width * 0.1} color="#344955" />
                      <Text style={styles.actionText}>{action.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />
      <ProfileModal />
      
      <View style={styles.contentContainer}>
        {activeTab === 'managers' && (
          <ManagerManagement 
            superadminId={userData.superadmin_id} 
            onUpdate={fetchDashboardData} 
          />
        )}
        {activeTab === 'workheads' && (
          <WorkHeadManagement 
            superadminId={userData.superadmin_id} 
            onUpdate={fetchDashboardData} 
          />
        )}
        {activeTab === 'stages' && (
          <StageManagement 
            superadminId={userData.superadmin_id} 
            onUpdate={fetchDashboardData} 
          />
        )}
        {activeTab === 'orders' && (
          <OrderManagement 
            superadminId={userData.superadmin_id} 
            onUpdate={fetchDashboardData}
            showCompletedOrders={false}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: width * 0.04,
    paddingTop: height * 0.02,
  },
  header: {
    backgroundColor: '#344955',
    paddingTop: height * 0.05,
    paddingBottom: height * 0.02,
    paddingHorizontal: width * 0.05,
  },
  headerContent: {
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
  iconButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: width * 0.035,
    color: '#F9AA33',
    marginTop: height * 0.005,
  },
  
  // Profile Modal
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
    padding: 4,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  profileName: {
    fontSize: width * 0.055,
    fontWeight: 'bold',
    color: '#344955',
    marginTop: 12,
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
  
  tabBar: {
    backgroundColor: '#344955',
    paddingVertical: height * 0.01,
    borderTopWidth: 1,
    borderTopColor: '#F9AA33',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    marginHorizontal: width * 0.01,
    borderRadius: 20,
  },
  tabActive: {
    backgroundColor: '#232F34',
  },
  tabText: {
    color: '#FFFFFF',
    marginLeft: width * 0.02,
    fontSize: width * 0.035,
  },
  tabTextActive: {
    color: '#F9AA33',
    fontWeight: 'bold',
  },
  content: {
    padding: width * 0.04,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: height * 0.02,
  },
  statCard: {
    width: (width - width * 0.12) / 2,
    marginBottom: height * 0.02,
    borderRadius: 15,
    elevation: 4,
  },
  statCardContent: {
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  statNumber: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: height * 0.01,
  },
  statLabel: {
    fontSize: width * 0.035,
    color: '#FFFFFF',
    marginTop: height * 0.005,
  },
  quickActions: {
    marginTop: height * 0.02,
  },
  sectionTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#344955',
    marginBottom: height * 0.02,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - width * 0.12) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: height * 0.02,
    alignItems: 'center',
    marginBottom: height * 0.02,
    elevation: 3,
  },
  actionText: {
    marginTop: height * 0.01,
    fontSize: width * 0.035,
    color: '#344955',
    fontWeight: '600',
    textAlign: 'center',
  },

  // History
  historyContent: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  filterSection: {
    backgroundColor: '#FFF',
    padding: width * 0.04,
    marginTop: 16,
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
  historyList: {
    paddingBottom: 20,
  },
  historyCard: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFF',
    elevation: 3,
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
  },
  cardContent: {
    padding: 14,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderLeftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  orderTitleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  orderPoNumber: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#344955',
  },
  orderProductName: {
    fontSize: width * 0.036,
    fontWeight: '600',
    color: '#555',
    marginTop: 2,
  },
  orderDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderDetailText: {
    fontSize: width * 0.032,
    color: '#666',
  },
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  orderDate: {
    fontSize: width * 0.03,
    color: '#999',
    marginLeft: 6,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: width * 0.045,
    color: '#999',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubText: {
    fontSize: width * 0.035,
    color: '#BBB',
    marginTop: 8,
  },
});

export default SuperAdminDashboard;