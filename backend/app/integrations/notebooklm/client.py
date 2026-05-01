"""
NotebookLM API Client
"""
from typing import Optional, List, Dict, Any
import httpx
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type
)

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import ExternalServiceError


class NotebookLMClient:
    """
    NotebookLM API Client

    Provides interface to interact with NotebookLM API for retrieving
    DX success stories and best practices.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        timeout: float = 30.0
    ):
        """
        Initialize NotebookLM client

        Args:
            api_key: API key for authentication
            base_url: Base URL for NotebookLM API
            timeout: Request timeout in seconds
        """
        self.api_key = api_key or settings.NOTEBOOKLM_API_KEY
        self.base_url = base_url or settings.NOTEBOOKLM_BASE_URL
        self.timeout = timeout

        if not self.api_key:
            logger.warning("NotebookLM API key not configured")

        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            timeout=self.timeout,
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "User-Agent": "DX-Modeler/1.0"
            }
        )

    async def close(self):
        """Close HTTP client"""
        await self.client.aclose()

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        retry=retry_if_exception_type((httpx.TimeoutException, httpx.NetworkError))
    )
    async def query(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None,
        max_results: int = 5,
        include_sources: bool = True
    ) -> Dict[str, Any]:
        """
        Query NotebookLM for relevant information

        Args:
            query: Search query string
            context: Additional context for the query
            max_results: Maximum number of results to return
            include_sources: Whether to include source references

        Returns:
            Query results with relevant documents and excerpts

        Raises:
            ExternalServiceError: If API request fails
        """
        if not self.api_key:
            raise ExternalServiceError(
                message="NotebookLM API key not configured",
                details={"service": "notebooklm"}
            )

        payload = {
            "query": query,
            "context": context or {},
            "max_results": max_results,
            "include_sources": include_sources
        }

        logger.info(
            f"NotebookLM query: {query}",
            extra={"context": context, "max_results": max_results}
        )

        try:
            response = await self.client.post("/query", json=payload)
            response.raise_for_status()

            result = response.json()
            logger.info(f"NotebookLM query successful, got {len(result.get('results', []))} results")

            return result

        except httpx.HTTPStatusError as e:
            logger.error(f"NotebookLM API error: {e.response.status_code} - {e.response.text}")
            raise ExternalServiceError(
                message=f"NotebookLM API request failed: {e.response.status_code}",
                details={
                    "status_code": e.response.status_code,
                    "response": e.response.text
                }
            )
        except httpx.RequestError as e:
            logger.error(f"NotebookLM request error: {str(e)}")
            raise ExternalServiceError(
                message="Failed to connect to NotebookLM API",
                details={"error": str(e)}
            )

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def get_document(self, document_id: str) -> Dict[str, Any]:
        """
        Get a specific document by ID

        Args:
            document_id: Document identifier

        Returns:
            Document details

        Raises:
            ExternalServiceError: If API request fails
        """
        if not self.api_key:
            raise ExternalServiceError(
                message="NotebookLM API key not configured"
            )

        logger.info(f"Fetching NotebookLM document: {document_id}")

        try:
            response = await self.client.get(f"/documents/{document_id}")
            response.raise_for_status()

            return response.json()

        except httpx.HTTPStatusError as e:
            if e.response.status_code == 404:
                raise ExternalServiceError(
                    message="Document not found",
                    details={"document_id": document_id}
                )

            logger.error(f"NotebookLM API error: {e.response.status_code}")
            raise ExternalServiceError(
                message=f"Failed to fetch document: {e.response.status_code}",
                details={"document_id": document_id}
            )
        except httpx.RequestError as e:
            logger.error(f"NotebookLM request error: {str(e)}")
            raise ExternalServiceError(
                message="Failed to connect to NotebookLM API",
                details={"error": str(e)}
            )

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def search_documents(
        self,
        query: str,
        filters: Optional[Dict[str, Any]] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        Search for documents

        Args:
            query: Search query
            filters: Optional filters (e.g., industry, topic)
            limit: Maximum number of results

        Returns:
            List of matching documents

        Raises:
            ExternalServiceError: If API request fails
        """
        if not self.api_key:
            raise ExternalServiceError(
                message="NotebookLM API key not configured"
            )

        params = {
            "q": query,
            "limit": limit
        }
        if filters:
            params.update(filters)

        logger.info(f"Searching NotebookLM documents: {query}", extra={"filters": filters})

        try:
            response = await self.client.get("/documents/search", params=params)
            response.raise_for_status()

            results = response.json()
            logger.info(f"Found {len(results.get('documents', []))} documents")

            return results.get('documents', [])

        except httpx.HTTPStatusError as e:
            logger.error(f"NotebookLM search error: {e.response.status_code}")
            raise ExternalServiceError(
                message="Document search failed",
                details={"status_code": e.response.status_code}
            )
        except httpx.RequestError as e:
            logger.error(f"NotebookLM request error: {str(e)}")
            raise ExternalServiceError(
                message="Failed to connect to NotebookLM API",
                details={"error": str(e)}
            )

    async def get_best_practices(
        self,
        industry: str,
        topic: Optional[str] = None,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Get best practices for a specific industry

        Args:
            industry: Industry name (e.g., 'manufacturing', 'finance')
            topic: Optional specific topic (e.g., 'cloud_migration')
            limit: Maximum number of results

        Returns:
            List of best practice documents
        """
        query = f"DX best practices for {industry}"
        if topic:
            query += f" {topic}"

        filters = {
            "industry": industry,
            "type": "best_practice"
        }
        if topic:
            filters["topic"] = topic

        return await self.search_documents(query, filters=filters, limit=limit)

    async def get_success_stories(
        self,
        industry: Optional[str] = None,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Get DX success stories

        Args:
            industry: Optional industry filter
            limit: Maximum number of results

        Returns:
            List of success story documents
        """
        query = "DX success stories"
        filters = {"type": "success_story"}

        if industry:
            query += f" in {industry}"
            filters["industry"] = industry

        return await self.search_documents(query, filters=filters, limit=limit)


# Global client instance (to be initialized on startup)
notebooklm_client: Optional[NotebookLMClient] = None


async def get_notebooklm_client() -> NotebookLMClient:
    """
    Get NotebookLM client instance

    Returns:
        NotebookLM client
    """
    global notebooklm_client

    if notebooklm_client is None:
        notebooklm_client = NotebookLMClient()

    return notebooklm_client


async def close_notebooklm_client():
    """Close NotebookLM client"""
    global notebooklm_client

    if notebooklm_client is not None:
        await notebooklm_client.close()
        notebooklm_client = None
