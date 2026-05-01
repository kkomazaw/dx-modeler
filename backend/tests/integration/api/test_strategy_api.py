"""
Integration tests for Strategy API
"""
import pytest
from httpx import AsyncClient
from uuid import uuid4

from app.domain.entities.organization import Organization
from app.domain.entities.user import User
from app.domain.entities.digital_strategy import DigitalStrategy


@pytest.mark.asyncio
class TestStrategyAPI:
    """Test Strategy API endpoints"""

    @pytest.fixture
    async def test_user(self, test_db):
        """Create test user"""
        user = User(
            email="test@example.com",
            full_name="Test User",
            hashed_password="hashed_password"
        )
        test_db.add(user)
        await test_db.commit()
        await test_db.refresh(user)
        return user

    @pytest.fixture
    async def test_organization(self, test_db, test_user):
        """Create test organization"""
        org = Organization(
            name="Test Organization",
            description="Test Description",
            created_by=test_user.id
        )
        test_db.add(org)
        await test_db.commit()
        await test_db.refresh(org)
        return org

    @pytest.fixture
    async def auth_headers(self, test_user):
        """Create authentication headers"""
        # In a real scenario, you'd generate a proper JWT token
        # For testing, we'll use a mock token
        return {"Authorization": "Bearer test_token"}

    async def test_create_strategy(self, client: AsyncClient, test_organization, auth_headers):
        """Test creating a strategy"""
        strategy_data = {
            "organization_id": str(test_organization.id),
            "name": "Test Strategy",
            "vision": "Our vision for digital transformation",
            "mission": "Our mission to achieve excellence",
            "maturity_level": "developing",
            "start_date": "2024-01-01",
            "end_date": "2024-12-31"
        }

        response = await client.post(
            "/api/v1/strategies",
            json=strategy_data,
            headers=auth_headers
        )

        assert response.status_code == 201
        data = response.json()
        assert data["name"] == strategy_data["name"]
        assert data["vision"] == strategy_data["vision"]
        assert "id" in data

    async def test_create_strategy_validation_error(self, client: AsyncClient, test_organization, auth_headers):
        """Test strategy creation with invalid data"""
        strategy_data = {
            "organization_id": str(test_organization.id),
            "name": "",  # Invalid: empty name
            "vision": "Short"  # Invalid: too short (min 10 chars)
        }

        response = await client.post(
            "/api/v1/strategies",
            json=strategy_data,
            headers=auth_headers
        )

        assert response.status_code == 422  # Validation error

    async def test_list_strategies(self, client: AsyncClient, test_db, test_organization, test_user, auth_headers):
        """Test listing strategies"""
        # Create test strategies
        for i in range(3):
            strategy = DigitalStrategy(
                organization_id=test_organization.id,
                name=f"Strategy {i}",
                vision=f"Vision for strategy {i}",
                status="active",
                year=2024,
                created_by=test_user.id
            )
            test_db.add(strategy)

        await test_db.commit()

        response = await client.get(
            "/api/v1/strategies",
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    async def test_list_strategies_with_filters(self, client: AsyncClient, test_db, test_organization, test_user, auth_headers):
        """Test listing strategies with filters"""
        # Create strategies with different statuses
        for status in ["draft", "active", "archived"]:
            strategy = DigitalStrategy(
                organization_id=test_organization.id,
                name=f"Strategy {status}",
                vision=f"Vision for {status} strategy",
                status=status,
                year=2024,
                created_by=test_user.id
            )
            test_db.add(strategy)

        await test_db.commit()

        # Filter by status
        response = await client.get(
            "/api/v1/strategies?status=active",
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["status"] == "active"

    async def test_get_strategy(self, client: AsyncClient, test_db, test_organization, test_user, auth_headers):
        """Test getting a single strategy"""
        strategy = DigitalStrategy(
            organization_id=test_organization.id,
            name="Test Strategy",
            vision="Test Vision",
            status="active",
            year=2024,
            created_by=test_user.id
        )
        test_db.add(strategy)
        await test_db.commit()
        await test_db.refresh(strategy)

        response = await client.get(
            f"/api/v1/strategies/{strategy.id}",
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert data["id"] == str(strategy.id)
        assert data["name"] == strategy.name

    async def test_get_strategy_not_found(self, client: AsyncClient, auth_headers):
        """Test getting non-existent strategy"""
        non_existent_id = uuid4()

        response = await client.get(
            f"/api/v1/strategies/{non_existent_id}",
            headers=auth_headers
        )

        assert response.status_code == 404

    async def test_update_strategy(self, client: AsyncClient, test_db, test_organization, test_user, auth_headers):
        """Test updating a strategy"""
        strategy = DigitalStrategy(
            organization_id=test_organization.id,
            name="Original Name",
            vision="Original Vision",
            status="draft",
            year=2024,
            created_by=test_user.id
        )
        test_db.add(strategy)
        await test_db.commit()
        await test_db.refresh(strategy)

        update_data = {
            "name": "Updated Name",
            "status": "active"
        }

        response = await client.put(
            f"/api/v1/strategies/{strategy.id}",
            json=update_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Updated Name"
        assert data["status"] == "active"
        assert data["vision"] == "Original Vision"  # Unchanged

    async def test_delete_strategy(self, client: AsyncClient, test_db, test_organization, test_user, auth_headers):
        """Test deleting a strategy"""
        strategy = DigitalStrategy(
            organization_id=test_organization.id,
            name="To Delete",
            vision="Will be deleted",
            status="draft",
            year=2024,
            created_by=test_user.id
        )
        test_db.add(strategy)
        await test_db.commit()
        await test_db.refresh(strategy)

        response = await client.delete(
            f"/api/v1/strategies/{strategy.id}",
            headers=auth_headers
        )

        assert response.status_code == 204

        # Verify deletion
        get_response = await client.get(
            f"/api/v1/strategies/{strategy.id}",
            headers=auth_headers
        )
        assert get_response.status_code == 404
