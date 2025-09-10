.PHONY: up down logs clean seed backend frontend

up:
	docker-compose -f infra/docker-compose.yml up -d

down:
	docker-compose -f infra/docker-compose.yml down

logs:
	docker-compose -f infra/docker-compose.yml logs -f

clean:
	docker-compose -f infra/docker-compose.yml down -v
	docker system prune -f

seed:
	docker-compose -f infra/docker-compose.yml exec api python -m app.scripts.seed_data

backend:
	docker-compose -f infra/docker-compose.yml exec api bash

frontend:
	docker-compose -f infra/docker-compose.yml exec web bash

test:
	docker-compose -f infra/docker-compose.yml exec api python -m pytest

migrate:
	docker-compose -f infra/docker-compose.yml exec api alembic upgrade head

generate-migration:
	docker-compose -f infra/docker-compose.yml exec api alembic revision --autogenerate -m "$(msg)"