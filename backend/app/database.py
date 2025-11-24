from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Ajusta TU contraseña aquí:
DB_USER = "postgres"
DB_PASSWORD = "12423749"  # <-- CAMBIA ESTO
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = "db_albergue"

SQLALCHEMY_DATABASE_URL = (
    f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    echo=True,        # True para ver las consultas en consola (útil para depurar)
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# Dependencia para FastAPI: obtener sesión de BD por request
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
