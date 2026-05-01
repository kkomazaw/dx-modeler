"""
Unit tests for NotebookLM Client
"""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
import httpx

from app.integrations.notebooklm.client import NotebookLMClient
from app.core.exceptions import ExternalServiceError


@pytest.fixture
def notebooklm_client():
    """Create NotebookLM client for testing"""
    return NotebookLMClient(
        api_key="test_api_key",
        base_url="https://test.notebooklm.com",
        timeout=10.0
    )


@pytest.mark.asyncio
class TestNotebookLMClient:
    """Test NotebookLM Client"""

    async def test_init(self, notebooklm_client):
        """Test client initialization"""
        assert notebooklm_client.api_key == "test_api_key"
        assert notebooklm_client.base_url == "https://test.notebooklm.com"
        assert notebooklm_client.timeout == 10.0
        assert notebooklm_client.client is not None

    async def test_query_success(self, notebooklm_client):
        """Test successful query"""
        mock_response = MagicMock()
        mock_response.json.return_value = {
            "results": [
                {"id": "1", "content": "Test result 1"},
                {"id": "2", "content": "Test result 2"}
            ]
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(notebooklm_client.client, 'post', new_callable=AsyncMock) as mock_post:
            mock_post.return_value = mock_response

            result = await notebooklm_client.query(
                query="test query",
                context={"industry": "finance"},
                max_results=5
            )

            assert "results" in result
            assert len(result["results"]) == 2
            mock_post.assert_called_once()

    async def test_query_without_api_key(self):
        """Test query without API key raises error"""
        client = NotebookLMClient(api_key="", base_url="https://test.com")

        with pytest.raises(ExternalServiceError) as exc_info:
            await client.query("test query")

        assert "API key not configured" in str(exc_info.value)

    async def test_query_http_error(self, notebooklm_client):
        """Test query with HTTP error"""
        mock_response = MagicMock()
        mock_response.status_code = 500
        mock_response.text = "Internal Server Error"

        with patch.object(notebooklm_client.client, 'post', new_callable=AsyncMock) as mock_post:
            mock_post.return_value = mock_response
            mock_response.raise_for_status.side_effect = httpx.HTTPStatusError(
                "Error",
                request=MagicMock(),
                response=mock_response
            )

            with pytest.raises(ExternalServiceError) as exc_info:
                await client.query("test query")

            assert "failed" in str(exc_info.value).lower()

    async def test_get_document_success(self, notebooklm_client):
        """Test successful document retrieval"""
        mock_response = MagicMock()
        mock_response.json.return_value = {
            "id": "doc123",
            "title": "Test Document",
            "content": "Document content"
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(notebooklm_client.client, 'get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_response

            result = await notebooklm_client.get_document("doc123")

            assert result["id"] == "doc123"
            assert result["title"] == "Test Document"
            mock_get.assert_called_once()

    async def test_get_document_not_found(self, notebooklm_client):
        """Test document not found"""
        mock_response = MagicMock()
        mock_response.status_code = 404

        with patch.object(notebooklm_client.client, 'get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_response
            mock_response.raise_for_status.side_effect = httpx.HTTPStatusError(
                "Not Found",
                request=MagicMock(),
                response=mock_response
            )

            with pytest.raises(ExternalServiceError) as exc_info:
                await notebooklm_client.get_document("nonexistent")

            assert "not found" in str(exc_info.value).lower()

    async def test_search_documents_success(self, notebooklm_client):
        """Test successful document search"""
        mock_response = MagicMock()
        mock_response.json.return_value = {
            "documents": [
                {"id": "1", "title": "Doc 1"},
                {"id": "2", "title": "Doc 2"}
            ]
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(notebooklm_client.client, 'get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_response

            results = await notebooklm_client.search_documents(
                query="DX transformation",
                filters={"industry": "finance"},
                limit=10
            )

            assert len(results) == 2
            mock_get.assert_called_once()

    async def test_get_best_practices(self, notebooklm_client):
        """Test getting best practices"""
        mock_response = MagicMock()
        mock_response.json.return_value = {
            "documents": [
                {"id": "bp1", "title": "Best Practice 1"}
            ]
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(notebooklm_client.client, 'get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_response

            results = await notebooklm_client.get_best_practices(
                industry="finance",
                topic="cloud_migration"
            )

            assert len(results) == 1
            assert results[0]["id"] == "bp1"

    async def test_get_success_stories(self, notebooklm_client):
        """Test getting success stories"""
        mock_response = MagicMock()
        mock_response.json.return_value = {
            "documents": [
                {"id": "ss1", "title": "Success Story 1"}
            ]
        }
        mock_response.raise_for_status = MagicMock()

        with patch.object(notebooklm_client.client, 'get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_response

            results = await notebooklm_client.get_success_stories(
                industry="manufacturing",
                limit=5
            )

            assert len(results) == 1
            assert results[0]["id"] == "ss1"

    async def test_close(self, notebooklm_client):
        """Test client close"""
        with patch.object(notebooklm_client.client, 'aclose', new_callable=AsyncMock) as mock_close:
            await notebooklm_client.close()
            mock_close.assert_called_once()
