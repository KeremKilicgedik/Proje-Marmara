"""Local-only review moderation; no network administration endpoint."""
import argparse
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import server


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--db', type=Path, default=server.DB)
    commands = parser.add_subparsers(dest='action', required=True)
    listing = commands.add_parser('list', help='List reviews without tokens or owner identifiers')
    listing.add_argument('--status', choices=['pending','approved','rejected','all'], default='pending')
    listing.add_argument('--limit', type=int, default=50)
    for action in ('approve','reject'):
        command = commands.add_parser(action)
        command.add_argument('review_id', help='Opaque ID returned by list')
        command.add_argument('--note', default='', help='Optional note visible only to the author, up to 500 characters')
    args = parser.parse_args()
    if not args.db.is_file():
        parser.error('The database does not exist; start AI Compass first')
    server.DB = args.db.resolve()
    server.initialize()
    with server.connect() as conn:
        if args.action == 'list':
            if not 1 <= args.limit <= 200:
                parser.error('--limit must be between 1 and 200')
            clause = '' if args.status == 'all' else 'WHERE status=?'
            parameters = [] if args.status == 'all' else [args.status]
            parameters.append(args.limit)
            rows = conn.execute(f'SELECT review_id,tool_id,rating,comment,status,updated_at FROM reviews {clause} ORDER BY updated_at DESC LIMIT ?', parameters).fetchall()
            print(json.dumps({'reviews':[dict(row) for row in rows]}, ensure_ascii=False, indent=2))
            return
        if not re.fullmatch(r'[a-f0-9]{32}', args.review_id) or len(args.note) > 500:
            parser.error('Invalid review ID or moderation note')
        status = 'approved' if args.action == 'approve' else 'rejected'
        result = conn.execute('UPDATE reviews SET status=?,moderated_at=?,moderation_note=? WHERE review_id=?', (status, datetime.now(timezone.utc).isoformat(), args.note.strip(), args.review_id))
        if result.rowcount != 1:
            parser.error('Review not found; no record changed')
        print(json.dumps({'review_id':args.review_id, 'status':status}))


if __name__ == '__main__':
    main()
