import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react-native';

const types = [
  { id: 'job', label: 'Job' },
  { id: 'internship', label: 'Internship' },
  { id: 'attachment', label: 'Attachment' },
  { id: 'scholarship', label: 'Scholarship' },
  { id: 'graduate_program', label: 'Graduate Program' },
  { id: 'competition', label: 'Competition' }
];

export default function CreateOpportunity() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState('job');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(''); // text date for simple compatibility
  
  // Requirements array builder states
  const [requirements, setRequirements] = useState([]);
  const [newReq, setNewReq] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const addRequirement = () => {
    if (!newReq.trim()) return;
    setRequirements([...requirements, newReq.trim()]);
    setNewReq('');
  };

  const removeRequirement = (index) => {
    setRequirements(requirements.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    if (!title || !company || !location || !description || !deadline) {
      Alert.alert('Required Fields', 'Please complete all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title,
        company,
        type,
        location,
        description,
        deadline: new Date(deadline),
        requirements
      };

      await api.post('/opportunities', payload);
      Alert.alert('Success', 'Opportunity posted successfully. Pending moderator approval.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      console.log('Post opportunity error:', err.message);
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit opportunity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Opportunity</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.formCard}>
          
          <Text style={styles.inputLabel}>Opportunity Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Junior Web Developer"
            placeholderTextColor={Colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.inputLabel}>Company or Organization *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Google, Baraton Alumni Ltd"
            placeholderTextColor={Colors.textMuted}
            value={company}
            onChangeText={setCompany}
          />

          <Text style={styles.inputLabel}>Type of Posting *</Text>
          <View style={styles.typesGrid}>
            {types.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.typePill, type === t.id && styles.typePillActive]}
                onPress={() => setType(t.id)}
              >
                <Text style={[styles.typeText, type === t.id && styles.typeTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Eldoret, Nairobi, Remote"
            placeholderTextColor={Colors.textMuted}
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.inputLabel}>Deadline Date * (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 2026-12-31"
            placeholderTextColor={Colors.textMuted}
            value={deadline}
            onChangeText={setDeadline}
          />

          <Text style={styles.inputLabel}>Detailed Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Outline the responsibilities and opportunity details..."
            placeholderTextColor={Colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
          />

          {/* Requirements builder */}
          <Text style={styles.inputLabel}>Requirements & Qualifications</Text>
          <View style={styles.builderRow}>
            <TextInput
              style={styles.builderInput}
              placeholder="e.g. 2 years React Native experience"
              placeholderTextColor={Colors.textMuted}
              value={newReq}
              onChangeText={setNewReq}
            />
            <TouchableOpacity style={styles.builderAddBtn} onPress={addRequirement}>
              <Plus size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {/* List added requirements */}
          {requirements.length > 0 && (
            <View style={styles.reqsList}>
              {requirements.map((req, idx) => (
                <View key={idx} style={styles.reqItem}>
                  <Text style={styles.reqText} numberOfLines={2}>• {req}</Text>
                  <TouchableOpacity onPress={() => removeRequirement(idx)}>
                    <Trash2 size={16} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity 
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]} 
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.submitText}>Submit Posting</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    color: Colors.text,
    fontSize: 15,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  typesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  typePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.inputBg,
  },
  typePillActive: {
    backgroundColor: Colors.primary,
  },
  typeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.text,
  },
  typeTextActive: {
    color: Colors.white,
  },
  builderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  builderInput: {
    flex: 1,
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    color: Colors.text,
    fontSize: 15,
    marginRight: 12,
  },
  builderAddBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  reqsList: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  reqItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderColor: Colors.border,
  },
  reqText: {
    fontSize: 13,
    color: Colors.textMuted,
    flex: 1,
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
