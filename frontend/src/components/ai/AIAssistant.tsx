/**
 * AI Assistant Component
 *
 * Chat-style AI assistant for DX modeling guidance.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  CircularProgress,
  Chip,
  Link,
  Collapse,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import {
  Send as SendIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  AutoAwesome as AIIcon,
} from '@mui/icons-material';
import { aiApi, AIQueryResponse, AISource } from '../../services/aiApi';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: AISource[];
  usage?: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
  timestamp: Date;
}

interface AIAssistantProps {
  context?: Record<string, any>;
  useKnowledgeBase?: boolean;
  placeholder?: string;
  maxHeight?: string;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  context,
  useKnowledgeBase = true,
  placeholder = 'DX戦略やOKRについて質問してください...',
  maxHeight = '600px',
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleSources = (messageId: string) => {
    setExpandedSources((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setError(null);
    setIsLoading(true);

    try {
      const response: AIQueryResponse = await aiApi.query({
        query: inputValue,
        context,
        use_knowledge_base: useKnowledgeBase,
      });

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.response,
        sources: response.sources,
        usage: response.usage,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'AI応答の取得に失敗しました');
      console.error('AI query failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatCost = (usage: Message['usage']) => {
    if (!usage) return '';
    const inputCost = (usage.input_tokens / 1_000_000) * 3.0;
    const outputCost = (usage.output_tokens / 1_000_000) * 15.0;
    const totalCost = inputCost + outputCost;
    return `$${totalCost.toFixed(6)} (${usage.total_tokens} tokens)`;
  };

  return (
    <Paper
      elevation={3}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: 'primary.main',
          color: 'white',
        }}
      >
        <AIIcon />
        <Typography variant="h6">DX AIアシスタント</Typography>
        {useKnowledgeBase && (
          <Chip
            label="Knowledge Base"
            size="small"
            sx={{ ml: 'auto', bgcolor: 'white', color: 'primary.main' }}
          />
        )}
      </Box>

      {/* Messages */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {messages.length === 0 && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'text.secondary',
            }}
          >
            <AIIcon sx={{ fontSize: 60, mb: 2, opacity: 0.3 }} />
            <Typography variant="body1" align="center">
              DX戦略、OKR、イニシアチブについて
              <br />
              何でも質問してください
            </Typography>
          </Box>
        )}

        {messages.map((message) => (
          <Box key={message.id}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <Card
                sx={{
                  maxWidth: '80%',
                  bgcolor: message.role === 'user' ? 'primary.main' : 'grey.100',
                  color: message.role === 'user' ? 'white' : 'text.primary',
                }}
              >
                <CardContent>
                  <Typography
                    variant="body1"
                    sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                  >
                    {message.content}
                  </Typography>

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          cursor: 'pointer',
                          color: 'primary.main',
                        }}
                        onClick={() => toggleSources(message.id)}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                          参照ソース ({message.sources.length})
                        </Typography>
                        {expandedSources.has(message.id) ? (
                          <ExpandLessIcon fontSize="small" />
                        ) : (
                          <ExpandMoreIcon fontSize="small" />
                        )}
                      </Box>

                      <Collapse in={expandedSources.has(message.id)}>
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          {message.sources.map((source, idx) => (
                            <Box key={idx}>
                              {source.url ? (
                                <Link
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  variant="caption"
                                  sx={{ color: 'primary.main' }}
                                >
                                  {source.title || `Source ${idx + 1}`}
                                </Link>
                              ) : (
                                <Typography variant="caption" color="text.secondary">
                                  {source.title || `Source ${idx + 1}`}
                                </Typography>
                              )}
                              {source.relevance_score && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                  (関連度: {(source.relevance_score * 100).toFixed(0)}%)
                                </Typography>
                              )}
                            </Box>
                          ))}
                        </Box>
                      </Collapse>
                    </Box>
                  )}

                  {/* Usage info */}
                  {message.usage && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {formatCost(message.usage)}
                    </Typography>
                  )}

                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    {message.timestamp.toLocaleTimeString('ja-JP')}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
            <Card sx={{ bgcolor: 'grey.100' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  考え中...
                </Typography>
              </CardContent>
            </Card>
          </Box>
        )}

        <div ref={messagesEndRef} />
      </Box>

      {/* Error message */}
      {error && (
        <Box sx={{ px: 2, pb: 1 }}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

      {/* Input */}
      <Box
        sx={{
          p: 2,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          gap: 1,
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={isLoading}
          variant="outlined"
          size="small"
        />
        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={!inputValue.trim() || isLoading}
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            '&:hover': { bgcolor: 'primary.dark' },
            '&:disabled': { bgcolor: 'grey.300' },
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
};
