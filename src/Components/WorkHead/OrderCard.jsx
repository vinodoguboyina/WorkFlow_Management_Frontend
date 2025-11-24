import React from 'react';
import { Dimensions, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const OrderCard = ({ order, onUpdate, showCompletedDate = false }) => {
  const getStatusColor = (status) => {
    if (status === 'Completed') return '#4CAF50';
    if (status === 'In Progress') return '#2196F3';
    return '#FF9800';
  };

  const getStatusIcon = (status) => {
    if (status === 'Completed') return 'check-circle';
    if (status === 'In Progress') return 'progress-clock';
    return 'clock-outline';
  };

  const canUpdate = order.is_current_stage && order.status !== 'Completed';

  // Display "Active" when it's the current stage and status is Pending
  const displayStatus = canUpdate && order.status === 'Pending' ? 'Active' : order.status;
  const displayStatusColor = canUpdate && order.status === 'Pending' ? '#4CAF50' : getStatusColor(order.status);
  const displayStatusIcon = canUpdate && order.status === 'Pending' ? 'lightning-bolt' : getStatusIcon(order.status);

  return (
    <TouchableOpacity onPress={() => onUpdate(order)} activeOpacity={0.7}>
      <Card style={[styles.card, canUpdate && styles.activeCard, showCompletedDate && styles.completedCard]}>
        <Card.Content style={styles.cardContent}>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.leftHeader}>
              <Text style={styles.poNumber}>{order.po_number}</Text>
              {canUpdate && !showCompletedDate && (
                <View style={styles.activeBadge}>
                  <Icon name="lightning-bolt" size={12} color="#FFF" />
                  <Text style={styles.activeBadgeText}>Your Turn</Text>
                </View>
              )}
            </View>
            <View style={[styles.statusBadge, { backgroundColor: displayStatusColor }]}>
              <Icon name={displayStatusIcon} size={14} color="#FFF" />
              <Text style={styles.statusText}>{displayStatus}</Text>
            </View>
          </View>

          {/* Product Info */}
          <Text style={styles.productName}>{order.product_name}</Text>

          {/* Details Row */}
          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Icon name="account" size={14} color="#666" />
              <Text style={styles.detailText}>{order.customer_details}</Text>
            </View>
            <View style={styles.detailItem}>
              <Icon name="package-variant" size={14} color="#666" />
              <Text style={styles.detailText}>Qty: {order.quantity}</Text>
            </View>
          </View>

          {/* Remarks */}
          {order.remarks && (
            <View style={styles.remarksBox}>
              <Icon name="note-text-outline" size={14} color="#888" />
              <Text style={styles.remarksText} numberOfLines={2}>{order.remarks}</Text>
            </View>
          )}

          {/* Completion Date (only show in history) */}
          {showCompletedDate && order.updated_at && (
            <View style={styles.completionDateBox}>
              <Icon name="calendar-check" size={14} color="#999" />
              <Text style={styles.completionDateText}>
                Completed: {new Date(order.updated_at).toLocaleDateString('en-IN')}
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activeCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#F9AA33',
    elevation: 5,
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  completedCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
  },
  cardContent: {
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  poNumber: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#344955',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
    gap: 4,
  },
  activeBadgeText: {
    color: '#FFF',
    fontSize: width * 0.028,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    color: '#FFF',
    fontSize: width * 0.03,
    fontWeight: '600',
  },
  productName: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#555',
    marginBottom: 10,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: width * 0.032,
    color: '#666',
  },
  remarksBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9F9F9',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    gap: 6,
  },
  remarksText: {
    fontSize: width * 0.03,
    color: '#666',
    fontStyle: 'italic',
    flex: 1,
  },
  completionDateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  completionDateText: {
    fontSize: width * 0.03,
    color: '#999',
    marginLeft: 6,
  },
});

export default OrderCard;