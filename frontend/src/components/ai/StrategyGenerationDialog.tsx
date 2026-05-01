/**
 * Strategy Generation Dialog
 *
 * AI-powered strategy generation dialog.
 */

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { AutoAwesome as AIIcon } from '@mui/icons-material';
import { aiApi, StrategyGenerationRequest, StrategyGenerationResponse } from '../../services/aiApi';

interface StrategyGenerationDialogProps {
  open: boolean;
  onClose: () => void;
  onGenerated?: (strategy: StrategyGenerationResponse['strategy']) => void;
}

const ORGANIZATION_SIZES = [
  { value: 'Small', label: '小規模 (〜100名)' },
  { value: 'Medium', label: '中規模 (100〜1,000名)' },
  { value: 'Large', label: '大規模 (1,000〜10,000名)' },
  { value: 'Enterprise', label: '超大規模 (10,000名〜)' },
];

const MATURITY_LEVELS = [
  { value: 'Initial', label: 'Initial - 初期段階' },
  { value: 'Managed', label: 'Managed - 管理段階' },
  { value: 'Defined', label: 'Defined - 定義段階' },
  { value: 'Optimizing', label: 'Optimizing - 最適化段階' },
];

const STEPS = ['基本情報', '目標と制約', '戦略生成', '確認'];

