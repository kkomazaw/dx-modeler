"""
Claude API Cost Tracker

Tracks token usage and estimated costs for Claude API calls.
"""
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from decimal import Decimal

from app.infrastructure.cache.redis import redis_client
from app.core.logging import logger


# Claude API pricing (as of 2024, per 1M tokens)
# Model: claude-sonnet-4-5-20250929
PRICING = {
    "claude-sonnet-4-5-20250929": {
        "input": Decimal("3.00"),   # $3.00 per 1M input tokens
        "output": Decimal("15.00")  # $15.00 per 1M output tokens
    },
    "claude-3-5-sonnet-20241022": {
        "input": Decimal("3.00"),
        "output": Decimal("15.00")
    },
    "claude-3-opus-20240229": {
        "input": Decimal("15.00"),
        "output": Decimal("75.00")
    }
}


class CostTracker:
    """
    Track Claude API usage and costs

    Stores usage data in Redis for real-time cost monitoring.
    """

    def __init__(self, prefix: str = "claude:cost"):
        """
        Initialize cost tracker

        Args:
            prefix: Redis key prefix
        """
        self.prefix = prefix

    def _get_daily_key(self, user_id: Optional[str] = None) -> str:
        """
        Get Redis key for daily cost tracking

        Args:
            user_id: Optional user identifier

        Returns:
            Redis key
        """
        today = datetime.utcnow().strftime("%Y-%m-%d")
        if user_id:
            return f"{self.prefix}:daily:{today}:user:{user_id}"
        return f"{self.prefix}:daily:{today}:global"

    def _get_monthly_key(self, user_id: Optional[str] = None) -> str:
        """
        Get Redis key for monthly cost tracking

        Args:
            user_id: Optional user identifier

        Returns:
            Redis key
        """
        month = datetime.utcnow().strftime("%Y-%m")
        if user_id:
            return f"{self.prefix}:monthly:{month}:user:{user_id}"
        return f"{self.prefix}:monthly:{month}:global"

    def _calculate_cost(
        self,
        model: str,
        input_tokens: int,
        output_tokens: int
    ) -> Decimal:
        """
        Calculate cost for API call

        Args:
            model: Model identifier
            input_tokens: Number of input tokens
            output_tokens: Number of output tokens

        Returns:
            Estimated cost in USD
        """
        pricing = PRICING.get(model, PRICING["claude-sonnet-4-5-20250929"])

        # Calculate cost per million tokens
        input_cost = (Decimal(input_tokens) / Decimal(1_000_000)) * pricing["input"]
        output_cost = (Decimal(output_tokens) / Decimal(1_000_000)) * pricing["output"]

        total_cost = input_cost + output_cost

        return total_cost.quantize(Decimal("0.000001"))

    async def track_usage(
        self,
        model: str,
        input_tokens: int,
        output_tokens: int,
        user_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Track API usage and cost

        Args:
            model: Model identifier
            input_tokens: Number of input tokens
            output_tokens: Number of output tokens
            user_id: Optional user identifier
            metadata: Optional metadata (e.g., endpoint, feature)

        Returns:
            Usage statistics including cost
        """
        cost = self._calculate_cost(model, input_tokens, output_tokens)
        total_tokens = input_tokens + output_tokens

        daily_key = self._get_daily_key(user_id)
        monthly_key = self._get_monthly_key(user_id)

        try:
            # Increment token counters
            await redis_client.client.hincrby(daily_key, "input_tokens", input_tokens)
            await redis_client.client.hincrby(daily_key, "output_tokens", output_tokens)
            await redis_client.client.hincrby(daily_key, "total_tokens", total_tokens)
            await redis_client.client.hincrby(daily_key, "request_count", 1)

            # Increment cost (stored as cents to avoid floating point issues)
            cost_cents = int(cost * Decimal(100))
            await redis_client.client.hincrby(daily_key, "cost_cents", cost_cents)

            # Set expiration (keep daily data for 90 days)
            await redis_client.client.expire(daily_key, 90 * 24 * 3600)

            # Same for monthly
            await redis_client.client.hincrby(monthly_key, "input_tokens", input_tokens)
            await redis_client.client.hincrby(monthly_key, "output_tokens", output_tokens)
            await redis_client.client.hincrby(monthly_key, "total_tokens", total_tokens)
            await redis_client.client.hincrby(monthly_key, "request_count", 1)
            await redis_client.client.hincrby(monthly_key, "cost_cents", cost_cents)

            # Keep monthly data for 2 years
            await redis_client.client.expire(monthly_key, 730 * 24 * 3600)

            logger.info(
                f"Claude usage tracked: {total_tokens} tokens, "
                f"cost: ${cost:.6f}, user: {user_id or 'global'}"
            )

            return {
                "model": model,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "total_tokens": total_tokens,
                "cost_usd": float(cost),
                "user_id": user_id,
                "metadata": metadata
            }

        except Exception as e:
            logger.error(f"Cost tracking error: {str(e)}")
            # Return data even if tracking fails
            return {
                "model": model,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "total_tokens": total_tokens,
                "cost_usd": float(cost),
                "user_id": user_id,
                "metadata": metadata,
                "tracking_error": str(e)
            }

    async def get_daily_usage(
        self,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Get daily usage statistics

        Args:
            user_id: Optional user identifier

        Returns:
            Daily usage data
        """
        key = self._get_daily_key(user_id)

        try:
            data = await redis_client.client.hgetall(key)

            if not data:
                return {
                    "input_tokens": 0,
                    "output_tokens": 0,
                    "total_tokens": 0,
                    "request_count": 0,
                    "cost_usd": 0.0,
                    "date": datetime.utcnow().strftime("%Y-%m-%d")
                }

            # Decode bytes and convert to appropriate types
            decoded_data = {
                k.decode() if isinstance(k, bytes) else k:
                v.decode() if isinstance(v, bytes) else v
                for k, v in data.items()
            }

            cost_cents = int(decoded_data.get("cost_cents", 0))
            cost_usd = Decimal(cost_cents) / Decimal(100)

            return {
                "input_tokens": int(decoded_data.get("input_tokens", 0)),
                "output_tokens": int(decoded_data.get("output_tokens", 0)),
                "total_tokens": int(decoded_data.get("total_tokens", 0)),
                "request_count": int(decoded_data.get("request_count", 0)),
                "cost_usd": float(cost_usd),
                "date": datetime.utcnow().strftime("%Y-%m-%d")
            }

        except Exception as e:
            logger.error(f"Get daily usage error: {str(e)}")
            return {
                "error": str(e),
                "date": datetime.utcnow().strftime("%Y-%m-%d")
            }

    async def get_monthly_usage(
        self,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Get monthly usage statistics

        Args:
            user_id: Optional user identifier

        Returns:
            Monthly usage data
        """
        key = self._get_monthly_key(user_id)

        try:
            data = await redis_client.client.hgetall(key)

            if not data:
                return {
                    "input_tokens": 0,
                    "output_tokens": 0,
                    "total_tokens": 0,
                    "request_count": 0,
                    "cost_usd": 0.0,
                    "month": datetime.utcnow().strftime("%Y-%m")
                }

            # Decode bytes and convert to appropriate types
            decoded_data = {
                k.decode() if isinstance(k, bytes) else k:
                v.decode() if isinstance(v, bytes) else v
                for k, v in data.items()
            }

            cost_cents = int(decoded_data.get("cost_cents", 0))
            cost_usd = Decimal(cost_cents) / Decimal(100)

            return {
                "input_tokens": int(decoded_data.get("input_tokens", 0)),
                "output_tokens": int(decoded_data.get("output_tokens", 0)),
                "total_tokens": int(decoded_data.get("total_tokens", 0)),
                "request_count": int(decoded_data.get("request_count", 0)),
                "cost_usd": float(cost_usd),
                "month": datetime.utcnow().strftime("%Y-%m")
            }

        except Exception as e:
            logger.error(f"Get monthly usage error: {str(e)}")
            return {
                "error": str(e),
                "month": datetime.utcnow().strftime("%Y-%m")
            }

    async def check_budget_limit(
        self,
        user_id: Optional[str] = None,
        daily_limit_usd: Optional[float] = None,
        monthly_limit_usd: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Check if usage exceeds budget limits

        Args:
            user_id: Optional user identifier
            daily_limit_usd: Daily budget limit in USD
            monthly_limit_usd: Monthly budget limit in USD

        Returns:
            Budget status with warnings
        """
        daily_usage = await self.get_daily_usage(user_id)
        monthly_usage = await self.get_monthly_usage(user_id)

        result = {
            "daily_usage": daily_usage,
            "monthly_usage": monthly_usage,
            "warnings": []
        }

        if daily_limit_usd is not None:
            daily_cost = daily_usage.get("cost_usd", 0)
            daily_percent = (daily_cost / daily_limit_usd) * 100 if daily_limit_usd > 0 else 0

            result["daily_limit"] = daily_limit_usd
            result["daily_percent"] = round(daily_percent, 2)

            if daily_cost >= daily_limit_usd:
                result["warnings"].append({
                    "type": "daily_limit_exceeded",
                    "message": f"Daily budget limit exceeded: ${daily_cost:.2f} / ${daily_limit_usd:.2f}"
                })
            elif daily_percent >= 80:
                result["warnings"].append({
                    "type": "daily_limit_warning",
                    "message": f"Daily budget at {daily_percent:.0f}%: ${daily_cost:.2f} / ${daily_limit_usd:.2f}"
                })

        if monthly_limit_usd is not None:
            monthly_cost = monthly_usage.get("cost_usd", 0)
            monthly_percent = (monthly_cost / monthly_limit_usd) * 100 if monthly_limit_usd > 0 else 0

            result["monthly_limit"] = monthly_limit_usd
            result["monthly_percent"] = round(monthly_percent, 2)

            if monthly_cost >= monthly_limit_usd:
                result["warnings"].append({
                    "type": "monthly_limit_exceeded",
                    "message": f"Monthly budget limit exceeded: ${monthly_cost:.2f} / ${monthly_limit_usd:.2f}"
                })
            elif monthly_percent >= 80:
                result["warnings"].append({
                    "type": "monthly_limit_warning",
                    "message": f"Monthly budget at {monthly_percent:.0f}%: ${monthly_cost:.2f} / ${monthly_limit_usd:.2f}"
                })

        return result


# Global cost tracker instance
cost_tracker = CostTracker()
