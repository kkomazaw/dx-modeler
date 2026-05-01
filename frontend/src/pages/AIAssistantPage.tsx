/**
 * AI Assistant Page
 *
 * Main page for AI assistant with tabs for chat and usage.
 */

import React, { useState } from 'react';
import { Container, Box, Tabs, Tab, Typography } from '@mui/material';
import { AIAssistant, UsageDashboard } from '../components/ai';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ai-tabpanel-${index}`}
      aria-labelledby={`ai-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export const AIAssistantPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        AI アシスタント
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        DX戦略、OKR、イニシアチブに関する質問やベストプラクティスの確認ができます
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="アシスタント" />
          <Tab label="使用統計" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ height: '70vh' }}>
          <AIAssistant
            useKnowledgeBase={true}
            placeholder="DX戦略やOKRについて質問してください..."
            maxHeight="calc(70vh - 32px)"
          />
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <UsageDashboard />
      </TabPanel>
    </Container>
  );
};
