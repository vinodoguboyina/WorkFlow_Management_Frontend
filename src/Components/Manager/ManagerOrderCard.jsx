import React from 'react';
import { Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const ManagerOrderCard = ({ order, onPress, showCompletedDate = false }) => {
  const getStageColor = (status) => {
    if (status === 'Completed') return '#4CAF50';
    if (status === 'In Progress' || status.includes('In Progress')) return '#2196F3';
    return '#BDBDBD';
  };

  return (
    <TouchableOpacity onPress={() => onPress(order)} activeOpacity={0.7}>
      <Card style={[styles.card, showCompletedDate && styles.completedCard]}>
        <Card.Content style={styles.cardContent}>
          <View style={styles.headerRow}>
            <View style={styles.leftHeader}>
              <Icon
                name={order.is_completed ? 'check-circle' : 'package-variant'}
                size={32}
                color={order.is_completed ? '#4CAF50' : '#F9AA33'}
              />
              <View style={styles.titleContainer}>
                <Text style={styles.poNumber}>{order.po_number}</Text>
                <Text style={styles.productName}>{order.product_name}</Text>
              </View>
            </View>
          </View>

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

          {/* Stage Progress Indicators */}
          <View style={styles.stagesContainer}>
            <View style={styles.stageDotsContainer}>
              {order.stages.map((stage, index) => (
                <View 
                  key={stage.stage_id || index}
                  style={[
                    styles.stageDot,
                    { backgroundColor: getStageColor(stage.status) }
                  ]}
                />
              ))}
            </View>
          </View>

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
    marginBottom: 10,
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  titleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  poNumber: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#344955',
  },
  productName: {
    fontSize: width * 0.036,
    fontWeight: '600',
    color: '#555',
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  stagesContainer: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  stageDotsContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  stageDot: {
    width: 30,
    height: 8,
    borderRadius: 4,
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

export default ManagerOrderCard;