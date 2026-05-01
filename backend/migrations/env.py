"""Alembic Environment Configuration"""
from logging.config import fileConfig
from sqlalchemy import pool

from alembic import context

# Import app configuration
import sys
from pathlib import Path

# Add app directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.core.config import settings

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Set the SQLAlchemy URL from settings
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL.replace("+asyncpg", ""))

# Import all models here to ensure they are registered with SQLAlchemy
# This is required for autogenerate to detect model changes
from app.domain.entities.user import User  # noqa
from app.domain.entities.organization import Organization  # noqa
from app.domain.entities.digital_strategy import DigitalStrategy  # noqa
from app.domain.entities.okr import OKR, KeyResult  # noqa
from app.domain.entities.initiative import Initiative  # noqa
from app.domain.entities.epic import Epic  # noqa
from app.domain.entities.user_story import UserStory  # noqa
from app.domain.entities.workstream import Workstream  # noqa
from app.domain.entities.system import System  # noqa
from app.domain.entities.kpi import KPI  # noqa
from app.domain.entities.team import Team  # noqa
from app.domain.entities.member import Member, Skill, member_skills  # noqa

# Import the Base from the first entity module (they all share the same Base)
from app.infrastructure.database.database import Base

# Add your model's MetaData object here for 'autogenerate' support
target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    from sqlalchemy import engine_from_config

    # Replace asyncpg with psycopg2 for Alembic
    sync_url = settings.DATABASE_URL.replace("+asyncpg", "")

    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = sync_url

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()

    connectable.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
