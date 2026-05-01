"""
MVP Integration Test - End-to-End Flow

Tests the complete DX Modeler MVP workflow:
1. User creates organization
2. Generate DX strategy with AI
3. Create OKR from strategy with AI
4. Query knowledge base
5. Track AI usage/costs
"""
import pytest
from httpx import AsyncClient
from unittest.mock import AsyncMock, patch

from app.domain.entities.user import User
from app.domain.entities.organization import Organization


@pytest.mark.asyncio
class TestMVPFlow:
    """Test complete MVP user journey"""

    @pytest.fixture
    async def test_user(self, test_db):
        """Create test user"""
        user = User(
            email="mvp_test@example.com",
            full_name="MVP Test User",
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
            name="Test DX Organization",
            description="Organization for DX transformation",
            industry="Financial Services",
            size="Large",
            created_by=test_user.id
        )
        test_db.add(org)
        await test_db.commit()
        await test_db.refresh(org)
        return org

    @pytest.fixture
    async def auth_headers(self, test_user):
        """Create authentication headers"""
        return {"Authorization": "Bearer test_token"}

    async def test_complete_dx_modeling_workflow(
        self,
        client: AsyncClient,
        test_db,
        test_organization,
        test_user,
        auth_headers
    ):
        """
        Test complete DX modeling workflow

        1. Create organization ✓ (from fixture)
        2. Generate AI strategy
        3. Create strategy from AI output
        4. Generate OKR from strategy objective
        5. Create OKR
        6. Query best practices
        7. Check AI usage costs
        """

        # Step 2: Generate AI strategy
        with patch('app.integrations.claude.client.ClaudeClient') as mock_claude:
            # Mock Claude response for strategy generation
            mock_instance = AsyncMock()
            mock_instance.generate_json = AsyncMock(return_value={
                "data": {
                    "vision": "Become a digital-first financial services leader",
                    "mission": "Transform customer experience through technology",
                    "strategic_objectives": [
                        "Digitize 80% of customer touchpoints",
                        "Modernize core banking systems",
                        "Build data analytics capabilities"
                    ],
                    "roadmap": {
                        "phases": [
                            {
                                "name": "Foundation",
                                "duration": "6 months",
                                "objectives": ["Infrastructure setup", "Team building"],
                                "key_deliverables": ["Cloud platform", "DevOps pipeline"]
                            }
                        ]
                    },
                    "success_metrics": [
                        "Customer satisfaction > 90%",
                        "Digital channel usage > 75%"
                    ],
                    "risks": [
                        {"type": "Technical", "description": "Legacy system complexity"}
                    ]
                },
                "usage": {
                    "input_tokens": 500,
                    "output_tokens": 1200,
                    "total_tokens": 1700
                },
                "model": "claude-sonnet-4-5-20250929"
            })
            mock_claude.return_value = mock_instance

            strategy_gen_request = {
                "industry": "Financial Services",
                "size": "Large",
                "maturity_level": "Developing",
                "objectives": "Modernize customer experience and operations",
                "constraints": "Legacy systems, regulatory requirements"
            }

            strategy_gen_response = await client.post(
                "/api/v1/ai/generate/strategy",
                json=strategy_gen_request,
                headers=auth_headers
            )

            assert strategy_gen_response.status_code == 200
            strategy_data = strategy_gen_response.json()
            assert "strategy" in strategy_data
            assert strategy_data["strategy"]["vision"]

        # Step 3: Create strategy from AI output
        create_strategy_request = {
            "organization_id": str(test_organization.id),
            "name": "Digital Transformation 2024",
            "vision": strategy_data["strategy"]["vision"],
            "mission": strategy_data["strategy"]["mission"],
            "maturity_level": "developing",
            "roadmap": strategy_data["strategy"]["roadmap"],
            "start_date": "2024-01-01",
            "end_date": "2024-12-31"
        }

        create_strategy_response = await client.post(
            "/api/v1/strategies",
            json=create_strategy_request,
            headers=auth_headers
        )

        assert create_strategy_response.status_code == 201
        created_strategy = create_strategy_response.json()
        strategy_id = created_strategy["id"]

        # Step 4: Generate OKR from strategy objective
        with patch('app.integrations.claude.client.ClaudeClient') as mock_claude:
            mock_instance = AsyncMock()
            mock_instance.generate_json = AsyncMock(return_value={
                "data": {
                    "objective": "Digitize 80% of customer touchpoints by Q4 2024",
                    "key_results": [
                        {
                            "description": "Launch mobile banking app",
                            "metric_name": "App adoption rate",
                            "baseline_value": 0,
                            "target_value": 60,
                            "unit": "percentage",
                            "measurement_method": "Active users / Total customers"
                        },
                        {
                            "description": "Migrate customers to digital channels",
                            "metric_name": "Digital transaction ratio",
                            "baseline_value": 40,
                            "target_value": 80,
                            "unit": "percentage",
                            "measurement_method": "Digital txns / Total txns"
                        }
                    ]
                },
                "usage": {
                    "input_tokens": 400,
                    "output_tokens": 800,
                    "total_tokens": 1200
                },
                "model": "claude-sonnet-4-5-20250929"
            })
            mock_claude.return_value = mock_instance

            okr_gen_request = {
                "strategic_objective": "Digitize 80% of customer touchpoints",
                "industry": "Financial Services",
                "timeframe": "Q1-Q4 2024",
                "current_performance": "40% digital channel usage"
            }

            okr_gen_response = await client.post(
                "/api/v1/ai/generate/okr",
                json=okr_gen_request,
                headers=auth_headers
            )

            assert okr_gen_response.status_code == 200
            okr_data = okr_gen_response.json()
            assert "okr" in okr_data
            assert okr_data["okr"]["objective"]
            assert len(okr_data["okr"]["key_results"]) >= 2

        # Step 5: Create OKR
        create_okr_request = {
            "strategy_id": strategy_id,
            "objective": okr_data["okr"]["objective"],
            "description": "Digital transformation key objective",
            "quarter": "2024-Q4",
            "year": 2024,
            "key_results": [
                {
                    "description": kr["description"],
                    "metric_name": kr["metric_name"],
                    "baseline_value": kr["baseline_value"],
                    "target_value": kr["target_value"],
                    "unit": kr.get("unit", "units")
                }
                for kr in okr_data["okr"]["key_results"]
            ]
        }

        create_okr_response = await client.post(
            "/api/v1/okrs",
            json=create_okr_request,
            headers=auth_headers
        )

        assert create_okr_response.status_code == 201
        created_okr = create_okr_response.json()
        assert created_okr["objective"] == okr_data["okr"]["objective"]
        assert len(created_okr["key_results"]) == len(okr_data["okr"]["key_results"])

        # Step 6: Query best practices
        with patch('app.integrations.notebooklm.client.NotebookLMClient') as mock_nlm:
            with patch('app.integrations.claude.client.ClaudeClient') as mock_claude:
                # Mock NotebookLM response
                mock_nlm_instance = AsyncMock()
                mock_nlm_instance.get_best_practices = AsyncMock(return_value=[
                    {
                        "id": "bp1",
                        "title": "Mobile Banking Best Practices",
                        "summary": "Key practices for mobile banking apps",
                        "url": "https://example.com/bp1"
                    }
                ])
                mock_nlm.return_value = mock_nlm_instance

                # Mock Claude response
                mock_claude_instance = AsyncMock()
                mock_claude_instance.generate_completion = AsyncMock(return_value={
                    "content": "Top 5 Best Practices for Mobile Banking:\n1. Security-first design\n2. Simple UX\n3. Offline capabilities\n4. Biometric authentication\n5. Real-time notifications",
                    "usage": {
                        "input_tokens": 600,
                        "output_tokens": 400,
                        "total_tokens": 1000
                    },
                    "model": "claude-sonnet-4-5-20250929",
                    "stop_reason": "end_turn"
                })
                mock_claude.return_value = mock_claude_instance

                best_practices_request = {
                    "topic": "mobile banking",
                    "industry": "Financial Services",
                    "size": "Large",
                    "challenges": "Legacy integration, security, user adoption"
                }

                best_practices_response = await client.post(
                    "/api/v1/ai/best-practices",
                    json=best_practices_request,
                    headers=auth_headers
                )

                assert best_practices_response.status_code == 200
                bp_data = best_practices_response.json()
                assert "best_practices" in bp_data
                assert len(bp_data.get("sources", [])) > 0

        # Step 7: Check AI usage costs
        with patch('app.integrations.claude.cost_tracker.cost_tracker') as mock_tracker:
            mock_tracker.get_daily_usage = AsyncMock(return_value={
                "input_tokens": 1500,
                "output_tokens": 2400,
                "total_tokens": 3900,
                "request_count": 3,
                "cost_usd": 0.0405,
                "date": "2024-05-01"
            })

            usage_response = await client.get(
                "/api/v1/ai/usage/daily",
                headers=auth_headers
            )

            assert usage_response.status_code == 200
            usage_data = usage_response.json()
            assert usage_data["total_tokens"] > 0
            assert usage_data["cost_usd"] > 0
            assert usage_data["request_count"] > 0

    async def test_ai_query_with_knowledge_base(
        self,
        client: AsyncClient,
        auth_headers
    ):
        """Test AI query with NotebookLM knowledge retrieval"""

        with patch('app.integrations.notebooklm.adapter.NotebookLMAdapter') as mock_adapter:
            with patch('app.integrations.claude.client.ClaudeClient') as mock_claude:
                # Mock NotebookLM query
                mock_adapter_instance = AsyncMock()
                mock_adapter_instance.query = AsyncMock(return_value={
                    "documents": [
                        {
                            "id": "doc1",
                            "title": "DX Success Story: Banking",
                            "content": "Company X transformed their banking operations...",
                            "relevance_score": 0.95
                        }
                    ]
                })
                mock_adapter.return_value = mock_adapter_instance

                # Mock Claude completion
                mock_claude_instance = AsyncMock()
                mock_claude_instance.generate_completion = AsyncMock(return_value={
                    "content": "Based on successful case studies, here are key recommendations...",
                    "usage": {
                        "input_tokens": 800,
                        "output_tokens": 600,
                        "total_tokens": 1400
                    },
                    "model": "claude-sonnet-4-5-20250929",
                    "stop_reason": "end_turn"
                })
                mock_claude.return_value = mock_claude_instance

                query_request = {
                    "query": "How to successfully transform banking operations?",
                    "context": {"industry": "Financial Services"},
                    "use_knowledge_base": True
                }

                query_response = await client.post(
                    "/api/v1/ai/query",
                    json=query_request,
                    headers=auth_headers
                )

                assert query_response.status_code == 200
                data = query_response.json()
                assert "response" in data
                assert len(data.get("sources", [])) > 0
                assert data["usage"]["total_tokens"] > 0
