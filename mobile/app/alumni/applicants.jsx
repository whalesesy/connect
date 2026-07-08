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
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { 
  ArrowLeft, 
  Check, 
  Download, 
  Mail, 
  MessageSquare, 
  User, 
  X 
} from 'lucide-react-native';

export default function ApplicantsList() {
  const { opportunityId } = useLocalSearchParams();
  const router = useRouter();

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchApplicants = async () => {
    try {
      const res = await api.get(`/opportunities/${opportunityId}/applications`);
      setApplicants(res.data);
    } catch (err) {
      console.log('Error fetching applicants:', err.message);
      Alert.alert('Error', 'Failed to retrieve applicants list.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (opportunityId) {
      fetchApplicants();
    }
  }, [opportunityId]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchApplicants();
  };

  const updateApplicationStatus = async (appId, newStatus) => {
    try {
      await api.patch(`/opportunities/applications/${appId}`, { status: newStatus });
      
      // Update local state
      setApplicants(prev => prev.map(app => {
        if (app._id === appId) {
          return { ...app, status: newStatus };
        }
        return app;
      }));

      Alert.alert('Updated', `Application status has been updated to ${newStatus}.`);
    } catch (err) {
      console.log('Status update error:', err.message);
      Alert.alert('Error', 'Failed to update application status.');
    }
  };

  const handleOpenResume = (url) => {
    if (!url) return;
    
    // Convert relative URL paths to absolute backend paths if needed
    const absoluteUrl = url.startsWith('/') 
      ? api.defaults.baseURL.replace('/api/v1', '') + url 
      : url;

    Linking.openURL(absoluteUrl).catch(err => {
      console.log('Error opening resume link:', err);
      Alert.alert('Error', 'Could not open resume document link.');
    });
  };

  const handleInitiateChat = async (studentId) => {
    try {
      const res = await api.post('/chat/conversations', { recipientId: studentId });
      router.push(`/chat/${res.data._id}`);
    } catch (err) {
      console.log('Error initiating conversation:', err.message);
      Alert.alert('Error', 'Failed to start chat with this candidate.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Applicants List</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={applicants}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => {
            const student = item.studentId;
            if (!student) return null;

            return (
              <View style={styles.candidateCard}>
                {/* Candidate basic info */}
                <View style={styles.candidateHeader}>
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>
                      {student.firstName[0]}{student.lastName[0]}
                    </Text>
                  </View>
                  <View style={styles.metaContainer}>
                    <Text style={styles.nameText}>{student.firstName} {student.lastName}</Text>
                    <Text style={styles.courseText}>
                      {student.studentDetails?.school} - {student.studentDetails?.department}
                    </Text>
                    <Text style={styles.regText}>
                      Reg No: {student.studentDetails?.registrationNumber} | Year {student.studentDetails?.yearOfStudy}
                    </Text>
                  </View>
                </View>

                {/* Candidate cover letter */}
                {item.coverLetter ? (
                  <View style={styles.coverLetterBox}>
                    <Text style={styles.coverLetterLabel}>Cover Letter Preview:</Text>
                    <Text style={styles.coverLetterText}>{item.coverLetter}</Text>
                  </View>
                ) : null}

                {/* Resume download row */}
                <TouchableOpacity 
                  style={styles.resumeRow}
                  onPress={() => handleOpenResume(item.resumeUrl)}
                >
                  <Download size={18} color={Colors.primary} style={{ marginRight: 8 }} />
                  <Text style={styles.resumeText}>View Candidate Resume (PDF)</Text>
                </TouchableOpacity>

                {/* Application status log */}
                <View style={styles.statusSection}>
                  <Text style={styles.statusLabel}>Current Status:</Text>
                  <View style={[
                    styles.statusBadge,
                    item.status === 'accepted' ? styles.statusAccepted : 
                    item.status === 'rejected' ? styles.statusRejected : styles.statusPending
                  ]}>
                    <Text style={[
                      styles.statusBadgeText,
                      item.status === 'accepted' ? { color: Colors.primary } : 
                      item.status === 'rejected' ? { color: Colors.danger } : { color: Colors.warning }
                    ]}>
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Actions row */}
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.chatBtn]}
                    onPress={() => handleInitiateChat(student._id)}
                  >
                    <MessageSquare size={16} color={Colors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.chatBtnText}>Chat</Text>
                  </TouchableOpacity>

                  {item.status === 'submitted' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.reviewBtn]}
                      onPress={() => updateApplicationStatus(item._id, 'reviewed')}
                    >
                      <Text style={styles.reviewBtnText}>Mark Reviewed</Text>
                    </TouchableOpacity>
                  )}

                  {item.status !== 'accepted' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.acceptBtn]}
                      onPress={() => updateApplicationStatus(item._id, 'accepted')}
                    >
                      <Check size={16} color={Colors.white} style={{ marginRight: 6 }} />
                      <Text style={styles.acceptBtnText}>Accept</Text>
                    </TouchableOpacity>
                  )}

                  {item.status !== 'rejected' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.rejectBtn]}
                      onPress={() => updateApplicationStatus(item._id, 'rejected')}
                    >
                      <X size={16} color={Colors.danger} style={{ marginRight: 6 }} />
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <User size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No Applicants Yet</Text>
              <Text style={styles.emptySubtitle}>We will notify you as soon as students apply to this post.</Text>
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
  candidateCard: {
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
  candidateHeader: {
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
  courseText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  regText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  coverLetterBox: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  coverLetterLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  coverLetterText: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  resumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.greenLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  resumeText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusAccepted: {
    backgroundColor: Colors.greenLight,
    borderColor: Colors.primary,
  },
  statusRejected: {
    backgroundColor: '#FFEBEB',
    borderColor: Colors.danger,
  },
  statusPending: {
    backgroundColor: Colors.goldLight,
    borderColor: Colors.secondary,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    height: 36,
    borderRadius: 8,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  chatBtn: {
    backgroundColor: Colors.greenLight,
    borderColor: Colors.primary,
  },
  chatBtnText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  reviewBtn: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  reviewBtnText: {
    color: Colors.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.secondary,
  },
  acceptBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  rejectBtn: {
    backgroundColor: '#FFEBEB',
    borderColor: Colors.danger,
  },
  rejectBtnText: {
    color: Colors.danger,
    fontWeight: 'bold',
    fontSize: 12,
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
