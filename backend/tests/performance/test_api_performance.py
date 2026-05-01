"""
Performance Tests

Tests API response times and throughput under load.
"""
import pytest
import asyncio
import time
from httpx import AsyncClient
from typing import List


@pytest.mark.asyncio
@pytest.mark.performance
class TestAPIPerformance:
    """API performance tests"""

    async def test_strategy_list_performance(self, client: AsyncClient, auth_headers):
        """Test strategy list endpoint performance"""
        start_time = time.time()

        response = await client.get(
            "/api/v1/strategies?limit=100",
            headers=auth_headers
        )

        elapsed = time.time() - start_time

        assert response.status_code == 200
        assert elapsed < 1.0, f"Strategy list took {elapsed:.2f}s, expected < 1.0s"

    async def test_okr_list_performance(self, client: AsyncClient, auth_headers):
        """Test OKR list endpoint performance"""
        start_time = time.time()

        response = await client.get(
            "/api/v1/okrs?limit=100",
            headers=auth_headers
        )

        elapsed = time.time() - start_time

        assert response.status_code == 200
        assert elapsed < 1.0, f"OKR list took {elapsed:.2f}s, expected < 1.0s"

    async def test_concurrent_requests(self, client: AsyncClient, auth_headers):
        """Test handling concurrent requests"""
        num_requests = 10

        async def make_request():
            return await client.get(
                "/api/v1/strategies",
                headers=auth_headers
            )

        start_time = time.time()

        # Make concurrent requests
        tasks = [make_request() for _ in range(num_requests)]
        responses = await asyncio.gather(*tasks)

        elapsed = time.time() - start_time

        # All requests should succeed
        assert all(r.status_code == 200 for r in responses)

        # Should complete within reasonable time
        avg_time = elapsed / num_requests
        assert avg_time < 0.5, f"Average request time {avg_time:.2f}s, expected < 0.5s"

    async def test_health_check_performance(self, client: AsyncClient):
        """Test health check endpoint performance"""
        start_time = time.time()

        response = await client.get("/health")

        elapsed = time.time() - start_time

        assert response.status_code == 200
        assert elapsed < 0.1, f"Health check took {elapsed:.2f}s, expected < 0.1s"

    async def test_database_query_performance(self, client: AsyncClient, auth_headers, test_db):
        """Test database query performance with pagination"""
        # This would test actual database performance
        # For now, we test the API endpoint

        start_time = time.time()

        response = await client.get(
            "/api/v1/strategies?skip=0&limit=50",
            headers=auth_headers
        )

        elapsed = time.time() - start_time

        assert response.status_code == 200
        assert elapsed < 0.5, f"Paginated query took {elapsed:.2f}s, expected < 0.5s"
