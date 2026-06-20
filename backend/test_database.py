import os
from sqlalchemy import create_engine
from database import Base
from models.schemas import DBSetting

def test_db_init():
    test_engine = create_engine("sqlite:///./test.db")
    Base.metadata.create_all(bind=test_engine)
    assert "settings" in Base.metadata.tables
    assert "journal_entries" in Base.metadata.tables
    
    # Dispose of engine connection pool to release file lock on Windows
    test_engine.dispose()
    
    # Cleanup test db
    if os.path.exists("./test.db"):
        os.remove("./test.db")