export const StrategyGenerationDialog: React.FC<StrategyGenerationDialogProps> = ({
  open,
  onClose,
  onGenerated,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedStrategy, setGeneratedStrategy] = useState<StrategyGenerationResponse['strategy'] | null>(null);
  const [usage, setUsage] = useState<StrategyGenerationResponse['usage'] | null>(null);

  const [formData, setFormData] = useState<StrategyGenerationRequest>({
    industry: '',
    size: 'Medium',
    maturity_level: 'Managed',
    objectives: '',
    constraints: '',
  });

  const handleInputChange = (field: keyof StrategyGenerationRequest) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await aiApi.generateStrategy(formData);
      setGeneratedStrategy(response.strategy);
      setUsage(response.usage);
      handleNext();
    } catch (err: any) {
      setError(err.response?.data?.detail || '戦略生成に失敗しました');
      console.error('Strategy generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirm = () => {
    if (generatedStrategy && onGenerated) {
      onGenerated(generatedStrategy);
    }
    handleClose();
  };

  const handleClose = () => {
    setActiveStep(0);
    setFormData({
      industry: '',
      size: 'Medium',
      maturity_level: 'Managed',
      objectives: '',
      constraints: '',
    });
    setGeneratedStrategy(null);
    setUsage(null);
    setError(null);
    onClose();
  };

  const isStep0Valid = formData.industry.trim().length > 0;
  const isStep1Valid = formData.objectives.trim().length > 0 && formData.constraints.trim().length > 0;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AIIcon color="primary" />
          <Typography variant="h6">AI戦略生成</Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Step 0: Basic Info */}
        {activeStep === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="業界"
              value={formData.industry}
              onChange={handleInputChange('industry')}
              placeholder="例: 製造業、金融、小売、ヘルスケア"
              fullWidth
              required
            />

            <TextField
              select
              label="組織規模"
              value={formData.size}
              onChange={handleInputChange('size')}
              fullWidth
            >
              {ORGANIZATION_SIZES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="DX成熟度"
              value={formData.maturity_level}
              onChange={handleInputChange('maturity_level')}
              fullWidth
              helperText="現在のデジタルトランスフォーメーション成熟度レベル"
            >
              {MATURITY_LEVELS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        )}

        {/* Step 1: Objectives and Constraints */}
        {activeStep === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="戦略目標"
              value={formData.objectives}
              onChange={handleInputChange('objectives')}
              multiline
              rows={6}
              placeholder="達成したい戦略目標を記述してください&#10;例:&#10;- クラウド移行による業務効率化&#10;- カスタマーエクスペリエンスの向上&#10;- データ活用による意思決定の高速化"
              fullWidth
              required
            />

            <TextField
              label="制約条件"
              value={formData.constraints}
              onChange={handleInputChange('constraints')}
              multiline
              rows={6}
              placeholder="予算、期間、人員などの制約を記述してください&#10;例:&#10;- 予算: 5億円&#10;- 期間: 2年&#10;- 既存システムとの共存が必要"
              fullWidth
              required
            />
          </Box>
        )}

        {/* Step 2: Generating */}
        {activeStep === 2 && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 300,
              gap: 2,
            }}
          >
            {isGenerating ? (
              <>
                <CircularProgress size={60} />
                <Typography variant="h6" color="text.secondary">
                  AI戦略を生成中...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  NotebookLMから関連知識を取得し、
                  <br />
                  Claudeで最適な戦略を策定しています
                </Typography>
              </>
            ) : (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  戦略生成の準備ができました
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  以下の情報を基に、AIが包括的なDX戦略を生成します
                </Typography>

                <Card variant="outlined" sx={{ mt: 2, textAlign: 'left' }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom>
                      入力情報:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                      <Chip label={`業界: ${formData.industry}`} size="small" />
                      <Chip
                        label={`規模: ${ORGANIZATION_SIZES.find((s) => s.value === formData.size)?.label}`}
                        size="small"
                      />
                      <Chip
                        label={`成熟度: ${MATURITY_LEVELS.find((m) => m.value === formData.maturity_level)?.label}`}
                        size="small"
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      生成には数秒〜数十秒かかる場合があります
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            )}
          </Box>
        )}

        {/* Step 3: Review */}
        {activeStep === 3 && generatedStrategy && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="success">
              戦略の生成が完了しました
              {usage && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  使用トークン: {usage.total_tokens} (コスト: $
                  {((usage.input_tokens / 1_000_000) * 3.0 + (usage.output_tokens / 1_000_000) * 15.0).toFixed(6)})
                </Typography>
              )}
            </Alert>

            {/* Vision & Mission */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  ビジョン
                </Typography>
                <Typography variant="body1" paragraph>
                  {generatedStrategy.vision}
                </Typography>

                <Typography variant="h6" gutterBottom>
                  ミッション
                </Typography>
                <Typography variant="body1">
                  {generatedStrategy.mission}
                </Typography>
              </CardContent>
            </Card>

            {/* Strategic Objectives */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  戦略目標
                </Typography>
                <List dense>
                  {generatedStrategy.strategic_objectives.map((obj, idx) => (
                    <ListItem key={idx}>
                      <ListItemText primary={`${idx + 1}. ${obj}`} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Roadmap */}
            {generatedStrategy.roadmap?.phases && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    ロードマップ
                  </Typography>
                  {generatedStrategy.roadmap.phases.map((phase, idx) => (
                    <Box key={idx} sx={{ mb: 2 }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        Phase {idx + 1}: {phase.name} ({phase.duration})
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        目標: {phase.objectives.join(', ')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        主要成果物: {phase.key_deliverables.join(', ')}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Success Metrics */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  成功指標
                </Typography>
                <List dense>
                  {generatedStrategy.success_metrics.map((metric, idx) => (
                    <ListItem key={idx}>
                      <ListItemText primary={metric} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Risks */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  主要リスク
                </Typography>
                <List dense>
                  {generatedStrategy.risks.map((risk, idx) => (
                    <ListItem key={idx}>
                      <ListItemText primary={risk} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>キャンセル</Button>

        {activeStep > 0 && activeStep < 3 && (
          <Button onClick={handleBack} disabled={isGenerating}>
            戻る
          </Button>
        )}

        {activeStep === 0 && (
          <Button onClick={handleNext} variant="contained" disabled={!isStep0Valid}>
            次へ
          </Button>
        )}

        {activeStep === 1 && (
          <Button onClick={handleNext} variant="contained" disabled={!isStep1Valid}>
            次へ
          </Button>
        )}

        {activeStep === 2 && !isGenerating && (
          <Button onClick={handleGenerate} variant="contained" startIcon={<AIIcon />}>
            戦略を生成
          </Button>
        )}

        {activeStep === 3 && (
          <Button onClick={handleConfirm} variant="contained" color="success">
            この戦略を使用
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
