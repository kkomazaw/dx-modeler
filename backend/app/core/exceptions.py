"""
Custom exceptions
"""
from typing import Any, Optional


class DXModelerException(Exception):
    """Base exception for DX-Modeler"""

    def __init__(
        self,
        message: str,
        status_code: int = 500,
        details: Optional[Any] = None
    ):
        self.message = message
        self.status_code = status_code
        self.details = details
        super().__init__(self.message)


class NotFoundError(DXModelerException):
    """Resource not found"""

    def __init__(self, message: str = "Resource not found", details: Optional[Any] = None):
        super().__init__(message, status_code=404, details=details)


class ValidationError(DXModelerException):
    """Validation error"""

    def __init__(self, message: str = "Validation failed", details: Optional[Any] = None):
        super().__init__(message, status_code=422, details=details)


class AuthenticationError(DXModelerException):
    """Authentication error"""

    def __init__(self, message: str = "Authentication failed", details: Optional[Any] = None):
        super().__init__(message, status_code=401, details=details)


class AuthorizationError(DXModelerException):
    """Authorization error"""

    def __init__(self, message: str = "Not authorized", details: Optional[Any] = None):
        super().__init__(message, status_code=403, details=details)


class ExternalServiceError(DXModelerException):
    """External service error"""

    def __init__(
        self,
        message: str = "External service error",
        details: Optional[Any] = None
    ):
        super().__init__(message, status_code=502, details=details)
