/**
 * AI Usage Dashboard
 *
 * Displays AI API usage statistics and cost tracking.
 */

import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  Token as TokenIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { aiApi, CostUsageResponse } from '../../services/aiApi';

interface UsageDashboardProps {
  refreshInterval?: number; // milliseconds
}

export const UsageDashboard: React.FC<UsageDashboardProps> = ({ refreshInterval = 30000 }) => {
  const [dailyUsage, setDailyUsage] = useState<CostUsageResponse | null>(null);
  const [monthlyUsage, setMonthlyUsage] = useState<CostUsageResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsage = async () => {
    try {
      const [daily, monthly] = await Promise.all([
        aiApi.getDailyUsage(),
        aiApi.getMonthlyUsage(),
      ]);

      setDailyUsage(daily);
      setMonthlyUsage(monthly);
      setError(null);
    } catch (err: any) {
      setError('使用統計の取得に失敗しました');
      console.error('Failed to fetch usage:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();

    const interval = setInterval(fetchUsage, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString('ja-JP');
  };

  const formatCost = (cost: number) => {
    return `$${cost.toFixed(6)}`;
  };

  const getDailyBudgetPercent = (cost: number, budget: number = 10.0) => {
    return Math.min((cost / budget) * 100, 100);
  };

  const getMonthlyBudgetPercent = (cost: number, budget: number = 300.0) => {
    return Math.min((cost / budget) * 100, 100);
  };

  const getBudgetColor = (percent: number): 'success' | 'warning' | 'error' => {
    if (percent < 50) return 'success';
    if (percent < 80) return 'warning';
    return 'error';
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        AI使用統計
      </Typography>

      <Grid container spacing={3}>
        {/* Daily Usage */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CalendarIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">本日の使用状況</Typography>
                <Chip
                  label={dailyUsage?.period || ''}
                  size="small"
                  sx={{ ml: 'auto' }}
                />
              </Box>

              {/* Requests */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    リクエスト数
                  </Typography>
                  <Typography variant="h6">
                    {formatNumber(dailyUsage?.request_count || 0)}
                  </Typography>
                </Box>
              </Box>

              {/* Tokens */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TokenIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      トークン
                    </Typography>
                  </Box>
                  <Typography variant="h6">
                    {formatNumber(dailyUsage?.total_tokens || 0)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <Typography variant="caption" color="text.secondary">
                    入力: {formatNumber(dailyUsage?.input_tokens || 0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    出力: {formatNumber(dailyUsage?.output_tokens || 0)}
                  </Typography>
                </Box>
              </Box>

              {/* Cost */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <MoneyIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      コスト
                    </Typography>
                  </Box>
                  <Typography variant="h6" color="primary">
                    {formatCost(dailyUsage?.cost_usd || 0)}
                  </Typography>
                </Box>

                <Box sx={{ mb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      日次予算: $10.00
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {getDailyBudgetPercent(dailyUsage?.cost_usd || 0).toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getDailyBudgetPercent(dailyUsage?.cost_usd || 0)}
                    color={getBudgetColor(getDailyBudgetPercent(dailyUsage?.cost_usd || 0))}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Usage */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">今月の使用状況</Typography>
                <Chip
                  label={monthlyUsage?.period || ''}
                  size="small"
                  sx={{ ml: 'auto' }}
                />
              </Box>

              {/* Requests */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    リクエスト数
                  </Typography>
                  <Typography variant="h6">
                    {formatNumber(monthlyUsage?.request_count || 0)}
                  </Typography>
                </Box>
              </Box>

              {/* Tokens */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TokenIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      トークン
                    </Typography>
                  </Box>
                  <Typography variant="h6">
                    {formatNumber(monthlyUsage?.total_tokens || 0)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <Typography variant="caption" color="text.secondary">
                    入力: {formatNumber(monthlyUsage?.input_tokens || 0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    出力: {formatNumber(monthlyUsage?.output_tokens || 0)}
                  </Typography>
                </Box>
              </Box>

              {/* Cost */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <MoneyIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      コスト
                    </Typography>
                  </Box>
                  <Typography variant="h6" color="primary">
                    {formatCost(monthlyUsage?.cost_usd || 0)}
                  </Typography>
                </Box>

                <Box sx={{ mb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      月次予算: $300.00
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {getMonthlyBudgetPercent(monthlyUsage?.cost_usd || 0).toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getMonthlyBudgetPercent(monthlyUsage?.cost_usd || 0)}
                    color={getBudgetColor(getMonthlyBudgetPercent(monthlyUsage?.cost_usd || 0))}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Breakdown */}
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                コスト内訳
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      入力トークン単価
                    </Typography>
                    <Typography variant="h6" color="primary">
                      $3.00
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      / 1M tokens
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      出力トークン単価
                    </Typography>
                    <Typography variant="h6" color="primary">
                      $15.00
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      / 1M tokens
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      今日の平均コスト
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {dailyUsage && dailyUsage.request_count > 0
                        ? formatCost(dailyUsage.cost_usd / dailyUsage.request_count)
                        : '$0.000000'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      / request
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      今月の平均コスト
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {monthlyUsage && monthlyUsage.request_count > 0
                        ? formatCost(monthlyUsage.cost_usd / monthlyUsage.request_count)
                        : '$0.000000'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      / request
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
