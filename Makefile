.PHONY: help setup up down restart logs clean build test

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(BLUE)DX-Modeler - Podman Commands$(NC)"
	@echo ""
	@echo "$(GREEN)Available targets:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'

setup: ## Initial setup (create .env file)
	@echo "$(BLUE)Setting up environment...$(NC)"
	@if [ ! -f backend/.env ]; then \
		cp backend/.env.example backend/.env; \
		echo "$(GREEN)Created backend/.env file. Please edit it with your API keys.$(NC)"; \
	else \
		echo "$(YELLOW)backend/.env already exists.$(NC)"; \
	fi

up: ## Start all services
	@echo "$(BLUE)Starting services with Podman Compose...$(NC)"
	podman-compose up -d
	@echo "$(GREEN)Services started!$(NC)"
	@echo "API: http://localhost:8000"
	@echo "API Docs: http://localhost:8000/docs"
	@echo "Frontend: http://localhost:3000"

down: ## Stop all services
	@echo "$(BLUE)Stopping services...$(NC)"
	podman-compose down
	@echo "$(GREEN)Services stopped.$(NC)"

restart: down up ## Restart all services

logs: ## Show logs from all services
	podman-compose logs -f

logs-api: ## Show API logs
	podman-compose logs -f api

logs-db: ## Show database logs
	podman-compose logs -f db

logs-frontend: ## Show frontend logs
	podman-compose logs -f frontend

build: ## Build all containers
	@echo "$(BLUE)Building containers...$(NC)"
	podman-compose build
	@echo "$(GREEN)Build complete!$(NC)"

rebuild: ## Rebuild all containers (no cache)
	@echo "$(BLUE)Rebuilding containers (no cache)...$(NC)"
	podman-compose build --no-cache
	@echo "$(GREEN)Rebuild complete!$(NC)"

clean: ## Clean up containers, volumes, and images
	@echo "$(RED)Cleaning up...$(NC)"
	podman-compose down -v
	podman image prune -f
	@echo "$(GREEN)Cleanup complete!$(NC)"

shell-api: ## Open shell in API container
	podman exec -it dx-modeler-api /bin/sh

shell-db: ## Open PostgreSQL shell
	podman exec -it dx-modeler-db psql -U dxuser -d dxmodeler

shell-frontend: ## Open shell in frontend container
	podman exec -it dx-modeler-frontend /bin/sh

ps: ## Show running containers
	podman-compose ps

stats: ## Show container stats
	podman stats

# Backend specific commands
backend-test: ## Run backend tests
	podman exec -it dx-modeler-api pytest

backend-lint: ## Run backend linting
	podman exec -it dx-modeler-api flake8 app/

backend-format: ## Format backend code
	podman exec -it dx-modeler-api black app/

# Frontend specific commands
frontend-test: ## Run frontend tests
	podman exec -it dx-modeler-frontend npm test

frontend-lint: ## Run frontend linting
	podman exec -it dx-modeler-frontend npm run lint

frontend-build: ## Build frontend for production
	podman exec -it dx-modeler-frontend npm run build

# Database commands
db-migrate: ## Run database migrations
	podman exec -it dx-modeler-api alembic upgrade head

db-rollback: ## Rollback last database migration
	podman exec -it dx-modeler-api alembic downgrade -1

db-reset: ## Reset database (WARNING: deletes all data)
	@echo "$(RED)WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		podman-compose down -v; \
		podman-compose up -d db redis; \
		sleep 5; \
		podman-compose up -d api; \
	fi

# Generate Kubernetes YAML
generate-k8s: ## Generate Kubernetes YAML from Podman pod
	@echo "$(BLUE)Generating Kubernetes YAML...$(NC)"
	@mkdir -p k8s/generated
	podman generate kube dx-modeler-api > k8s/generated/api.yaml
	podman generate kube dx-modeler-db > k8s/generated/db.yaml
	podman generate kube dx-modeler-redis > k8s/generated/redis.yaml
	podman generate kube dx-modeler-frontend > k8s/generated/frontend.yaml
	@echo "$(GREEN)Kubernetes YAML generated in k8s/generated/$(NC)"

# Systemd integration (for Podman quadlet)
generate-systemd: ## Generate systemd unit files
	@echo "$(BLUE)Generating systemd unit files...$(NC)"
	@mkdir -p systemd
	podman generate systemd --new --files --name dx-modeler-api
	podman generate systemd --new --files --name dx-modeler-db
	podman generate systemd --new --files --name dx-modeler-redis
	podman generate systemd --new --files --name dx-modeler-frontend
	@echo "$(GREEN)Systemd unit files generated.$(NC)"
	@echo "To install: sudo cp *.service /etc/systemd/system/"
	@echo "Then: sudo systemctl daemon-reload && sudo systemctl enable --now container-*.service"

# Health checks
health: ## Check health of all services
	@echo "$(BLUE)Checking service health...$(NC)"
	@curl -sf http://localhost:8000/health && echo "$(GREEN)✓ API is healthy$(NC)" || echo "$(RED)✗ API is unhealthy$(NC)"
	@curl -sf http://localhost:3000 && echo "$(GREEN)✓ Frontend is healthy$(NC)" || echo "$(RED)✗ Frontend is unhealthy$(NC)"

# Development helpers
dev: setup up ## Setup and start development environment
	@echo "$(GREEN)Development environment is ready!$(NC)"
	@echo "$(YELLOW)Don't forget to edit backend/.env with your API keys.$(NC)"

prod-build: ## Build production images
	@echo "$(BLUE)Building production images...$(NC)"
	podman build -t dx-modeler-api:latest ./backend
	podman build -t dx-modeler-frontend:latest ./frontend
	@echo "$(GREEN)Production images built!$(NC)"

# Install podman-compose if not available
install-podman-compose: ## Install podman-compose
	@echo "$(BLUE)Installing podman-compose...$(NC)"
	pip3 install --user podman-compose
	@echo "$(GREEN)podman-compose installed!$(NC)"
