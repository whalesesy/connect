import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  Linking,
  Alert,
  SafeAreaView
} from 'react-native';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Check, Download, FileText, ShieldAlert, X } from 'lucide-react-native';

export default function AdminVerifications() {
  const [pendingAlumni, setPendingAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/verifications/pending');
      setPendingAlumni(res.data);
    } catch (err) {
      console.log('Error fetching pending alumni:', err.message);
      Alert.alert('Error', 'Failed to retrieve verifications list.');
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

  const handleAction = async (userId, action) => {
    try {
      await api.post(`/admin/verifications/${userId}/${action}`);
      setPendingAlumni(prev => prev.filter(user => user._id !== userId));
      Alert.alert('Success', `Account verification request has been ${action}d.`);
    } catch (err) {
      console.log('Verification action error:', err.message);
      Alert.alert('Error', `Failed to ${action} verification request.`);
    }
  };

  const handleViewProof = (url) => {
    if (!url) return;
    
    // Resolve relative static paths
    const absoluteUrl = url.startsWith('/') 
      ? api.defaults.baseURL.replace('/api/v1', '') + url 
      : url;

    Linking.openURL(absoluteUrl).catch(err => {
      console.log('Error opening proof doc:', err);
      Alert.alert('Error', 'Could not open certificate proof.');
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alumni Verifications</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={pendingAlumni}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => (
            <View style={styles.alumniCard}>
              <View style={styles.cardHeader}>
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {item.firstName[0]}{item.lastName[0]}
                  </Text>
                </View>
                <View style={styles.metaContainer}>
                  <Text style={styles.nameText}>{item.firstName} {item.lastName}</Text>
                  <Text style={styles.emailText}>{item.email}</Text>
                </View>
              </View>

              {/* Education particulars */}
              <View style={styles.detailsBox}>
                <Text style={styles.detailsTitle}>Course & Graduation Info:</Text>
                <Text style={styles.detailsText}>
                  Degree: {item.alumniDetails?.degreeProgram}
                </Text>
                <Text style={styles.detailsText}>
                  Graduation Year: {item.alumniDetails?.graduationYear}
                </Text>
                <Text style={styles.detailsText}>
                  Occupation: {item.alumniDetails?.occupation} at {item.alumniDetails?.company}
                </Text>
              </View>

              {/* Proof link */}
              {item.alumniDetails?.verificationProofUrl ? (
                <TouchableOpacity 
                  style={styles.proofRow}
                  onPress={() => handleViewProof(item.alumniDetails.verificationProofUrl)}
                >
                  <Download size={18} color={Colors.primary} style={{ marginRight: 8 }} />
                  <Text style={styles.proofText}>Inspect Verification Certificate (PDF / Image)</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.noProofRow}>
                  <Text style={styles.noProofText}>No verification document provided.</Text>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.actionsRow}>
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() => handleAction(item._id, 'reject')}
                >
                  <X size={16} color={Colors.danger} style={{ marginRight: 6 }} />
                  <Text style={styles.rejectBtnText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() => handleAction(item._id, 'approve')}
                >
                  <Check size={16} color={Colors.white} style={{ marginRight: 6 }} />
                  <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ShieldAlert size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>Queue Cleared</Text>
              <Text style={styles.emptySubtitle}>There are no pending alumni verification requests.</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

// Simple router navigation mock for header compatibility
import { useRouter } from 'expo-router';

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
    width: 48,
    height: 48,
    borderRadius: 24,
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
    fontSize: 16,
  },
  metaContainer: {
    flex: 1,
  },
  nameText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
  },
  emailText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  detailsBox: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  detailsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 6,
  },
  detailsText: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  proofRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.greenLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  proofText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  noProofRow: {
    backgroundColor: '#FFF2F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  noProofText: {
    fontSize: 12,
    color: Colors.danger,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingTop: 12,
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
