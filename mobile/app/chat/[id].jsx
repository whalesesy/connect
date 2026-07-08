import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator,
  SafeAreaView
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Send } from 'lucide-react-native';

export default function ChatDetail() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const { id: conversationId } = useLocalSearchParams();
  const router = useRouter();
  const flatListRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  // Load chat history and find recipient details
  useEffect(() => {
    const loadChatData = async () => {
      try {
        const [messagesRes, convRes] = await Promise.all([
          api.get(`/chat/messages/${conversationId}`),
          api.get('/chat/conversations')
        ]);
        
        setMessages(messagesRes.data);
        
        // Find recipient metadata in the active conversation registry
        const currentConv = convRes.data.find(c => c._id === conversationId);
        if (currentConv) {
          const rec = currentConv.participants.find(p => p._id !== user?.id);
          setRecipient(rec);
        }
      } catch (err) {
        console.log('Error loading chat detail data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadChatData();
  }, [conversationId]);

  // Handle Socket.IO connection room joining and message listeners
  useEffect(() => {
    if (!socket || !conversationId) return;

    // Join room
    socket.emit('join_room', conversationId);

    // Listen to incoming messages
    const handleReceiveMessage = (message) => {
      if (message.conversationId === conversationId) {
        setMessages(prev => [...prev, message]);
      }
    };

    // Listen to typing status updates
    const handleTypingStatus = (data) => {
      if (data.conversationId === conversationId && data.userId !== user?.id) {
        setOtherUserTyping(data.isTyping);
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing_status', handleTypingStatus);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing_status', handleTypingStatus);
    };
  }, [socket, conversationId]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (messages.length > 0 && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, otherUserTyping]);

  const handleSend = () => {
    if (!inputText.trim() || !recipient || !socket) return;

    const messagePayload = {
      conversationId,
      receiverId: recipient._id,
      text: inputText.trim()
    };

    // Emit via WebSocket (server will save to DB and broadcast)
    socket.emit('send_message', messagePayload);
    
    // Stop typing notification
    socket.emit('typing_status', { conversationId, isTyping: false });
    
    setInputText('');
  };

  const handleInputChange = (text) => {
    setInputText(text);
    if (!socket) return;
    
    // Emit typing status based on text length
    socket.emit('typing_status', {
      conversationId,
      isTyping: text.length > 0
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.recipientMeta}>
          <Text style={styles.recipientName}>
            {recipient ? `${recipient.firstName} ${recipient.lastName}` : 'Chat'}
          </Text>
          <Text style={styles.recipientRole}>
            {recipient?.role === 'alumni' ? 'Alumni' : 'Student'}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          {/* Messages list */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item._id || Math.random().toString()}
            renderItem={({ item }) => {
              const isMe = item.senderId === user?.id;
              return (
                <View style={[
                  styles.messageBubble,
                  isMe ? styles.bubbleMe : styles.bubbleOther
                ]}>
                  <Text style={[
                    styles.messageText,
                    isMe ? styles.textMe : styles.textOther
                  ]}>
                    {item.text}
                  </Text>
                  <Text style={[
                    styles.timeText,
                    isMe ? styles.timeMe : styles.timeOther
                  ]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              );
            }}
            contentContainerStyle={styles.messagesList}
            ListFooterComponent={
              otherUserTyping ? (
                <View style={[styles.messageBubble, styles.bubbleOther, styles.typingBubble]}>
                  <Text style={[styles.messageText, styles.textOther]}>typing...</Text>
                </View>
              ) : null
            }
          />

          {/* Text Input Container */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type your message..."
              placeholderTextColor={Colors.textMuted}
              value={inputText}
              onChangeText={handleInputChange}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim()}
            >
              <Send size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardContainer: {
    flex: 1,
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
  recipientMeta: {
    flex: 1,
  },
  recipientName: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  recipientRole: {
    color: Colors.secondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 24,
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 0.5,
  },
  bubbleMe: {
    backgroundColor: Colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typingBubble: {
    backgroundColor: '#F1F5F9',
    borderWidth: 0,
    paddingVertical: 8,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 18,
  },
  textMe: {
    color: Colors.white,
  },
  textOther: {
    color: Colors.text,
  },
  timeText: {
    fontSize: 9,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeMe: {
    color: '#D1FAE5',
  },
  timeOther: {
    color: Colors.textMuted,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.inputBg,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    maxHeight: 100,
    fontSize: 15,
    color: Colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
