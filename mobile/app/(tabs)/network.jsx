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
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { Award, Briefcase, GraduationCap, MessageSquare, Search, UserCheck, UserPlus } from 'lucide-react-native';

export default function Network() {
  const { user: currentUser } = useAuth();
  const router = useRouter();

  const [alumni, setAlumni] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionsList, setConnectionsList] = useState([]);

  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/alumni', {
        params: {
          search: searchQuery,
          course: courseFilter,
          company: companyFilter
        }
      });
      setAlumni(res.data);
      
      // Update local connection registry
      const meRes = await api.get('/auth/me');
      setConnectionsList(meRes.data.connections || []);
    } catch (err) {
      console.log('Error fetching alumni network:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlumni();
  }, [searchQuery, courseFilter, companyFilter]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAlumni();
  };

  const handleConnect = async (targetId) => {
    try {
      const res = await api.post(`/users/connect/${targetId}`);
      setConnectionsList(res.data.connections);
    } catch (err) {
      console.log('Connect error:', err.response?.data?.message || err.message);
    }
  };

  const handleChat = async (recipientId) => {
    try {
      // Initialize or get conversation
      const res = await api.post('/chat/conversations', { recipientId });
      const conversation = res.data;
      
      // Navigate to chat detail screen
      router.push(`/chat/${conversation._id}`);
    } catch (err) {
      console.log('Chat initialization error:', err.response?.data?.message || err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Search size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search alumni by name, company..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Auxiliary Filters */}
      <View style={styles.filtersRow}>
        <TextInput
          style={styles.filterInput}
          placeholder="Filter Course"
          placeholderTextColor={Colors.textMuted}
          value={courseFilter}
          onChangeText={setCourseFilter}
        />
        <TextInput
          style={styles.filterInput}
          placeholder="Filter Company"
          placeholderTextColor={Colors.textMuted}
          value={companyFilter}
          onChangeText={setCompanyFilter}
        />
      </View>

      {/* Directory List */}
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={alumni}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => {
            const isConnected = connectionsList.includes(item._id);
            const isSelf = item._id === currentUser?.id;
            
            return (
              <View style={styles.alumniCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>
                      {item.firstName[0]}{item.lastName[0]}
                    </Text>
                  </View>
                  <View style={styles.metaContainer}>
                    <View style={styles.nameRow}>
                      <Text style={styles.nameText}>{item.firstName} {item.lastName}</Text>
                      {/* Alumni gold verification badge */}
                      {item.alumniDetails?.verifiedStatus === 'verified' && (
                        <View style={styles.verifyBadge}>
                          <Award size={14} color={Colors.primary} />
                          <Text style={styles.verifyBadgeText}>Verified</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.occupationText}>
                      {item.alumniDetails?.occupation} at {item.alumniDetails?.company}
                    </Text>
                  </View>
                </View>

                {/* Academic Background Details */}
                <View style={styles.detailsRow}>
                  <GraduationCap size={16} color={Colors.textMuted} style={{ marginRight: 6 }} />
                  <Text style={styles.detailsText}>
                    {item.alumniDetails?.degreeProgram} (Class of {item.alumniDetails?.graduationYear})
                  </Text>
                </View>

                {/* Bio snippet */}
                {item.bio ? (
                  <Text style={styles.bioText} numberOfLines={2}>{item.bio}</Text>
                ) : null}

                {/* Actions */}
                {!isSelf && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={[
                        styles.actionButton,
                        isConnected ? styles.actionButtonConnected : styles.actionButtonConnect
                      ]}
                      onPress={() => handleConnect(item._id)}
                      disabled={isConnected}
                    >
                      {isConnected ? (
                        <>
                          <UserCheck size={16} color={Colors.success} style={{ marginRight: 6 }} />
                          <Text style={styles.connectedText}>Connected</Text>
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} color={Colors.white} style={{ marginRight: 6 }} />
                          <Text style={styles.connectText}>Connect</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonMessage]}
                      onPress={() => handleChat(item._id)}
                    >
                      <MessageSquare size={16} color={Colors.primary} style={{ marginRight: 6 }} />
                      <Text style={styles.messageText}>Message</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Users size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No Alumni Found</Text>
              <Text style={styles.emptySubtitle}>Try modifying search terms or department filters.</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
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
    padding: 16,
    backgroundColor: Colors.white,
  },
  searchBar: {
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
  filtersRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'space-between',
  },
  filterInput: {
    width: '48%',
    backgroundColor: Colors.inputBg,
    borderRadius: 8,
    height: 36,
    paddingHorizontal: 10,
    fontSize: 13,
    color: Colors.text,
  },
  listContent: {
    padding: 16,
  },
  alumniCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
  },
  avatarText: {
    color: Colors.secondary,
    fontWeight: 'bold',
    fontSize: 18,
  },
  metaContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  nameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginRight: 6,
  },
  verifyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.goldLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: Colors.secondary,
  },
  verifyBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 2,
  },
  occupationText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 13,
    color: Colors.text,
  },
  bioText: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    width: '48%',
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonConnect: {
    backgroundColor: Colors.primary,
    borderColor: Colors.secondary,
  },
  actionButtonConnected: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  actionButtonMessage: {
    backgroundColor: Colors.greenLight,
    borderColor: Colors.primary,
  },
  connectText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  connectedText: {
    color: Colors.success,
    fontWeight: 'bold',
    fontSize: 13,
  },
  messageText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 13,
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
});
