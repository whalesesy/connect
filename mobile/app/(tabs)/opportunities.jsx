import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { Briefcase, Calendar, Filter, MapPin, Plus, Search } from 'lucide-react-native';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'job', label: 'Jobs' },
  { id: 'internship', label: 'Internships' },
  { id: 'attachment', label: 'Attachments' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'graduate_program', label: 'Graduate Programs' },
  { id: 'competition', label: 'Competitions' }
];

export default function Opportunities() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMyPosts, setShowMyPosts] = useState(false);

  // Synchronize category if passed from home page quick links
  useEffect(() => {
    if (params.type) {
      setActiveCategory(params.type);
      setShowMyPosts(false);
    }
  }, [params.type]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const endpoint = '/opportunities';
      const res = await api.get(endpoint, {
        params: {
          type: activeCategory,
          search: searchQuery,
          myPosts: showMyPosts ? 'true' : 'false'
        }
      });
      setOpportunities(res.data);
    } catch (err) {
      console.log('Error fetching opportunities:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [activeCategory, showMyPosts]);

  const handleSearchSubmit = () => {
    fetchOpportunities();
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOpportunities();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Search size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search roles, companies..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearchSubmit}>
          <Text style={styles.searchButtonText}>Find</Text>
        </TouchableOpacity>
      </View>

      {/* Role-Specific Mode Toggles (For Alumni who post opportunities) */}
      {user?.role === 'alumni' && (
        <View style={styles.toggleRow}>
          <TouchableOpacity 
            style={[styles.toggleButton, !showMyPosts && styles.toggleButtonActive]} 
            onPress={() => setShowMyPosts(false)}
          >
            <Text style={[styles.toggleText, !showMyPosts && styles.toggleTextActive]}>Active Feed</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, showMyPosts && styles.toggleButtonActive]} 
            onPress={() => setShowMyPosts(true)}
          >
            <Text style={[styles.toggleText, showMyPosts && styles.toggleTextActive]}>My Postings</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Category Pills list (hidden if viewing My Postings for clarity) */}
      {!showMyPosts && (
        <View style={styles.categoriesContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  activeCategory === item.id && styles.categoryPillActive
                ]}
                onPress={() => setActiveCategory(item.id)}
              >
                <Text
                  style={[
                    styles.categoryLabel,
                    activeCategory === item.id && styles.categoryLabelActive
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.categoriesContent}
          />
        </View>
      )}

      {/* Opportunities List */}
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={opportunities}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.oppCard}
              onPress={() => router.push(`/opportunity/${item._id}`)}
            >
              <View style={styles.oppRow}>
                <View style={styles.oppIconBg}>
                  <Briefcase size={22} color={Colors.primary} />
                </View>
                <View style={styles.oppMeta}>
                  <Text style={styles.oppTitle}>{item.title}</Text>
                  <Text style={styles.oppCompany}>{item.company}</Text>
                  
                  <View style={styles.oppBadgeRow}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.type.replace('_', ' ')}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: Colors.inputBg }]}>
                      <Text style={[styles.badgeText, { color: Colors.text }]}>{item.location}</Text>
                    </View>
                  </View>

                  <View style={styles.deadlineRow}>
                    <Calendar size={12} color={Colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.deadlineText}>
                      Deadline: {new Date(item.deadline).toLocaleDateString()}
                    </Text>
                    
                    {/* Approval status banner for Alumni checking their own postings */}
                    {showMyPosts && (
                      <View style={[
                        styles.statusLabel,
                        { backgroundColor: item.approved ? Colors.greenLight : Colors.goldLight }
                      ]}>
                        <Text style={[
                          styles.statusLabelText,
                          { color: item.approved ? Colors.success : Colors.warning }
                        ]}>
                          {item.approved ? 'Live' : 'Pending Review'}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Briefcase size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No Opportunities Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your filters or search keywords.</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Floating Action Button (FAB) for posting (Alumni / Admin) */}
      {(user?.role === 'alumni' || user?.role === 'admin') && (
        <TouchableOpacity 
          style={styles.fab}
          onPress={() => router.push('/opportunity/create')}
        >
          <Plus size={24} color={Colors.white} />
        </TouchableOpacity>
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
  searchHeader: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    height: 46,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  searchButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  toggleButtonActive: {
    borderColor: Colors.primary,
  },
  toggleText: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  categoriesContainer: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  categoriesContent: {
    paddingHorizontal: 16,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.inputBg,
    marginRight: 8,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
  },
  categoryLabel: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '600',
  },
  categoryLabelActive: {
    color: Colors.white,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  oppCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  oppRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  oppIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.greenLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  oppMeta: {
    flex: 1,
  },
  oppTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  oppCompany: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  oppBadgeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Colors.greenLight,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.primary,
    textTransform: 'capitalize',
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  statusLabel: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 10,
  },
  statusLabelText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.secondary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
});
