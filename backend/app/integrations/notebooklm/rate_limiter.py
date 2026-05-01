"""
Rate Limiter for NotebookLM API
"""
from datetime import datetime, timedelta
from typing import Optional

from app.infrastructure.cache.redis import redis_client
from app.core.config import settings
from app.core.logging import logger


class RateLimiter:
    """
    Token bucket rate limiter for NotebookLM API

    Implements rate limiting to prevent API quota exhaustion.
    """

    def __init__(
        self,
        max_requests: Optional[int] = None,
        window_seconds: Optional[int] = None
    ):
        """
        Initialize rate limiter

        Args:
            max_requests: Maximum requests per window
            window_seconds: Time window in seconds
        """
        self.max_requests = max_requests or settings.RATE_LIMIT_REQUESTS
        self.window = window_seconds or settings.RATE_LIMIT_WINDOW
        self.prefix = "rate_limit:notebooklm"

    def _get_key(self, identifier: str) -> str:
        """
        Get Redis key for rate limiting

        Args:
            identifier: User ID or API key identifier

        Returns:
            Redis key
        """
        return f"{self.prefix}:{identifier}"

    async def check_rate_limit(self, identifier: str) -> bool:
        """
        Check if request is allowed under rate limit

        Args:
            identifier: User ID or API key identifier

        Returns:
            True if request is allowed, False if rate limit exceeded
        """
        key = self._get_key(identifier)

        try:
            # Get current count
            current = await redis_client.get(key)

            if current is None:
                # First request in window
                await redis_client.setex(key, self.window, "1")
                logger.info(f"Rate limit: First request for {identifier}")
                return True

            current_count = int(current)

            if current_count >= self.max_requests:
                # Rate limit exceeded
                logger.warning(
                    f"Rate limit exceeded for {identifier}: "
                    f"{current_count}/{self.max_requests} requests"
                )
                return False

            # Increment counter
            await redis_client.incr(key)
            logger.info(
                f"Rate limit: {current_count + 1}/{self.max_requests} "
                f"requests for {identifier}"
            )
            return True

        except Exception as e:
            logger.error(f"Rate limit check error: {str(e)}")
            # On error, allow request (fail open)
            return True

    async def get_remaining_requests(self, identifier: str) -> int:
        """
        Get number of remaining requests in current window

        Args:
            identifier: User ID or API key identifier

        Returns:
            Number of remaining requests
        """
        key = self._get_key(identifier)

        try:
            current = await redis_client.get(key)

            if current is None:
                return self.max_requests

            current_count = int(current)
            remaining = max(0, self.max_requests - current_count)

            return remaining

        except Exception as e:
            logger.error(f"Get remaining requests error: {str(e)}")
            return self.max_requests

    async def get_reset_time(self, identifier: str) -> Optional[datetime]:
        """
        Get time when rate limit will reset

        Args:
            identifier: User ID or API key identifier

        Returns:
            Reset datetime or None
        """
        key = self._get_key(identifier)

        try:
            ttl = await redis_client.client.ttl(key)

            if ttl > 0:
                return datetime.utcnow() + timedelta(seconds=ttl)

            return None

        except Exception as e:
            logger.error(f"Get reset time error: {str(e)}")
            return None

    async def reset(self, identifier: str) -> bool:
        """
        Reset rate limit for identifier

        Args:
            identifier: User ID or API key identifier

        Returns:
            True if successful
        """
        key = self._get_key(identifier)

        try:
            await redis_client.delete(key)
            logger.info(f"Reset rate limit for {identifier}")
            return True

        except Exception as e:
            logger.error(f"Reset rate limit error: {str(e)}")
            return False


# Global rate limiter instance
notebooklm_rate_limiter = RateLimiter()
