import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  TextInput,
  Modal,
  Alert,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Briefcase, 
  Calendar, 
  FileText, 
  MapPin, 
  Upload, 
  Users 
} from 'lucide-react-native';

export default function OpportunityDetail() {
  const { user } = useAuth();
  const { id: opportunityId } = useLocalSearchParams();
  const router = useRouter();

  const [opp, setOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [applied, setApplied] = useState(false);
  
  // Application modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [customResume, setCustomResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadOpportunityData = async () => {
      try {
        const [oppRes, savedRes] = await Promise.all([
          api.get(`/opportunities`),
          user?.role === 'student' ? api.get('/opportunities/saved') : Promise.resolve([])
        ]);
        
        // Find specific opportunity in feed
        const currentOpp = oppRes.data.find(o => o._id === opportunityId);
        setOpp(currentOpp);
        
        if (user?.role === 'student') {
          // Check bookmark status
          const savedList = savedRes.data || [];
          setBookmarked(savedList.some(o => o._id === opportunityId));
          
          // Check application status
          const meRes = await api.get('/auth/me');
          // If we had a list, we can check or query application status. For simplicity, we query later or let server check.
        }
      } catch (err) {
        console.log('Error loading opportunity detail:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadOpportunityData();
  }, [opportunityId]);

  const handleBookmarkToggle = async () => {
    try {
      const res = await api.post(`/opportunities/${opportunityId}/bookmark`);
      setBookmarked(res.data.bookmarked);
    } catch (err) {
      console.log('Bookmark error:', err.message);
    }
  };

  const pickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf'],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setCustomResume({
          uri: Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/octet-stream'
        });
      }
    } catch (err) {
      console.log('Document picker error:', err);
    }
  };

  const handleApply = async () => {
    setSubmitting(true);
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('coverLetter', coverLetter);
      
      if (customResume) {
        formData.append('resume', customResume);
      }

      await api.post(`/opportunities/${opportunityId}/apply`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setApplied(true);
      setModalVisible(false);
      Alert.alert('Success', 'Your application has been submitted successfully.');
    } catch (err) {
      Alert.alert('Application Failed', err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const [error, setError] = useState('');

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!opp) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Opportunity not found.</Text>
      </View>
    );
  }

  const isCreator = opp.createdBy?._id === user?.id;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        {user?.role === 'student' && (
          <TouchableOpacity onPress={handleBookmarkToggle} style={styles.bookmarkButton}>
            {bookmarked ? (
              <Award size={24} color={Colors.primary} fill={Colors.secondary} />
            ) : (
              <Bookmark size={24} color={Colors.text} />
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Main Details Panel */}
      <View style={styles.metaSection}>
        <View style={styles.oppIconBg}>
          <Briefcase size={36} color={Colors.primary} />
        </View>
        <Text style={styles.title}>{opp.title}</Text>
        <Text style={styles.company}>{opp.company}</Text>

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{opp.type.replace('_', ' ')}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: Colors.inputBg }]}>
            <Text style={[styles.badgeText, { color: Colors.text }]}>{opp.location}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.metaInfoRow}>
          <Calendar size={18} color={Colors.textMuted} style={{ marginRight: 8 }} />
          <Text style={styles.metaInfoText}>
            Apply before: {new Date(opp.deadline).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
        </View>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opportunity Description</Text>
        <Text style={styles.descText}>{opp.description}</Text>
      </View>

      {/* Requirements */}
      {opp.requirements && opp.requirements.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Requirements</Text>
          {opp.requirements.map((req, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{req}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Bottom Context-Specific Button Actions */}
      <View style={styles.actionContainer}>
        {user?.role === 'student' && (
          <TouchableOpacity 
            style={[styles.applyButton, applied && styles.applyButtonDisabled]} 
            onPress={() => setModalVisible(true)}
            disabled={applied}
          >
            <Text style={styles.applyButtonText}>
              {applied ? 'Application Submitted' : 'Apply for Opportunity'}
            </Text>
          </TouchableOpacity>
        )}

        {/* ALUMNI CREATOR applicant check dashboard trigger */}
        {isCreator && (
          <TouchableOpacity 
            style={styles.applicantsButton}
            onPress={() => router.push(`/alumni/applicants?opportunityId=${opportunityId}`)}
          >
            <Users size={20} color={Colors.white} style={{ marginRight: 8 }} />
            <Text style={styles.applicantsButtonText}>View Applicants list</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Application overlay modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply to {opp.company}</Text>
            
            <Text style={styles.modalLabel}>Cover Letter (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Why are you a good fit for this role?"
              placeholderTextColor={Colors.textMuted}
              value={coverLetter}
              onChangeText={setCoverLetter}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.modalLabel}>Resume / CV Selection</Text>
            {customResume ? (
              <View style={styles.selectedFileCard}>
                <FileText size={20} color={Colors.primary} />
                <Text style={styles.selectedFileName} numberOfLines={1}>{customResume.name}</Text>
                <TouchableOpacity onPress={() => setCustomResume(null)}>
                  <Text style={styles.removeFileText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <TouchableOpacity style={styles.modalUploadButton} onPress={pickResume}>
                  <Upload size={18} color={Colors.primary} />
                  <Text style={styles.modalUploadText}>Upload Custom CV (PDF)</Text>
                </TouchableOpacity>
                <Text style={styles.uploadInfo}>Or leave blank to use the default CV stored in your profile.</Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancel} 
                onPress={() => setModalVisible(false)}
                disabled={submitting}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalSubmit, submitting && styles.modalSubmitDisabled]} 
                onPress={handleApply}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.modalSubmitText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 60,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: Colors.danger,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  backButton: {
    padding: 8,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bookmarkButton: {
    padding: 8,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaSection: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  oppIconBg: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: Colors.greenLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
  },
  company: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.greenLight,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
    textTransform: 'capitalize',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  metaInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaInfoText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingBottom: 6,
  },
  descText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 22,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    fontSize: 14,
    color: Colors.primary,
    marginRight: 8,
    fontWeight: 'bold',
  },
  bulletText: {
    fontSize: 14,
    color: Colors.textMuted,
    flex: 1,
    lineHeight: 20,
  },
  actionContainer: {
    marginTop: 8,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  applyButtonDisabled: {
    backgroundColor: Colors.border,
    borderColor: 'transparent',
  },
  applyButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  applicantsButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  applicantsButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 16,
  },
  modalUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 46,
    backgroundColor: Colors.greenLight,
    marginBottom: 6,
  },
  modalUploadText: {
    color: Colors.primary,
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 14,
  },
  uploadInfo: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 24,
  },
  selectedFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
  },
  selectedFileName: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    color: Colors.text,
  },
  removeFileText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancel: {
    width: '46%',
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    color: Colors.textMuted,
    fontWeight: 'bold',
  },
  modalSubmit: {
    width: '46%',
    height: 46,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    borderColor: Colors.secondary,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitDisabled: {
    opacity: 0.7,
  },
  modalSubmitText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
});
