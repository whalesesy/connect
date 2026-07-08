import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import { Colors } from '../../constants/Colors';
import { MessageSquare } from 'lucide-react-native';

export default function Messages() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const router = useRouter();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data);
    } catch (err) {
      console.log('Error fetching conversations:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Listen to live socket events to update inbox preview dynamically
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      fetchConversations(); // Reload conversation list to show new lastMessage
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [socket]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchConversations();
  };

  const getRecipient = (conv) => {
    return conv.participants.find(p => p._id !== user?.id);
  };

  return (
    <SafeAreaView style={styles.container}>
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
          }
          renderItem={({ item }) => {
            const recipient = getRecipient(item);
            if (!recipient) return null;

            const isUnread = item.lastMessage && 
                            !item.lastMessage.read && 
                            item.lastMessage.senderId !== user?.id;

            return (
              <TouchableOpacity
                style={[styles.convCard, isUnread && styles.convCardUnread]}
                onPress={() => router.push(`/chat/${item._id}`)}
              >
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {recipient.firstName[0]}{recipient.lastName[0]}
                  </Text>
                </View>
                
                <View style={styles.contentContainer}>
                  <View style={styles.metaRow}>
                    <Text style={styles.nameText}>{recipient.firstName} {recipient.lastName}</Text>
                    {item.lastMessage && (
                      <Text style={styles.timeText}>
                        {new Date(item.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    )}
                  </View>
                  
                  <View style={styles.messageRow}>
                    <Text 
                      style={[styles.previewText, isUnread && styles.previewTextUnread]} 
                      numberOfLines={1}
                    >
                      {item.lastMessage ? item.lastMessage.text : 'Start a conversation'}
                    </Text>
                    
                    {isUnread && (
                      <View style={styles.unreadDot} />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MessageSquare size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySubtitle}>Go to the network tab to start chatting with alumni.</Text>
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
  listContent: {
    paddingVertical: 8,
  },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  convCardUnread: {
    backgroundColor: Colors.greenLight,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
  },
  avatarText: {
    color: Colors.secondary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  contentContainer: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
  },
  timeText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewText: {
    fontSize: 13,
    color: Colors.textMuted,
    flex: 1,
    marginRight: 8,
  },
  previewTextUnread: {
    color: Colors.text,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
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
