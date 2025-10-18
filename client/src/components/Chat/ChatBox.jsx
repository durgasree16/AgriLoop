import { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, ListGroup, Alert } from 'react-bootstrap';
import { chatAPI } from '../../api/axios';
import { formatRelativeTime } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';

const ChatBox = ({ listingId, receiverId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (listingId) {
      fetchMessages();
      // Poll for new messages every 5 seconds
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [listingId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await chatAPI.getMessages(listingId);
      setMessages(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load messages');
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    try {
      await chatAPI.sendMessage({
        receiverId,
        listingId,
        message: newMessage.trim()
      });

      setNewMessage('');
      fetchMessages(); // Refresh messages
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading messages...</div>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <Card>
      <Card.Body>
        {/* Messages List */}
        <div 
          style={{ 
            height: '400px', 
            overflowY: 'auto',
            marginBottom: '1rem',
            border: '1px solid #dee2e6',
            borderRadius: '0.25rem',
            padding: '1rem'
          }}
        >
          {messages.length === 0 ? (
            <p className="text-muted text-center">No messages yet. Start the conversation!</p>
          ) : (
            <ListGroup variant="flush">
              {messages.map((msg) => {
                const isSentByMe = msg.senderId._id === user?.id;
                return (
                  <ListGroup.Item 
                    key={msg._id}
                    className={`border-0 ${isSentByMe ? 'text-end' : ''}`}
                  >
                    <div
                      style={{
                        display: 'inline-block',
                        maxWidth: '70%',
                        padding: '0.5rem 1rem',
                        borderRadius: '1rem',
                        backgroundColor: isSentByMe ? '#198754' : '#e9ecef',
                        color: isSentByMe ? 'white' : 'black'
                      }}
                    >
                      {!isSentByMe && (
                        <div className="small fw-bold mb-1">
                          {msg.senderId.fullName}
                        </div>
                      )}
                      <div>{msg.message}</div>
                      <div 
                        className="small mt-1"
                        style={{ 
                          opacity: 0.8,
                          fontSize: '0.75rem'
                        }}
                      >
                        {formatRelativeTime(msg.createdAt)}
                      </div>
                    </div>
                  </ListGroup.Item>
                );
              })}
              <div ref={messagesEndRef} />
            </ListGroup>
          )}
        </div>

        {/* Message Input */}
        <Form onSubmit={handleSendMessage}>
          <div className="d-flex gap-2">
            <Form.Control
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
            />
            <Button type="submit" variant="success">
              Send
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ChatBox;
