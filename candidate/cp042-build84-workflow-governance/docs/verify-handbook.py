"""Verify the Build 84 candidate Handbook."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).resolve().parents[3]/"release84-preview/verify-docs.py"),run_name="__main__")
