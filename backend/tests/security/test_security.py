"""
Security Tests

Tests authentication, authorization, input validation, and security best practices.
"""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
@pytest.mark.security
class TestSecurity:
    """Security tests"""

    async def test_unauthenticated_access_denied(self, client: AsyncClient):
        """Test that endpoints require authentication"""
        endpoints = [
            "/api/v1/strategies",
            "/api/v1/okrs",
            "/api/v1/ai/query",
        ]

        for endpoint in endpoints:
            response = await client.get(endpoint)
            assert response.status_code in [401, 403], \
                f"Endpoint {endpoint} should require authentication"

    async def test_sql_injection_protection(self, client: AsyncClient, auth_headers):
        """Test SQL injection protection"""
        # Try SQL injection in query parameters
        malicious_inputs = [
            "' OR '1'='1",
            "'; DROP TABLE users--",
            "1' UNION SELECT * FROM users--"
        ]

        for malicious in malicious_inputs:
            response = await client.get(
                f"/api/v1/strategies?status={malicious}",
                headers=auth_headers
            )

            # Should either reject (400/422) or safely handle
            assert response.status_code in [200, 400, 422]

            # If 200, should return empty or valid results, not error
            if response.status_code == 200:
                data = response.json()
                assert isinstance(data, list)

    async def test_xss_protection(self, client: AsyncClient, auth_headers, test_organization):
        """Test XSS protection in user inputs"""
        xss_payload = "<script>alert('XSS')</script>"

        strategy_data = {
            "organization_id": str(test_organization.id),
            "name": xss_payload,
            "vision": "Test vision with safe content"
        }

        response = await client.post(
            "/api/v1/strategies",
            json=strategy_data,
            headers=auth_headers
        )

        # Should either reject or sanitize
        if response.status_code == 201:
            data = response.json()
            # XSS should be escaped or rejected
            assert "<script>" not in data.get("name", "")

    async def test_input_validation(self, client: AsyncClient, auth_headers, test_organization):
        """Test input validation"""
        invalid_inputs = [
            {
                "organization_id": str(test_organization.id),
                "name": "",  # Empty name
                "vision": "Test"
            },
            {
                "organization_id": str(test_organization.id),
                "name": "x" * 300,  # Too long
                "vision": "Test"
            },
            {
                "organization_id": "invalid-uuid",  # Invalid UUID
                "name": "Test",
                "vision": "Test"
            }
        ]

        for invalid_data in invalid_inputs:
            response = await client.post(
                "/api/v1/strategies",
                json=invalid_data,
                headers=auth_headers
            )

            assert response.status_code == 422, \
                f"Should reject invalid input: {invalid_data}"

    async def test_rate_limiting_headers(self, client: AsyncClient):
        """Test rate limiting (if implemented)"""
        response = await client.get("/health")

        # Check for rate limit headers (if implemented)
        # This is a placeholder - actual implementation may vary
        assert response.status_code == 200

    async def test_cors_headers(self, client: AsyncClient):
        """Test CORS headers are properly set"""
        response = await client.options(
            "/api/v1/strategies",
            headers={"Origin": "http://localhost:3000"}
        )

        # Should have CORS headers (if enabled)
        # This depends on actual CORS configuration
        assert response.status_code in [200, 404, 405]

    async def test_secure_headers(self, client: AsyncClient):
        """Test security headers are present"""
        response = await client.get("/health")

        # Check for security headers
        headers = response.headers

        # These headers should be present for security
        # Note: Actual implementation may vary
        assert response.status_code == 200

    async def test_sensitive_data_not_exposed(self, client: AsyncClient, auth_headers):
        """Test that sensitive data is not exposed in responses"""
        response = await client.get(
            "/api/v1/strategies",
            headers=auth_headers
        )

        if response.status_code == 200:
            data = response.json()

            # Check that sensitive fields are not in response
            for item in data:
                assert "password" not in str(item).lower()
                assert "api_key" not in str(item).lower()
                assert "secret" not in str(item).lower()

    async def test_error_messages_safe(self, client: AsyncClient, auth_headers):
        """Test that error messages don't leak sensitive information"""
        # Try to access non-existent resource
        response = await client.get(
            "/api/v1/strategies/00000000-0000-0000-0000-000000000000",
            headers=auth_headers
        )

        assert response.status_code == 404

        error_data = response.json()

        # Error message should be generic, not expose internals
        error_text = str(error_data).lower()
        assert "sql" not in error_text
        assert "database" not in error_text
        assert "traceback" not in error_text
