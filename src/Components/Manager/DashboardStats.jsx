import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const DashboardStats = ({ statistics }) => {
  const stats = [
    { 
      icon: 'package-variant-closed', 
      value: statistics.total_orders, 
      label: 'Total Orders', 
      color: '#344955',
      iconColor: '#F9AA33'
    },
    { 
      icon: 'check-circle', 
      value: statistics.completed_orders, 
      label: 'Completed', 
      color: '#2E7D32',
      iconColor: '#FFF'
    },
    { 
      icon: 'progress-clock', 
      value: statistics.in_progress_orders, 
      label: 'In Progress', 
      color: '#1976D2',
      iconColor: '#FFF'
    },
    { 
      icon: 'clock-outline', 
      value: statistics.pending_orders, 
      label: 'Pending', 
      color: '#E65100',
      iconColor: '#FFF'
    },
  ];

  return (
    <View style={styles.statsGrid}>
      {stats.map((stat, index) => (
        <Card key={index} style={[styles.statCard, { backgroundColor: stat.color }]}>
          <Card.Content style={styles.statContent}>
            <Icon name={stat.icon} size={width * 0.1} color={stat.iconColor} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Card.Content>
        </Card>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: height * 0.02,
  },
  statCard: {
    width: (width - width * 0.12) / 2,
    marginBottom: height * 0.015,
    borderRadius: 12,
    elevation: 4,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  statValue: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: height * 0.01,
  },
  statLabel: {
    fontSize: width * 0.033,
    color: '#FFF',
    marginTop: height * 0.005,
  },
});

export default DashboardStats;