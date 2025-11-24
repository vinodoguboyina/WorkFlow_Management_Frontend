import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const DashboardStats = ({ statistics }) => {
  const stats = [
    { icon: 'package-variant-closed', value: statistics.total_orders, label: 'Total', color: '#344955', iconColor: '#F9AA33' },
    { icon: 'clock-outline', value: statistics.pending, label: 'Pending', color: '#E65100', iconColor: '#FFF' },
    { icon: 'progress-clock', value: statistics.in_progress, label: 'In Progress', color: '#1976D2', iconColor: '#FFF' },
    { icon: 'check-circle', value: statistics.completed, label: 'Completed', color: '#2E7D32', iconColor: '#FFF' },
  ];

  return (
    <View style={styles.grid}>
      {stats.map((stat, i) => (
        <Card key={i} style={[styles.card, { backgroundColor: stat.color }]}>
          <Card.Content style={styles.cardContent}>
            <Icon name={stat.icon} size={width * 0.09} color={stat.iconColor} />
            <Text style={styles.value}>{stat.value}</Text>
            <Text style={styles.label}>{stat.label}</Text>
          </Card.Content>
        </Card>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: (width - width * 0.12) / 2,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  value: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 8,
  },
  label: {
    fontSize: width * 0.032,
    color: '#FFF',
    marginTop: 4,
  },
});

export default DashboardStats;