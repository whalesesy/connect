import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  FlatList, 
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { Award, BookOpen, Briefcase, Calendar, ChevronRight, GraduationCap, MapPin, Users } from 'lucide-react-native';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [announcements, setAnnouncements] = useState([]);
  const [recentOpps, setRecentOpps] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [annRes, oppRes] = await Promise.all([
        api.get('/announcements'),
        api.get('/opportunities')
      ]);
      setAnnouncements(annRes.data);
      setRecentOpps(oppRes.data.slice(0, 5)); // show top 5 recent
    } catch (err) {
      console.log('Error fetching home data:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleQuickAction = (tabName, typeParam = '') => {
    if (tabName === 'network') {
      router.push('/(tabs)/network');
    } else if (tabName === 'opportunities') {
      router.push({
        pathname: '/(tabs)/opportunities',
        params: { type: typeParam }
      });
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
    >
      {/* Welcome Banner */}
      <View style={styles.welcomeBanner}>
        <View>
          <Text style={styles.welcomeText}>Hello,</Text>
          <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {user?.role === 'admin' ? 'Administrator' : user?.role === 'alumni' ? 'Alumnus' : 'Student'}
            </Text>
          </View>
        </View>
        <View style={styles.uniBadge}>
          <Text style={styles.uniBadgeText}>BU</Text>
        </View>
      </View>

      {/* Quick Action Grid */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.grid}>
          <TouchableOpacity style={styles.gridItem} onPress={() => handleQuickAction('network')}>
            <View style={[styles.gridIconBg, { backgroundColor: Colors.greenLight }]}>
              <Users size={24} color={Colors.primary} />
            </View>
            <Text style={styles.gridLabel}>Find Mentors</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => handleQuickAction('opportunities', 'internship')}>
            <View style={[styles.gridIconBg, { backgroundColor: '#EFF6FF' }]}>
              <Briefcase size={24} color="#2563EB" />
            </View>
            <Text style={styles.gridLabel}>Internships</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => handleQuickAction('opportunities', 'scholarship')}>
            <View style={[styles.gridIconBg, { backgroundColor: '#FDF2F8' }]}>
              <GraduationCap size={24} color="#DB2777" />
            </View>
            <Text style={styles.gridLabel}>Scholarships</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridItem} onPress={() => handleQuickAction('opportunities', 'attachment')}>
            <View style={[styles.gridIconBg, { backgroundColor: Colors.goldLight }]}>
              <BookOpen size={24} color={Colors.secondary} />
            </View>
            <Text style={styles.gridLabel}>Attachments</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Announcements Carousel Section */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Events & Announcements</Text>
        </View>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 20 }} />
        ) : announcements.length === 0 ? (
          <View style={styles.emptyCard}>
            <Calendar size={32} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No recent announcements from Baraton University.</Text>
          </View>
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={announcements}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <View style={styles.annCard}>
                <View style={styles.annHeader}>
                  <View style={[styles.categoryBadge, { backgroundColor: item.category === 'webinar' ? Colors.goldLight : Colors.greenLight }]}>
                    <Text style={[styles.categoryText, { color: item.category === 'webinar' ? Colors.secondary : Colors.primary }]}>
                      {item.category.toUpperCase()}
                    </Text>
                  </View>
                  {item.date && (
                    <Text style={styles.annDate}>
                      {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  )}
                </View>
                <Text style={styles.annTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.annDesc} numberOfLines={3}>{item.content}</Text>
              </View>
            )}
          />
        )}
      </View>

      {/* Recent Opportunities */}
      <View style={[styles.sectionContainer, { marginBottom: 40 }]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Opportunities</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/opportunities')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 20 }} />
        ) : recentOpps.length === 0 ? (
          <View style={styles.emptyCard}>
            <Briefcase size={32} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No jobs or internships posted yet.</Text>
          </View>
        ) : (
          recentOpps.map((opp) => (
            <TouchableOpacity 
              key={opp._id} 
              style={styles.oppCard}
              onPress={() => router.push(`/opportunity/${opp._id}`)}
            >
              <View style={styles.oppRow}>
                <View style={styles.oppIconBg}>
                  <Briefcase size={20} color={Colors.primary} />
                </View>
                <View style={styles.oppMeta}>
                  <Text style={styles.oppTitle}>{opp.title}</Text>
                  <Text style={styles.oppCompany}>{opp.company}</Text>
                  <View style={styles.oppSubRow}>
                    <MapPin size={12} color={Colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.oppLocation}>{opp.location}</Text>
                    <Text style={styles.oppDot}>•</Text>
                    <Text style={styles.oppType}>{opp.type.replace('_', ' ')}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={Colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  welcomeBanner: {
    backgroundColor: Colors.primary,
    padding: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 4,
    borderColor: Colors.secondary,
  },
  welcomeText: {
    color: '#E2E8F0',
    fontSize: 16,
  },
  userName: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  roleBadgeText: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  uniBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  uniBadgeText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 20,
  },
  sectionContainer: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  viewAllText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '22%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  gridIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
  },
  annCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    width: 260,
    marginRight: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  annHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  annDate: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  annTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 6,
  },
  annDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  oppCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  oppRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  oppIconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.greenLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  oppMeta: {
    flex: 1,
  },
  oppTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  oppCompany: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  oppSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  oppLocation: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  oppDot: {
    fontSize: 12,
    color: Colors.textMuted,
    marginHorizontal: 6,
  },
  oppType: {
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
});
