"""
Unit tests for NotebookLM Cache
"""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
import json

from app.integrations.notebooklm.cache import NotebookLMCache


@pytest.fixture
def cache():
    """Create cache instance for testing"""
    return NotebookLMCache(ttl=3600)


@pytest.mark.asyncio
class TestNotebookLMCache:
    """Test NotebookLM Cache"""

    def test_init(self, cache):
        """Test cache initialization"""
        assert cache.ttl == 3600
        assert cache.prefix == "notebooklm"

    def test_generate_key(self, cache):
        """Test cache key generation"""
        query = "test query"
        context = {"industry": "finance"}

        key = cache._generate_key(query, context)

        assert isinstance(key, str)
        assert key.startswith("notebooklm:")
        assert len(key) > len("notebooklm:")

    def test_generate_key_consistency(self, cache):
        """Test cache key generation is consistent"""
        query = "test query"
        context = {"industry": "finance", "topic": "cloud"}

        key1 = cache._generate_key(query, context)
        key2 = cache._generate_key(query, context)

        assert key1 == key2

    def test_generate_key_different_for_different_context(self, cache):
        """Test different context generates different keys"""
        query = "test query"
        context1 = {"industry": "finance"}
        context2 = {"industry": "manufacturing"}

        key1 = cache._generate_key(query, context1)
        key2 = cache._generate_key(query, context2)

        assert key1 != key2

    async def test_get_cache_hit(self, cache):
        """Test cache hit"""
        query = "test query"
        context = {"industry": "finance"}
        cached_data = {"results": ["result1", "result2"]}

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.get = AsyncMock(return_value=json.dumps(cached_data))

            result = await cache.get(query, context)

            assert result == cached_data
            mock_redis.get.assert_called_once()

    async def test_get_cache_miss(self, cache):
        """Test cache miss"""
        query = "test query"
        context = {"industry": "finance"}

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.get = AsyncMock(return_value=None)

            result = await cache.get(query, context)

            assert result is None
            mock_redis.get.assert_called_once()

    async def test_get_cache_error(self, cache):
        """Test cache get error handling"""
        query = "test query"

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.get = AsyncMock(side_effect=Exception("Redis error"))

            result = await cache.get(query, {})

            # Should return None on error, not raise
            assert result is None

    async def test_set_cache(self, cache):
        """Test setting cache"""
        query = "test query"
        context = {"industry": "finance"}
        data = {"results": ["result1"]}

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.setex = AsyncMock()

            result = await cache.set(query, context, data)

            assert result is True
            mock_redis.setex.assert_called_once()
            call_args = mock_redis.setex.call_args
            assert call_args[0][1] == 3600  # TTL
            assert json.loads(call_args[0][2]) == data

    async def test_set_cache_custom_ttl(self, cache):
        """Test setting cache with custom TTL"""
        query = "test query"
        data = {"results": []}
        custom_ttl = 7200

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.setex = AsyncMock()

            await cache.set(query, {}, data, ttl=custom_ttl)

            call_args = mock_redis.setex.call_args
            assert call_args[0][1] == custom_ttl

    async def test_set_cache_error(self, cache):
        """Test cache set error handling"""
        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.setex = AsyncMock(side_effect=Exception("Redis error"))

            result = await cache.set("query", {}, {})

            # Should return False on error, not raise
            assert result is False

    async def test_delete_cache(self, cache):
        """Test deleting cache"""
        query = "test query"
        context = {"industry": "finance"}

        with patch('app.integrations.notebooklm.cache.redis_client') as mock_redis:
            mock_redis.delete = AsyncMock()

            result = await cache.delete(query, context)

            assert result is True
            mock_redis.delete.assert_called_once()

    def test_normalize_context(self, cache):
        """Test context normalization"""
        context = {
            "industry": "finance",
            "tags": ["tag1", "tag2"],
            "metadata": {"key": "value"}
        }

        normalized = cache._normalize_context(context)

        assert isinstance(normalized, dict)
        assert all(isinstance(v, str) for v in normalized.values())

    def test_normalize_context_empty(self, cache):
        """Test normalizing empty context"""
        result = cache._normalize_context(None)
        assert result == {}

        result = cache._normalize_context({})
        assert result == {}
