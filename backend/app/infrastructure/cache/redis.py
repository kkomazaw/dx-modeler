"""
Redis cache client
"""
import json
from typing import Any, Optional
import redis.asyncio as aioredis
from redis.asyncio import Redis

from app.core.config import settings
from app.core.logging import logger


class RedisClient:
    """Async Redis client wrapper"""

    def __init__(self):
        self._client: Optional[Redis] = None

    async def connect(self) -> None:
        """Connect to Redis"""
        try:
            self._client = await aioredis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True
            )
            await self._client.ping()
            logger.info("Connected to Redis")
        except Exception as e:
            logger.error(f"Failed to connect to Redis: {e}")
            raise

    async def close(self) -> None:
        """Close Redis connection"""
        if self._client:
            await self._client.close()
            logger.info("Redis connection closed")

    async def get(self, key: str) -> Optional[str]:
        """Get value from cache"""
        if not self._client:
            return None
        return await self._client.get(key)

    async def set(
        self,
        key: str,
        value: str,
        expire: Optional[int] = None
    ) -> bool:
        """Set value in cache"""
        if not self._client:
            return False

        if expire:
            return await self._client.setex(key, expire, value)
        else:
            return await self._client.set(key, value)

    async def setex(self, key: str, seconds: int, value: str) -> bool:
        """Set value with expiration"""
        if not self._client:
            return False
        return await self._client.setex(key, seconds, value)

    async def delete(self, key: str) -> int:
        """Delete key from cache"""
        if not self._client:
            return 0
        return await self._client.delete(key)

    async def incr(self, key: str) -> int:
        """Increment value"""
        if not self._client:
            return 0
        return await self._client.incr(key)

    async def expire(self, key: str, seconds: int) -> bool:
        """Set expiration on key"""
        if not self._client:
            return False
        return await self._client.expire(key, seconds)

    async def get_json(self, key: str) -> Optional[Any]:
        """Get JSON value from cache"""
        value = await self.get(key)
        if value:
            return json.loads(value)
        return None

    async def set_json(
        self,
        key: str,
        value: Any,
        expire: Optional[int] = None
    ) -> bool:
        """Set JSON value in cache"""
        json_value = json.dumps(value)
        return await self.set(key, json_value, expire)


# Global Redis client instance
redis_client = RedisClient()
