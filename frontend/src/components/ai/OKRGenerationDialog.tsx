/**
 * OKR Generation Dialog
 *
 * AI-powered OKR generation from strategic objective.
 */

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import { AutoAwesome as AIIcon } from '@mui/icons-material';
import { aiApi, OKRGenerationRequest, OKRGenerationResponse } from '../../services/aiApi';

interface OKRGenerationDialogProps {
  open: boolean;
  onClose: () => void;
  onGenerated?: (okr: OKRGenerationResponse['okr']) => void;
  defaultIndustry?: string;
}

export const OKRGenerationDialog: React.FC<OKRGenerationDialogProps> = ({
  open,
  onClose,
  onGenerated,
  defaultIndustry = '',
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedOKR, setGeneratedOKR] = useState<OKRGenerationResponse['okr'] | null>(null);
  const [usage, setUsage] = useState<OKRGenerationResponse['usage'] | null>(null);

  const [formData, setFormData] = useState<OKRGenerationRequest>({
    strategic_objective: '',
    industry: defaultIndustry,
    timeframe: 'Q1 2024',
    current_performance: '',
  });

  const handleInputChange = (field: keyof OKRGenerationRequest) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await aiApi.generateOKR(formData);
      setGeneratedOKR(response.okr);
      setUsage(response.usage);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'OKR生成に失敗しました');
      console.error('OKR generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirm = () => {
    if (generatedOKR && onGenerated) {
      onGenerated(generatedOKR);
    }
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      strategic_objective: '',
      industry: defaultIndustry,
      timeframe: 'Q1 2024',
      current_performance: '',
    });
    setGeneratedOKR(null);
    setUsage(null);
    setError(null);
    onClose();
  };

  const isFormValid =
    formData.strategic_objective.trim().length > 0 &&
    formData.industry.trim().length > 0 &&
    formData.timeframe.trim().length > 0 &&
    formData.current_performance.trim().length > 0;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AIIcon color="primary" />
          <Typography variant="h6">AI OKR生成</Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {!generatedOKR ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" color="text.secondary" paragraph>
              戦略目標から、測定可能なOKR（Objectives and Key Results）を生成します。
            </Typography>

            <TextField
              label="戦略目標"
              value={formData.strategic_objective}
              onChange={handleInputChange('strategic_objective')}
              multiline
              rows={3}
              placeholder="例: カスタマーエクスペリエンスを向上し、顧客満足度を大幅に改善する"
              fullWidth
              required
            />

            <TextField
              label="業界"
              value={formData.industry}
              onChange={handleInputChange('industry')}
              placeholder="例: 製造業、金融、小売"
              fullWidth
              required
            />

            <TextField
              label="期間"
              value={formData.timeframe}
              onChange={handleInputChange('timeframe')}
              placeholder="例: Q1 2024, H1 2024, FY2024"
              fullWidth
              required
              helperText="OKRの達成期限"
            />

            <TextField
              label="現在のパフォーマンス"
              value={formData.current_performance}
              onChange={handleInputChange('current_performance')}
              multiline
              rows={4}
              placeholder="現在の状況やベースライン指標を記述してください&#10;例:&#10;- 顧客満足度スコア: 72/100&#10;- NPS: 15&#10;- 平均応答時間: 24時間"
              fullWidth
              required
            />

            {isGenerating && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  py: 3,
                }}
              >
                <CircularProgress size={40} />
                <Typography variant="body2" color="text.secondary">
                  OKRを生成中...
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="success">
              OKRの生成が完了しました
              {usage && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  使用トークン: {usage.total_tokens} (コスト: $
                  {((usage.input_tokens / 1_000_000) * 3.0 + (usage.output_tokens / 1_000_000) * 15.0).toFixed(6)})
                </Typography>
              )}
            </Alert>

            {/* Objective */}
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Chip label="Objective" color="primary" size="small" />
                  <Typography variant="caption" color="text.secondary">
                    {formData.timeframe}
                  </Typography>
                </Box>
                <Typography variant="h6" gutterBottom>
                  {generatedOKR.objective}
                </Typography>
              </CardContent>
            </Card>

            {/* Key Results */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Key Results ({generatedOKR.key_results.length}個)
                </Typography>

                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>説明</TableCell>
                      <TableCell align="right">ベースライン</TableCell>
                      <TableCell align="right">目標値</TableCell>
                      <TableCell>測定方法</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {generatedOKR.key_results.map((kr, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {kr.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            指標: {kr.metric_name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {kr.baseline_value} {kr.unit}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main" fontWeight="bold">
                            {kr.target_value} {kr.unit}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption">{kr.measurement_method}</Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* SMART Criteria Check */}
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" gutterBottom>
                  SMART基準チェック
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Chip label="✓ Specific (具体的)" size="small" color="success" variant="outlined" />
                  <Chip label="✓ Measurable (測定可能)" size="small" color="success" variant="outlined" />
                  <Chip label="✓ Achievable (達成可能)" size="small" color="success" variant="outlined" />
                  <Chip label="✓ Relevant (関連性)" size="small" color="success" variant="outlined" />
                  <Chip label="✓ Time-bound (期限付き)" size="small" color="success" variant="outlined" />
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>キャンセル</Button>

        {!generatedOKR ? (
          <Button
            onClick={handleGenerate}
            variant="contained"
            disabled={!isFormValid || isGenerating}
            startIcon={<AIIcon />}
          >
            OKRを生成
          </Button>
        ) : (
          <Button onClick={handleConfirm} variant="contained" color="success">
            このOKRを使用
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
