import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Award, Briefcase, GraduationCap, Link2, MessageSquare, Users } from 'lucide-react-native';

export default function AdminAnalytics() {
  const router = useRouter();
  
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/analytics');
      setStats(res.data);
    } catch (err) {
      console.log('Error fetching stats:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Analytics</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
        >
          <Text style={styles.subtitle}>Overview of the Baraton Connect platform engagement metrics.</Text>

          {/* Cards Grid */}
          <View style={styles.grid}>
            
            {/* Students */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: '#EFF6FF' }]}>
                <GraduationCap size={24} color="#2563EB" />
              </View>
              <Text style={styles.statVal}>{stats?.studentsCount || 0}</Text>
              <Text style={styles.statLabel}>Students Joined</Text>
            </View>

            {/* Alumni */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: Colors.greenLight }]}>
                <Users size={24} color={Colors.primary} />
              </View>
              <Text style={styles.statVal}>{stats?.alumniCount || 0}</Text>
              <Text style={styles.statLabel}>Alumni Registered</Text>
            </View>

            {/* Verified Alumni */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: Colors.goldLight }]}>
                <Award size={24} color={Colors.secondary} />
              </View>
              <Text style={styles.statVal}>{stats?.verifiedAlumniCount || 0}</Text>
              <Text style={styles.statLabel}>Verified Alumni</Text>
            </View>

            {/* Opportunities */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: '#FDF2F8' }]}>
                <Briefcase size={24} color="#DB2777" />
              </View>
              <Text style={styles.statVal}>{stats?.opportunitiesCount || 0}</Text>
              <Text style={styles.statLabel}>Total Opportunities</Text>
            </View>

            {/* Connections */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: '#F5F3FF' }]}>
                <Link2 size={24} color="#7C3AED" />
              </View>
              <Text style={styles.statVal}>{stats?.connectionsCount || 0}</Text>
              <Text style={styles.statLabel}>Mentorship Connections</Text>
            </View>

            {/* Messages */}
            <View style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: '#FFF7ED' }]}>
                <MessageSquare size={24} color="#EA580C" />
              </View>
              <Text style={styles.statVal}>{stats?.messagesCount || 0}</Text>
              <Text style={styles.statLabel}>Messages Swapped</Text>
            </View>

          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: Colors.secondary,
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 24,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 24,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  statCard: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statVal: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
});
