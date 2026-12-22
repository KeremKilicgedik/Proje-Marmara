"""Create an atomic, consistent SQLite backup while AI Compass is running."""
import argparse
import json
import os
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def backup(source, destination):
    source, destination = Path(source).resolve(), Path(destination).resolve()
    if not source.is_file():
        raise ValueError('Source database does not exist')
    if source == destination:
        raise ValueError('Backup must have a different path')
    if destination.is_relative_to((ROOT / 'assets').resolve()):
        raise ValueError('Backups cannot be saved in the public assets directory')
    if destination.exists():
        raise ValueError('Destination already exists; use a fresh backup filename')
    destination.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix='.compass-backup-', dir=destination.parent)
    os.close(fd)
    try:
        with closing(sqlite3.connect(source.as_uri() + '?mode=ro', uri=True, timeout=10)) as original:
            with closing(sqlite3.connect(temporary)) as copy:
                original.backup(copy, pages=100, sleep=0.05)
                integrity = copy.execute('PRAGMA quick_check').fetchone()[0]
                if integrity != 'ok':
                    raise ValueError('Backup integrity check failed')
                count = copy.execute('SELECT COUNT(*) FROM reviews').fetchone()[0]
        os.replace(temporary, destination)
        return {'backup_path':str(destination), 'review_count':count, 'integrity_check':integrity, 'bytes':destination.stat().st_size}
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path, help='A new .sqlite3 backup path outside the web assets directory')
    parser.add_argument('--db', type=Path, default=Path(os.environ.get('AI_COMPASS_DB', str(ROOT / '.community.sqlite3'))))
    args = parser.parse_args()
    try:
        print(json.dumps(backup(args.db, args.destination), ensure_ascii=False))
    except (ValueError, sqlite3.Error, OSError) as exc:
        parser.exit(1, f'Backup failed: {exc}\n')
