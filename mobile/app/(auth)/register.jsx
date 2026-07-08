import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  ActivityIndicator
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';
import { ChevronLeft, FileText, Upload, User, Users } from 'lucide-react-native';

export default function Register() {
  const { register } = useAuth();
  const router = useRouter();
  
  // State variables
  const [step, setStep] = useState(1); // 1: Role, 2: Account details, 3: Profile info
  const [role, setRole] = useState('student'); // 'student' or 'alumni'
  
  // General Info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');

  // Student specific
  const [regNo, setRegNo] = useState('');
  const [school, setSchool] = useState('');
  const [dept, setDept] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [skills, setSkills] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  // Alumni specific
  const [gradYear, setGradYear] = useState('');
  const [degree, setDegree] = useState('');
  const [occupation, setOccupation] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [proofFile, setProofFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickDocument = async (type) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: type === 'resume' ? ['application/pdf'] : ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const file = {
          uri: Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/octet-stream'
        };
        
        if (type === 'resume') {
          setResumeFile(file);
        } else {
          setProofFile(file);
        }
      }
    } catch (err) {
      console.error('Document picker error:', err);
    }
  };

  const handleRegister = async () => {
    // Basic validation
    if (!firstName || !lastName || !email || !password) {
      setError('Please fill in all basic fields');
      return;
    }
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('firstName', firstName);
    formData.append('lastName', lastName);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('role', role);
    formData.append('bio', bio);

    if (role === 'student') {
      formData.append('registrationNumber', regNo);
      formData.append('school', school);
      formData.append('department', dept);
      formData.append('yearOfStudy', yearOfStudy);
      formData.append('skills', skills);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }
    } else {
      formData.append('graduationYear', gradYear);
      formData.append('degreeProgram', degree);
      formData.append('school', school);
      formData.append('department', dept);
      formData.append('occupation', occupation);
      formData.append('company', company);
      formData.append('industry', industry);
      if (proofFile) {
        formData.append('verificationProof', proofFile);
      }
    }

    const result = await register(formData);
    setLoading(false);
    
    if (result.success) {
      router.replace('/(tabs)');
    } else {
      setError(result.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        
        {/* Top Header */}
        <View style={styles.header}>
          {step > 1 && (
            <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.backButton}>
              <ChevronLeft size={24} color={Colors.primary} />
            </TouchableOpacity>
          )}
          <Text style={styles.headerTitle}>Create Account</Text>
          <Text style={styles.headerSubtitle}>Step {step} of 3</Text>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* STEP 1: Select Role */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Join as a Student or Alumnus</Text>
            <Text style={styles.subtitle}>Select the option that matches your current status.</Text>
            
            <TouchableOpacity 
              style={[styles.roleCard, role === 'student' && styles.roleCardActive]}
              onPress={() => setRole('student')}
            >
              <View style={[styles.roleIconContainer, role === 'student' && styles.roleIconActive]}>
                <User size={32} color={role === 'student' ? Colors.white : Colors.primary} />
              </View>
              <View style={styles.roleTextContainer}>
                <Text style={styles.roleCardTitle}>I am a Student</Text>
                <Text style={styles.roleCardDesc}>Connect with alumni, seek mentorship, and apply for opportunities.</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.roleCard, role === 'alumni' && styles.roleCardActive]}
              onPress={() => setRole('alumni')}
            >
              <View style={[styles.roleIconContainer, role === 'alumni' && styles.roleIconActive]}>
                <Users size={32} color={role === 'alumni' ? Colors.white : Colors.primary} />
              </View>
              <View style={styles.roleTextContainer}>
                <Text style={styles.roleCardTitle}>I am an Alumnus</Text>
                <Text style={styles.roleCardDesc}>Provide mentorship, share jobs or internships, and guide students.</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.nextButton} onPress={() => setStep(2)}>
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 2: Basic Account Details */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Account Credentials</Text>
            <Text style={styles.subtitle}>Please provide your name, email, and password.</Text>
            
            <TextInput
              style={styles.input}
              placeholder="First Name"
              placeholderTextColor={Colors.textMuted}
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name"
              placeholderTextColor={Colors.textMuted}
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor={Colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Short bio (tell us about yourself)"
              placeholderTextColor={Colors.textMuted}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity style={styles.nextButton} onPress={() => setStep(3)}>
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: Profile Details based on Role */}
        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>
              {role === 'student' ? 'Academic Details' : 'Professional Background'}
            </Text>
            <Text style={styles.subtitle}>Help us verify and optimize your networking profile.</Text>

            {role === 'student' ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Registration Number (e.g. S123/45/67)"
                  placeholderTextColor={Colors.textMuted}
                  value={regNo}
                  onChangeText={setRegNo}
                />
                <TextInput
                  style={styles.input}
                  placeholder="School (e.g. School of Sciences)"
                  placeholderTextColor={Colors.textMuted}
                  value={school}
                  onChangeText={setSchool}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Department (e.g. Computing)"
                  placeholderTextColor={Colors.textMuted}
                  value={dept}
                  onChangeText={setDept}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Year of Study (e.g. 1, 2, 3, 4)"
                  placeholderTextColor={Colors.textMuted}
                  value={yearOfStudy}
                  onChangeText={setYearOfStudy}
                  keyboardType="numeric"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Skills (comma-separated, e.g. JS, React, Python)"
                  placeholderTextColor={Colors.textMuted}
                  value={skills}
                  onChangeText={setSkills}
                />
                
                {/* Resume Picker */}
                <TouchableOpacity style={styles.uploadButton} onPress={() => pickDocument('resume')}>
                  <Upload size={20} color={Colors.primary} />
                  <Text style={styles.uploadButtonText}>
                    {resumeFile ? `Selected: ${resumeFile.name.substring(0, 15)}...` : 'Upload CV / Resume (PDF)'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Graduation Year (e.g. 2022)"
                  placeholderTextColor={Colors.textMuted}
                  value={gradYear}
                  onChangeText={setGradYear}
                  keyboardType="numeric"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Degree Program (e.g. BSc Software Engineering)"
                  placeholderTextColor={Colors.textMuted}
                  value={degree}
                  onChangeText={setDegree}
                />
                <TextInput
                  style={styles.input}
                  placeholder="School Graduated From"
                  placeholderTextColor={Colors.textMuted}
                  value={school}
                  onChangeText={setSchool}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Department"
                  placeholderTextColor={Colors.textMuted}
                  value={dept}
                  onChangeText={setDept}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Current Occupation / Job Title"
                  placeholderTextColor={Colors.textMuted}
                  value={occupation}
                  onChangeText={setOccupation}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Current Employer / Company"
                  placeholderTextColor={Colors.textMuted}
                  value={company}
                  onChangeText={setCompany}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Industry sector"
                  placeholderTextColor={Colors.textMuted}
                  value={industry}
                  onChangeText={setIndustry}
                />

                {/* Verification Document Picker */}
                <TouchableOpacity style={styles.uploadButton} onPress={() => pickDocument('proof')}>
                  <Upload size={20} color={Colors.primary} />
                  <Text style={styles.uploadButtonText}>
                    {proofFile ? `Selected: ${proofFile.name.substring(0, 15)}...` : 'Upload Degree Cert / Transcript'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity 
              style={[styles.nextButton, loading && styles.nextButtonDisabled]} 
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.buttonText}>Submit Details</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Footer */}
        {step === 1 && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={styles.linkText}>Login</Text>
              </TouchableOpacity>
            </Link>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingTop: 16,
  },
  backButton: {
    padding: 8,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  stepContainer: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 24,
    lineHeight: 20,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: Colors.white,
  },
  roleCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.greenLight,
  },
  roleIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.inputBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roleIconActive: {
    backgroundColor: Colors.primary,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  roleCardDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    marginBottom: 16,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 52,
    marginBottom: 20,
    backgroundColor: Colors.greenLight,
  },
  uploadButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  nextButtonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: Colors.danger,
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  linkText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
