import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  Alert,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Check, ShieldAlert, Trash2 } from 'lucide-react-native';

export default function AdminModeration() {
  const router = useRouter();
  
  const [pendingOpps, setPendingOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/moderation/pending');
      setPendingOpps(res.data);
    } catch (err) {
      console.log('Error fetching pending opportunities:', err.message);
      Alert.alert('Error', 'Failed to retrieve moderation queue.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPending();
  };

  const handleApprove = async (oppId) => {
    try {
      await api.post(`/admin/moderation/${oppId}/approve`);
      setPendingOpps(prev => prev.filter(opp => opp._id !== oppId));
      Alert.alert('Approved', 'Opportunity has been approved and is now live.');
    } catch (err) {
      console.log('Approval error:', err.message);
      Alert.alert('Error', 'Failed to approve opportunity.');
    }
  };

  const handleReject = async (oppId) => {
    try {
      await api.delete(`/admin/moderation/${oppId}/reject`);
      setPendingOpps(prev => prev.filter(opp => opp._id !== oppId));
      Alert.alert('Rejected', 'Opportunity posting request has been deleted.');
    } catch (err) {
      console.log('Rejection error:', err.message);
      Alert.alert('Error', 'Failed to reject opportunity.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moderation Queue</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={pendingOpps}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => (
            <View style={styles.oppCard}>
              <Text style={styles.oppTitle}>{item.title}</Text>
              <Text style={styles.oppCompany}>{item.company} | {item.type.replace('_', ' ')}</Text>
              <Text style={styles.oppLocation}>Location: {item.location} | Deadline: {new Date(item.deadline).toLocaleDateString()}</Text>
              
              <View style={styles.descBox}>
                <Text style={styles.descTitle}>Description:</Text>
                <Text style={styles.descText} numberOfLines={4}>{item.description}</Text>
              </View>

              {item.requirements && item.requirements.length > 0 && (
                <View style={styles.reqsBox}>
                  <Text style={styles.reqsTitle}>Requirements:</Text>
                  {item.requirements.slice(0, 3).map((req, idx) => (
                    <Text key={idx} style={styles.reqText} numberOfLines={1}>• {req}</Text>
                  ))}
                  {item.requirements.length > 3 && (
                    <Text style={styles.moreText}>+ {item.requirements.length - 3} more requirements</Text>
                  )}
                </View>
              )}

              <View style={styles.creatorMeta}>
                <Text style={styles.creatorText}>Posted by: {item.createdBy?.firstName} {item.createdBy?.lastName}</Text>
              </View>

              {/* Action buttons */}
              <View style={styles.actionsRow}>
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() => handleReject(item._id)}
                >
                  <Trash2 size={16} color={Colors.danger} style={{ marginRight: 6 }} />
                  <Text style={styles.rejectBtnText}>Reject & Delete</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() => handleApprove(item._id)}
                >
                  <Check size={16} color={Colors.white} style={{ marginRight: 6 }} />
                  <Text style={styles.approveBtnText}>Approve Post</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ShieldAlert size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>Queue Cleared</Text>
              <Text style={styles.emptySubtitle}>There are no opportunity postings awaiting moderation approval.</Text>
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
  listContent: {
    padding: 16,
  },
  oppCard: {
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
  oppTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  oppCompany: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  oppLocation: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  descBox: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  descTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  descText: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  reqsBox: {
    marginTop: 10,
    paddingHorizontal: 6,
  },
  reqsTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  reqText: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  moreText: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  creatorMeta: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderColor: Colors.border,
  },
  creatorText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingTop: 12,
    marginTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    width: '48%',
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  rejectBtn: {
    backgroundColor: '#FFEBEB',
    borderColor: Colors.danger,
  },
  rejectBtnText: {
    color: Colors.danger,
    fontWeight: 'bold',
    fontSize: 13,
  },
  approveBtn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.secondary,
  },
  approveBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    paddingHorizontal: 24,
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
