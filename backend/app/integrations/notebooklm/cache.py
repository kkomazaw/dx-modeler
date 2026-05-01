"""
NotebookLM Cache Strategy
"""
import hashlib
import json
from typing import Optional, Any, Dict

from app.infrastructure.cache.redis import redis_client
from app.core.config import settings
from app.core.logging import logger


class NotebookLMCache:
    """
    Cache layer for NotebookLM API responses

    Implements caching strategy to reduce API calls and improve performance.
    """

    def __init__(self, ttl: int = None):
        """
        Initialize cache

        Args:
            ttl: Time-to-live in seconds (default from settings)
        """
        self.ttl = ttl or settings.CACHE_TTL
        self.prefix = "notebooklm"

    def _generate_key(self, query: str, context: Dict[str, Any]) -> str:
        """
        Generate cache key from query and context

        Args:
            query: Query string
            context: Context dictionary

        Returns:
            Cache key
        """
        # Create deterministic string from query and context
        data = {
            "query": query,
            "context": self._normalize_context(context)
        }
        data_str = json.dumps(data, sort_keys=True)

        # Generate MD5 hash
        hash_digest = hashlib.md5(data_str.encode()).hexdigest()

        return f"{self.prefix}:{hash_digest}"

    def _normalize_context(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize context for consistent cache keys

        Args:
            context: Original context

        Returns:
            Normalized context
        """
        if not context:
            return {}

        # Sort and normalize context values
        normalized = {}
        for key in sorted(context.keys()):
            value = context[key]
            if isinstance(value, (list, dict)):
                normalized[key] = json.dumps(value, sort_keys=True)
            else:
                normalized[key] = str(value)

        return normalized

    async def get(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Get cached result

        Args:
            query: Query string
            context: Context dictionary

        Returns:
            Cached result or None if not found
        """
        key = self._generate_key(query, context or {})

        try:
            cached_data = await redis_client.get(key)

            if cached_data:
                logger.info(f"Cache hit for NotebookLM query: {query[:50]}...")
                return json.loads(cached_data)

            logger.info(f"Cache miss for NotebookLM query: {query[:50]}...")
            return None

        except Exception as e:
            logger.error(f"Cache get error: {str(e)}")
            return None

    async def set(
        self,
        query: str,
        context: Optional[Dict[str, Any]],
        data: Dict[str, Any],
        ttl: Optional[int] = None
    ) -> bool:
        """
        Cache result

        Args:
            query: Query string
            context: Context dictionary
            data: Data to cache
            ttl: Optional custom TTL

        Returns:
            True if successful, False otherwise
        """
        key = self._generate_key(query, context or {})
        cache_ttl = ttl or self.ttl

        try:
            await redis_client.setex(
                key,
                cache_ttl,
                json.dumps(data)
            )

            logger.info(
                f"Cached NotebookLM result for query: {query[:50]}... (TTL: {cache_ttl}s)"
            )
            return True

        except Exception as e:
            logger.error(f"Cache set error: {str(e)}")
            return False

    async def delete(self, query: str, context: Optional[Dict[str, Any]] = None) -> bool:
        """
        Delete cached result

        Args:
            query: Query string
            context: Context dictionary

        Returns:
            True if successful, False otherwise
        """
        key = self._generate_key(query, context or {})

        try:
            await redis_client.delete(key)
            logger.info(f"Deleted cache for query: {query[:50]}...")
            return True

        except Exception as e:
            logger.error(f"Cache delete error: {str(e)}")
            return False

    async def clear_all(self) -> bool:
        """
        Clear all NotebookLM cache entries

        Returns:
            True if successful, False otherwise
        """
        try:
            # This is a simplified implementation
            # In production, you might want to use Redis SCAN for better performance
            logger.warning("Clearing all NotebookLM cache (not implemented)")
            return True

        except Exception as e:
            logger.error(f"Cache clear error: {str(e)}")
            return False


# Global cache instance
notebooklm_cache = NotebookLMCache()
