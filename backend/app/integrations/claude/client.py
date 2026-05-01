"""
Claude API Client
"""
from typing import List, Dict, Optional, Any
from anthropic import AsyncAnthropic

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import ExternalServiceError
from app.integrations.claude.cost_tracker import cost_tracker


class ClaudeClient:
    """
    Claude API Client for AI-powered assistance

    Provides interface to Claude AI for generating recommendations,
    analyzing data, and providing DX guidance.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        max_tokens: Optional[int] = None
    ):
        """
        Initialize Claude client

        Args:
            api_key: Anthropic API key
            model: Model identifier
            max_tokens: Maximum tokens for response
        """
        self.api_key = api_key or settings.CLAUDE_API_KEY
        self.model = model or settings.CLAUDE_MODEL
        self.max_tokens = max_tokens or settings.CLAUDE_MAX_TOKENS

        if not self.api_key:
            logger.warning("Claude API key not configured")

        self.client = AsyncAnthropic(api_key=self.api_key)

    async def generate_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        user_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate text completion

        Args:
            prompt: User prompt
            system_prompt: Optional system prompt
            temperature: Sampling temperature (0-1)
            max_tokens: Maximum tokens to generate
            user_id: Optional user ID for cost tracking
            metadata: Optional metadata for cost tracking

        Returns:
            Response with content and usage statistics

        Raises:
            ExternalServiceError: If API request fails
        """
        if not self.api_key:
            raise ExternalServiceError(
                message="Claude API key not configured",
                details={"service": "claude"}
            )

        messages = [{"role": "user", "content": prompt}]

        logger.info(f"Claude completion request (temp={temperature})")

        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens or self.max_tokens,
                temperature=temperature,
                system=system_prompt or "",
                messages=messages
            )

            # Extract text content
            content = ""
            if response.content and len(response.content) > 0:
                content = response.content[0].text

            result = {
                "content": content,
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens,
                    "total_tokens": response.usage.input_tokens + response.usage.output_tokens
                },
                "model": response.model,
                "stop_reason": response.stop_reason
            }

            logger.info(
                f"Claude completion successful "
                f"(tokens: {result['usage']['total_tokens']})"
            )

            # Track usage and cost
            await cost_tracker.track_usage(
                model=response.model,
                input_tokens=response.usage.input_tokens,
                output_tokens=response.usage.output_tokens,
                user_id=user_id,
                metadata=metadata
            )

            return result

        except Exception as e:
            logger.error(f"Claude API error: {str(e)}")
            raise ExternalServiceError(
                message="Claude API request failed",
                details={"error": str(e)}
            )

    async def chat(
        self,
        messages: List[Dict[str, str]],
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        user_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Multi-turn conversation

        Args:
            messages: List of message dictionaries with 'role' and 'content'
            system_prompt: Optional system prompt
            temperature: Sampling temperature
            max_tokens: Maximum tokens to generate
            user_id: Optional user ID for cost tracking
            metadata: Optional metadata for cost tracking

        Returns:
            Response with content and usage statistics

        Raises:
            ExternalServiceError: If API request fails
        """
        if not self.api_key:
            raise ExternalServiceError(
                message="Claude API key not configured"
            )

        logger.info(f"Claude chat request ({len(messages)} messages)")

        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens or self.max_tokens,
                temperature=temperature,
                system=system_prompt or "",
                messages=messages
            )

            # Extract text content
            content = ""
            if response.content and len(response.content) > 0:
                content = response.content[0].text

            result = {
                "content": content,
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens,
                    "total_tokens": response.usage.input_tokens + response.usage.output_tokens
                },
                "model": response.model,
                "stop_reason": response.stop_reason
            }

            logger.info(
                f"Claude chat successful "
                f"(tokens: {result['usage']['total_tokens']})"
            )

            # Track usage and cost
            await cost_tracker.track_usage(
                model=response.model,
                input_tokens=response.usage.input_tokens,
                output_tokens=response.usage.output_tokens,
                user_id=user_id,
                metadata=metadata
            )

            return result

        except Exception as e:
            logger.error(f"Claude API error: {str(e)}")
            raise ExternalServiceError(
                message="Claude API request failed",
                details={"error": str(e)}
            )

    async def generate_json(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.5,
        user_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate structured JSON response

        Args:
            prompt: User prompt requesting JSON
            system_prompt: Optional system prompt
            temperature: Sampling temperature (lower for structured output)
            user_id: Optional user ID for cost tracking
            metadata: Optional metadata for cost tracking

        Returns:
            Parsed JSON response with usage statistics

        Raises:
            ExternalServiceError: If API request fails
        """
        import json

        # Add JSON formatting instruction
        json_prompt = f"{prompt}\n\nPlease respond with valid JSON only."

        response = await self.generate_completion(
            prompt=json_prompt,
            system_prompt=system_prompt,
            temperature=temperature,
            user_id=user_id,
            metadata=metadata
        )

        try:
            # Parse JSON from content
            content = response["content"]
            # Try to extract JSON if wrapped in markdown code blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()

            parsed_data = json.loads(content)

            return {
                "data": parsed_data,
                "usage": response["usage"],
                "model": response["model"]
            }

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON from Claude response: {str(e)}")
            raise ExternalServiceError(
                message="Failed to parse JSON response",
                details={"error": str(e), "content": response["content"][:500]}
            )


# Global client instance
claude_client: Optional[ClaudeClient] = None


async def get_claude_client() -> ClaudeClient:
    """
    Get Claude client instance

    Returns:
        Claude client
    """
    global claude_client

    if claude_client is None:
        claude_client = ClaudeClient()

    return claude_client
