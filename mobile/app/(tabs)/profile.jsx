import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Platform,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { 
  Award, 
  BookOpen, 
  Briefcase, 
  ChevronRight, 
  FileText, 
  GraduationCap, 
  LogOut, 
  ShieldAlert, 
  Upload, 
  User, 
  UserCheck 
} from 'lucide-react-native';

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const router = useRouter();

  const [uploadingResume, setUploadingResume] = useState(false);
  const [savedOpportunitiesCount, setSavedOpportunitiesCount] = useState(0);

  useEffect(() => {
    if (user?.role === 'student') {
      api.get('/opportunities/saved')
        .then(res => setSavedOpportunitiesCount(res.data.length))
        .catch(err => console.log('Error fetching saved opps count:', err.message));
    }
  }, [user]);

  const handleResumeUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf'],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setUploadingResume(true);
        const asset = result.assets[0];
        
        const file = {
          uri: Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/octet-stream'
        };

        const formData = new FormData();
        formData.append('resume', file);
        formData.append('firstName', user.firstName);
        formData.append('lastName', user.lastName);

        const uploadRes = await updateProfile(formData);
        setUploadingResume(false);

        if (uploadRes.success) {
          Alert.alert('Success', 'Resume updated successfully.');
        } else {
          Alert.alert('Error', uploadRes.message);
        }
      }
    } catch (err) {
      setUploadingResume(false);
      console.log('Resume upload picker error:', err);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      
      {/* Profile Header Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.nameText}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.emailText}>{user?.email}</Text>
        
        {user?.role === 'alumni' && (
          <View style={[
            styles.statusBadge, 
            user?.alumniDetails?.verifiedStatus === 'verified' ? styles.statusVerified : styles.statusPending
          ]}>
            <Text style={[
              styles.statusText,
              user?.alumniDetails?.verifiedStatus === 'verified' ? { color: Colors.primary } : { color: Colors.warning }
            ]}>
              {user?.alumniDetails?.verifiedStatus === 'verified' ? 'Verified Alumni' : 'Pending Verification'}
            </Text>
          </View>
        )}
        
        {user?.role === 'admin' && (
          <View style={[styles.statusBadge, styles.statusAdmin]}>
            <Text style={styles.statusAdminText}>Administrator</Text>
          </View>
        )}
      </View>

      {/* Profile Bio */}
      {user?.bio ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.bioText}>{user.bio}</Text>
        </View>
      ) : null}

      {/* STUDENT DETAILS SPECIFIC */}
      {user?.role === 'student' && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Academic Information</Text>
            <View style={styles.infoRow}>
              <GraduationCap size={20} color={Colors.textMuted} />
              <View style={styles.infoMeta}>
                <Text style={styles.infoLabel}>School / Department</Text>
                <Text style={styles.infoVal}>{user.studentDetails?.school} - {user.studentDetails?.department}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <BookOpen size={20} color={Colors.textMuted} />
              <View style={styles.infoMeta}>
                <Text style={styles.infoLabel}>Registration Number</Text>
                <Text style={styles.infoVal}>{user.studentDetails?.registrationNumber}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <User size={20} color={Colors.textMuted} />
              <View style={styles.infoMeta}>
                <Text style={styles.infoLabel}>Year of Study</Text>
                <Text style={styles.infoVal}>Year {user.studentDetails?.yearOfStudy}</Text>
              </View>
            </View>
          </View>

          {/* Skills Section */}
          {user.studentDetails?.skills && user.studentDetails.skills.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skills</Text>
              <View style={styles.skillsRow}>
                {user.studentDetails.skills.map((skill, index) => (
                  <View key={index} style={styles.skillPill}>
                    <Text style={styles.skillPillText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Resume / CV Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resume / CV</Text>
            {user.studentDetails?.resumeUrl ? (
              <View style={styles.fileCard}>
                <FileText size={24} color={Colors.primary} />
                <Text style={styles.fileCardName} numberOfLines={1}>Default CV Uploaded</Text>
                <TouchableOpacity style={styles.fileCardUpload} onPress={handleResumeUpload}>
                  {uploadingResume ? <ActivityIndicator size="small" color={Colors.primary} /> : <Upload size={18} color={Colors.primary} />}
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={handleResumeUpload} disabled={uploadingResume}>
                {uploadingResume ? (
                  <ActivityIndicator color={Colors.primary} />
                ) : (
                  <>
                    <Upload size={20} color={Colors.primary} />
                    <Text style={styles.uploadButtonText}>Upload Resume / CV (PDF)</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      {/* ALUMNI DETAILS SPECIFIC */}
      {user?.role === 'alumni' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Career & Education</Text>
          <View style={styles.infoRow}>
            <Briefcase size={20} color={Colors.textMuted} />
            <View style={styles.infoMeta}>
              <Text style={styles.infoLabel}>Occupation / Company</Text>
              <Text style={styles.infoVal}>{user.alumniDetails?.occupation} at {user.alumniDetails?.company}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <GraduationCap size={20} color={Colors.textMuted} />
            <View style={styles.infoMeta}>
              <Text style={styles.infoLabel}>Degree & Grad Year</Text>
              <Text style={styles.infoVal}>{user.alumniDetails?.degreeProgram} (Class of {user.alumniDetails?.graduationYear})</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <BookOpen size={20} color={Colors.textMuted} />
            <View style={styles.infoMeta}>
              <Text style={styles.infoLabel}>School & Department</Text>
              <Text style={styles.infoVal}>{user.alumniDetails?.school} - {user.alumniDetails?.department}</Text>
            </View>
          </View>
        </View>
      )}

      {/* ADMINISTRATOR CONSOLE PANEL */}
      {user?.role === 'admin' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Administrative Dashboard</Text>
          
          <TouchableOpacity 
            style={styles.adminActionRow}
            onPress={() => router.push('/admin/verifications')}
          >
            <View style={styles.adminActionIcon}>
              <UserCheck size={20} color={Colors.primary} />
            </View>
            <Text style={styles.adminActionText}>Verify Alumni Accounts</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.adminActionRow}
            onPress={() => router.push('/admin/moderation')}
          >
            <View style={styles.adminActionIcon}>
              <ShieldAlert size={20} color="#F59E0B" />
            </View>
            <Text style={styles.adminActionText}>Moderate Opportunities</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.adminActionRow}
            onPress={() => router.push('/admin/analytics')}
          >
            <View style={styles.adminActionIcon}>
              <Briefcase size={20} color="#2563EB" />
            </View>
            <Text style={styles.adminActionText}>System Metrics & Analytics</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      {/* Logout Action */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <LogOut size={20} color={Colors.danger} />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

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
  profileHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: Colors.secondary,
  },
  avatarText: {
    color: Colors.secondary,
    fontWeight: 'bold',
    fontSize: 32,
  },
  nameText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },
  emailText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },
  statusBadge: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusVerified: {
    backgroundColor: Colors.greenLight,
    borderColor: Colors.primary,
  },
  statusPending: {
    backgroundColor: Colors.goldLight,
    borderColor: Colors.secondary,
  },
  statusAdmin: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusAdminText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2563EB',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingBottom: 8,
  },
  bioText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoMeta: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  infoVal: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
    marginTop: 2,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillPill: {
    backgroundColor: Colors.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  skillPillText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 50,
    backgroundColor: Colors.greenLight,
  },
  uploadButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
  },
  fileCardName: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  fileCardUpload: {
    padding: 8,
    backgroundColor: Colors.white,
    borderRadius: 8,
  },
  adminActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  adminActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.inputBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  adminActionText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: 16,
    height: 52,
    marginTop: 8,
  },
  logoutText: {
    color: Colors.danger,
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});
