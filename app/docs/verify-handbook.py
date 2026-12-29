"""Verify the Build 85 Production Handbook."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).resolve().parents[2]/"release85-production/verify-docs.py"),run_name="__main__")
