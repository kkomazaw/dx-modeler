"""
NotebookLM Adapter

Provides a high-level interface for NotebookLM integration
with caching and rate limiting.
"""
from typing import Optional, List, Dict, Any

from app.integrations.notebooklm.client import NotebookLMClient, get_notebooklm_client
from app.integrations.notebooklm.cache import notebooklm_cache
from app.integrations.notebooklm.rate_limiter import notebooklm_rate_limiter
from app.core.logging import logger
from app.core.exceptions import ExternalServiceError


class NotebookLMAdapter:
    """
    High-level adapter for NotebookLM operations

    Combines client, cache, and rate limiting for production use.
    """

    def __init__(
        self,
        client: Optional[NotebookLMClient] = None,
        use_cache: bool = True,
        check_rate_limit: bool = True
    ):
        """
        Initialize adapter

        Args:
            client: NotebookLM client (will create if None)
            use_cache: Whether to use caching
            check_rate_limit: Whether to check rate limits
        """
        self.client = client
        self.use_cache = use_cache
        self.check_rate_limit = check_rate_limit

    async def _get_client(self) -> NotebookLMClient:
        """Get or create NotebookLM client"""
        if self.client is None:
            self.client = await get_notebooklm_client()
        return self.client

    async def query(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None,
        max_results: int = 5,
        user_id: Optional[str] = None,
        bypass_cache: bool = False
    ) -> Dict[str, Any]:
        """
        Query NotebookLM with caching and rate limiting

        Args:
            query: Search query
            context: Additional context
            max_results: Maximum results to return
            user_id: User identifier for rate limiting
            bypass_cache: Skip cache lookup

        Returns:
            Query results

        Raises:
            ExternalServiceError: If rate limit exceeded or API fails
        """
        # Check rate limit
        if self.check_rate_limit and user_id:
            allowed = await notebooklm_rate_limiter.check_rate_limit(user_id)
            if not allowed:
                raise ExternalServiceError(
                    message="NotebookLM API rate limit exceeded",
                    details={
                        "user_id": user_id,
                        "retry_after": await notebooklm_rate_limiter.get_reset_time(user_id)
                    }
                )

        # Check cache
        if self.use_cache and not bypass_cache:
            cached_result = await notebooklm_cache.get(query, context)
            if cached_result is not None:
                logger.info(f"Returning cached result for query: {query[:50]}...")
                return cached_result

        # Make API call
        client = await self._get_client()
        result = await client.query(
            query=query,
            context=context,
            max_results=max_results,
            include_sources=True
        )

        # Cache result
        if self.use_cache:
            await notebooklm_cache.set(query, context, result)

        return result

    async def get_best_practices(
        self,
        industry: str,
        topic: Optional[str] = None,
        limit: int = 5,
        user_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get best practices with caching

        Args:
            industry: Industry name
            topic: Optional topic
            limit: Maximum results
            user_id: User identifier

        Returns:
            List of best practices
        """
        # Check rate limit
        if self.check_rate_limit and user_id:
            allowed = await notebooklm_rate_limiter.check_rate_limit(user_id)
            if not allowed:
                raise ExternalServiceError(
                    message="NotebookLM API rate limit exceeded",
                    details={"user_id": user_id}
                )

        # Build cache key using query as identifier
        query = f"best_practices:{industry}:{topic or 'general'}"

        # Check cache
        if self.use_cache:
            cached_result = await notebooklm_cache.get(query, {"limit": limit})
            if cached_result is not None:
                return cached_result.get("documents", [])

        # Make API call
        client = await self._get_client()
        documents = await client.get_best_practices(
            industry=industry,
            topic=topic,
            limit=limit
        )

        # Cache result
        if self.use_cache:
            await notebooklm_cache.set(
                query,
                {"limit": limit},
                {"documents": documents}
            )

        return documents

    async def get_success_stories(
        self,
        industry: Optional[str] = None,
        limit: int = 5,
        user_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get success stories with caching

        Args:
            industry: Optional industry filter
            limit: Maximum results
            user_id: User identifier

        Returns:
            List of success stories
        """
        # Check rate limit
        if self.check_rate_limit and user_id:
            allowed = await notebooklm_rate_limiter.check_rate_limit(user_id)
            if not allowed:
                raise ExternalServiceError(
                    message="NotebookLM API rate limit exceeded",
                    details={"user_id": user_id}
                )

        # Build cache key
        query = f"success_stories:{industry or 'all'}"

        # Check cache
        if self.use_cache:
            cached_result = await notebooklm_cache.get(query, {"limit": limit})
            if cached_result is not None:
                return cached_result.get("documents", [])

        # Make API call
        client = await self._get_client()
        documents = await client.get_success_stories(
            industry=industry,
            limit=limit
        )

        # Cache result
        if self.use_cache:
            await notebooklm_cache.set(
                query,
                {"limit": limit},
                {"documents": documents}
            )

        return documents

    async def get_document(
        self,
        document_id: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Get document by ID with caching

        Args:
            document_id: Document identifier
            user_id: User identifier

        Returns:
            Document details
        """
        # Check rate limit
        if self.check_rate_limit and user_id:
            allowed = await notebooklm_rate_limiter.check_rate_limit(user_id)
            if not allowed:
                raise ExternalServiceError(
                    message="NotebookLM API rate limit exceeded",
                    details={"user_id": user_id}
                )

        # Build cache key
        query = f"document:{document_id}"

        # Check cache
        if self.use_cache:
            cached_result = await notebooklm_cache.get(query, {})
            if cached_result is not None:
                return cached_result

        # Make API call
        client = await self._get_client()
        document = await client.get_document(document_id)

        # Cache result (longer TTL for static documents)
        if self.use_cache:
            await notebooklm_cache.set(
                query,
                {},
                document,
                ttl=7200  # 2 hours
            )

        return document

    async def search(
        self,
        query: str,
        filters: Optional[Dict[str, Any]] = None,
        limit: int = 10,
        user_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Search documents with caching

        Args:
            query: Search query
            filters: Optional filters
            limit: Maximum results
            user_id: User identifier

        Returns:
            List of documents
        """
        # Check rate limit
        if self.check_rate_limit and user_id:
            allowed = await notebooklm_rate_limiter.check_rate_limit(user_id)
            if not allowed:
                raise ExternalServiceError(
                    message="NotebookLM API rate limit exceeded",
                    details={"user_id": user_id}
                )

        # Check cache
        if self.use_cache:
            context = {"filters": filters, "limit": limit}
            cached_result = await notebooklm_cache.get(query, context)
            if cached_result is not None:
                return cached_result.get("documents", [])

        # Make API call
        client = await self._get_client()
        documents = await client.search_documents(
            query=query,
            filters=filters,
            limit=limit
        )

        # Cache result
        if self.use_cache:
            await notebooklm_cache.set(
                query,
                {"filters": filters, "limit": limit},
                {"documents": documents}
            )

        return documents


# Global adapter instance
notebooklm_adapter = NotebookLMAdapter()


async def get_notebooklm_adapter() -> NotebookLMAdapter:
    """
    Get NotebookLM adapter instance

    Returns:
        NotebookLM adapter
    """
    return notebooklm_adapter
