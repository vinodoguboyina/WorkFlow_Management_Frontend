import React from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton, Modal, Portal, Text, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const OrderDetailsModal = ({ visible, order, onClose }) => {
  const getStatusColor = (status) => {
    if (status === 'Completed') return '#4CAF50';
    if (status.includes('In Progress') || status === 'In Progress') return '#2196F3';
    return '#FF9800';
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStageDateTime = (stage) => {
    // Only show date/time for In Progress or Completed stages
    if (stage.status === 'In Progress' || stage.status === 'Completed') {
      return {
        label: stage.status === 'Completed' ? 'Completed' : 'Started',
        date: stage.updated_at,
        icon: stage.status === 'Completed' ? 'check-circle' : 'progress-clock'
      };
    }

    // For Pending stages, don't show any date
    return null;
  };

  if (!order) return null;

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.modalContainer}
      >
        <View>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{order.po_number}</Text>
            <IconButton icon="close" size={24} onPress={onClose} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Order Details */}
            <View style={styles.detailRow}>
              <Icon name="package-variant" size={20} color="#666" />
              <Text style={styles.detailLabel}>Product:</Text>
              <Text style={styles.detailValue}>{order.product_name}</Text>
            </View>

            <View style={styles.detailRow}>
              <Icon name="account" size={20} color="#666" />
              <Text style={styles.detailLabel}>Customer:</Text>
              <Text style={styles.detailValue}>{order.customer_details}</Text>
            </View>

            <View style={styles.detailRow}>
              <Icon name="counter" size={20} color="#666" />
              <Text style={styles.detailLabel}>Quantity:</Text>
              <Text style={styles.detailValue}>{order.quantity}</Text>
            </View>

            {/* Order Created Date */}
            <View style={styles.createdDateContainer}>
              <Icon name="calendar-plus" size={18} color="#4CAF50" />
              <Text style={styles.createdDateText}>
                Order Created: {formatDateTime(order.created_at)}
              </Text>
            </View>

            <Text style={styles.stagesTitle}>Production Stages</Text>
            
            {order.stages.map((stage, index) => {
              const dateTimeInfo = getStageDateTime(stage);
              
              return (
                <View key={stage.stage_id} style={styles.stageItem}>
                  <View style={styles.stageNumber}>
                    <Text style={styles.stageNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stageInfo}>
                    <Text style={styles.stageName}>{stage.stage_name}</Text>
                    <Text style={styles.stageWorkhead}>
                      <Icon name="account-hard-hat" size={14} /> {stage.workhead_name}
                    </Text>
                    <Chip
                      mode="flat"
                      style={[
                        styles.stageStatusChip,
                        { backgroundColor: `${getStatusColor(stage.status)}20` },
                      ]}
                      textStyle={[
                        styles.stageStatusText,
                        { color: getStatusColor(stage.status) },
                      ]}
                    >
                      {stage.status}
                    </Chip>
                    
                    {/* Show date/time for active or completed stages */}
                    {dateTimeInfo && (
                      <View style={styles.dateTimeContainer}>
                        <Icon name={dateTimeInfo.icon} size={14} color="#666" />
                        <Text style={styles.dateTimeText}>
                          {dateTimeInfo.label}: {formatDateTime(dateTimeInfo.date)}
                        </Text>
                      </View>
                    )}
                    
                    {stage.remarks && (
                      <Text style={styles.stageRemarks}>Note: {stage.remarks}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: 'white',
    padding: width * 0.05,
    margin: width * 0.05,
    borderRadius: 15,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: height * 0.01,
  },
  modalTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#344955',
  },
  modalContent: {
    maxHeight: height * 0.6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  detailLabel: {
    fontSize: width * 0.038,
    color: '#666',
    marginLeft: width * 0.02,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: width * 0.038,
    color: '#344955',
    marginLeft: width * 0.02,
    flex: 1,
  },
  createdDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: width * 0.03,
    borderRadius: 8,
    marginTop: height * 0.01,
    marginBottom: height * 0.015,
  },
  createdDateText: {
    fontSize: width * 0.034,
    color: '#2E7D32',
    marginLeft: width * 0.02,
    fontWeight: '600',
  },
  stagesTitle: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#344955',
    marginTop: height * 0.02,
    marginBottom: height * 0.015,
  },
  stageItem: {
    flexDirection: 'row',
    marginBottom: height * 0.015,
    padding: width * 0.03,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
  },
  stageNumber: {
    width: width * 0.08,
    height: width * 0.08,
    borderRadius: (width * 0.08) / 2,
    backgroundColor: '#344955',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: width * 0.03,
  },
  stageNumberText: {
    color: '#F9AA33',
    fontWeight: 'bold',
    fontSize: width * 0.035,
  },
  stageInfo: {
    flex: 1,
  },
  stageName: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#344955',
  },
  stageWorkhead: {
    fontSize: width * 0.033,
    color: '#666',
    marginTop: height * 0.003,
  },
  stageStatusChip: {
    marginTop: height * 0.005,
    alignSelf: 'flex-start',
  },
  stageStatusText: {
    fontSize: width * 0.03,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: height * 0.008,
    paddingVertical: height * 0.005,
  },
  dateTimeText: {
    fontSize: width * 0.032,
    color: '#666',
    marginLeft: width * 0.015,
    fontWeight: '500',
  },
  stageRemarks: {
    fontSize: width * 0.032,
    color: '#666',
    fontStyle: 'italic',
    marginTop: height * 0.008,
    paddingLeft: width * 0.02,
    borderLeftWidth: 2,
    borderLeftColor: '#F9AA33',
  },
});

export default OrderDetailsModal;