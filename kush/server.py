import http.server
import socketserver
import json
import sqlite3
import os
import urllib.parse
import sys
import uuid
import time
from datetime import datetime

PORT = int(os.environ.get('PORT', 5000))
DB_FILE = os.path.join(os.path.dirname(__file__), 'database.db')

def init_db():
    conn = sqlite3.connect(DB_FILE, timeout=20)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            plan TEXT NOT NULL,
            utr TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            approved_at TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS analytics (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            visits INTEGER DEFAULT 0,
            login_attempts INTEGER DEFAULT 0
        )
    ''')
    cursor.execute('INSERT OR IGNORE INTO analytics (id, visits, login_attempts) VALUES (1, 42, 15)')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    ''')
    
    # Default Settings
    defaults = {
        'upi_id': 'kushsheta@upi',
        'qr_image_url': '',
        'price_standard': '4999',
        'price_standard_orig': '9999',
        'price_vip': '7999',
        'price_vip_orig': '14999',
        'plan_std_name': 'Standard Tier',
        'plan_vip_name': 'VIP Masterclass',
        'course_poster_url': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
        'course_title': 'Kush Sheta Masterclass',
        'course_subtitle': 'The step-by-step private framework to scale your expertise, automate client workflows, and unlock financial freedom.',
        'demo_video_url': 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    }

    for k, v in defaults.items():
        cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", (k, v))

    # Add seed demo users if database is fresh
    cursor.execute('SELECT COUNT(*) FROM users')
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO users (id, username, email, password, plan, utr, status, created_at, approved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            'user_demo_1',
            'alex_dev',
            'alex@example.com',
            'password123',
            'VIP Masterclass',
            '984512348712',
            'approved',
            datetime.now().isoformat(),
            datetime.now().isoformat()
        ))
        cursor.execute('''
            INSERT INTO users (id, username, email, password, plan, utr, status, created_at, approved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            'user_demo_2',
            'rahul_sharma',
            'rahul@example.com',
            'password123',
            'Standard Tier',
            '912384759281',
            'pending',
            datetime.now().isoformat(),
            None
        ))
    conn.commit()
    conn.close()

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def send_json(self, data, status=200):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.end_headers()

    def parse_json_body(self):
        length = int(self.headers.get('Content-Length', 0))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode('utf-8')
        return json.loads(raw) if raw else {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        conn = sqlite3.connect(DB_FILE, timeout=20)
        cursor = conn.cursor()

        # Public Payment & Course Info API
        if path == '/api/payment/info':
            cursor.execute("SELECT key, value FROM settings")
            rows = dict(cursor.fetchall())
            conn.close()
            return self.send_json({
                'upiId': rows.get('upi_id', 'kushsheta@upi'),
                'qrImageUrl': rows.get('qr_image_url', ''),
                'priceStandard': rows.get('price_standard', '4999'),
                'priceStandardOrig': rows.get('price_standard_orig', '9999'),
                'priceVip': rows.get('price_vip', '7999'),
                'priceVipOrig': rows.get('price_vip_orig', '14999'),
                'planStdName': rows.get('plan_std_name', 'Standard Tier'),
                'planVipName': rows.get('plan_vip_name', 'VIP Masterclass'),
                'coursePosterUrl': rows.get('course_poster_url', ''),
                'courseTitle': rows.get('course_title', 'Kush Sheta Masterclass'),
                'courseSubtitle': rows.get('course_subtitle', ''),
                'demoVideoUrl': rows.get('demo_video_url', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
            })

        # Admin Stats & Settings API
        elif path == '/api/admin/stats':
            auth = self.headers.get('Authorization', '')
            if 'admin_session_kushsheta_token_' not in auth:
                conn.close()
                return self.send_json({'error': 'Unauthorized'}, 403)

            cursor.execute('SELECT visits, login_attempts FROM analytics WHERE id = 1')
            row = cursor.fetchone()
            visits = row[0] if row else 0
            login_attempts = row[1] if row else 0

            cursor.execute('SELECT COUNT(*), SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END), SUM(CASE WHEN status = "approved" THEN 1 ELSE 0 END) FROM users')
            user_counts = cursor.fetchone()
            total_users = user_counts[0] or 0
            pending_approvals = user_counts[1] or 0
            approved_users = user_counts[2] or 0

            cursor.execute("SELECT key, value FROM settings")
            settings = dict(cursor.fetchall())

            conn.close()
            return self.send_json({
                'visits': visits,
                'loginAttempts': login_attempts,
                'totalUsers': total_users,
                'pendingApprovals': pending_approvals,
                'approvedUsers': approved_users,
                'upiId': settings.get('upi_id', 'kushsheta@upi'),
                'qrImageUrl': settings.get('qr_image_url', ''),
                'priceStandard': settings.get('price_standard', '4999'),
                'priceStandardOrig': settings.get('price_standard_orig', '9999'),
                'priceVip': settings.get('price_vip', '7999'),
                'priceVipOrig': settings.get('price_vip_orig', '14999'),
                'planStdName': settings.get('plan_std_name', 'Standard Tier'),
                'planVipName': settings.get('plan_vip_name', 'VIP Masterclass'),
                'coursePosterUrl': settings.get('course_poster_url', ''),
                'courseTitle': settings.get('course_title', 'Kush Sheta Masterclass'),
                'courseSubtitle': settings.get('course_subtitle', ''),
                'demoVideoUrl': settings.get('demo_video_url', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
            })

        # Admin Users API
        elif path == '/api/admin/users':
            auth = self.headers.get('Authorization', '')
            if 'admin_session_kushsheta_token_' not in auth:
                conn.close()
                return self.send_json({'error': 'Unauthorized'}, 403)

            cursor.execute('SELECT id, username, email, plan, utr, status, created_at, approved_at FROM users ORDER BY created_at DESC')
            rows = cursor.fetchall()
            users_list = []
            for r in rows:
                users_list.append({
                    'id': r[0],
                    'username': r[1],
                    'email': r[2],
                    'plan': r[3],
                    'utr': r[4],
                    'status': r[5],
                    'createdAt': r[6],
                    'approvedAt': r[7]
                })

            conn.close()
            return self.send_json({'users': users_list})

        conn.close()

        # Serve static file or index.html for SPA routes
        full_file_path = self.translate_path(path)
        if not os.path.exists(full_file_path) or os.path.isdir(full_file_path):
            self.path = '/index.html'
        
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self.parse_json_body()

        conn = sqlite3.connect(DB_FILE, timeout=20)
        cursor = conn.cursor()

        # 1. Track Visit
        if path == '/api/analytics/visit':
            cursor.execute('UPDATE analytics SET visits = visits + 1 WHERE id = 1')
            conn.commit()
            cursor.execute('SELECT visits, login_attempts FROM analytics WHERE id = 1')
            row = cursor.fetchone()
            conn.close()
            return self.send_json({'visits': row[0], 'loginAttempts': row[1]})

        # 2. Update Admin Settings
        elif path == '/api/admin/settings':
            auth = self.headers.get('Authorization', '')
            if 'admin_session_kushsheta_token_' not in auth:
                conn.close()
                return self.send_json({'error': 'Unauthorized'}, 403)

            mapping = {
                'upiId': 'upi_id',
                'qrImageUrl': 'qr_image_url',
                'priceStandard': 'price_standard',
                'priceStandardOrig': 'price_standard_orig',
                'priceVip': 'price_vip',
                'priceVipOrig': 'price_vip_orig',
                'planStdName': 'plan_std_name',
                'planVipName': 'plan_vip_name',
                'coursePosterUrl': 'course_poster_url',
                'courseTitle': 'course_title',
                'courseSubtitle': 'course_subtitle',
                'demoVideoUrl': 'demo_video_url'
            }

            for key, db_key in mapping.items():
                if key in body and body[key] is not None:
                    val = str(body[key]).strip()
                    if key == 'demoVideoUrl' and 'watch?v=' in val:
                        video_id = val.split('watch?v=')[1].split('&')[0]
                        val = f'https://www.youtube-nocookie.com/embed/{video_id}'
                    elif key == 'demoVideoUrl' and 'youtu.be/' in val:
                        video_id = val.split('youtu.be/')[1].split('?')[0]
                        val = f'https://www.youtube-nocookie.com/embed/{video_id}'

                    cursor.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", (db_key, val))

            conn.commit()
            conn.close()
            return self.send_json({'message': 'Membership tier names, prices, title, and settings saved successfully!'})

        # 3. User Signup
        elif path == '/api/auth/signup':
            username = body.get('username', '').strip()
            email = body.get('email', '').strip().lower()
            password = body.get('password', '')
            plan = body.get('plan', 'Standard Tier')
            utr = body.get('utr', '').strip()

            if not username or not email or not password or not utr:
                conn.close()
                return self.send_json({'error': 'All fields including UTR number are required.'}, 400)

            cursor.execute('SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?', (email, username))
            if cursor.fetchone():
                conn.close()
                return self.send_json({'error': 'Username or Email is already registered.'}, 400)

            user_id = f'user_{int(time.time())}_{uuid.uuid4().hex[:5]}'
            created_at = datetime.now().isoformat()
            cursor.execute('''
                INSERT INTO users (id, username, email, password, plan, utr, status, created_at, approved_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (user_id, username, email, password, plan, utr, 'pending', created_at, None))
            conn.commit()
            conn.close()

            return self.send_json({
                'message': 'Registration complete! Please log in to view your pending order status.',
                'user': {
                    'id': user_id,
                    'username': username,
                    'email': email,
                    'plan': plan,
                    'utr': utr,
                    'status': 'pending'
                }
            }, 201)

        # 4. User Login
        elif path == '/api/auth/login':
            cursor.execute('UPDATE analytics SET login_attempts = login_attempts + 1 WHERE id = 1')
            conn.commit()

            identifier = body.get('identifier', '').strip().lower()
            password = body.get('password', '')

            cursor.execute('''
                SELECT id, username, email, plan, utr, status, created_at FROM users
                WHERE (LOWER(email) = ? OR LOWER(username) = ?) AND password = ?
            ''', (identifier, identifier, password))
            user_row = cursor.fetchone()
            conn.close()

            if not user_row:
                return self.send_json({'error': 'Invalid email/username or password.'}, 401)

            return self.send_json({
                'user': {
                    'id': user_row[0],
                    'username': user_row[1],
                    'email': user_row[2],
                    'plan': user_row[3],
                    'utr': user_row[4],
                    'status': user_row[5],
                    'createdAt': user_row[6]
                }
            })

        # 5. Admin Login
        elif path == '/api/admin/login':
            username = body.get('username', '').strip()
            password = body.get('password', '')

            conn.close()

            if username == 'kushsheta' and password == 'SHETAKUSH@@2009':
                token = f'admin_session_kushsheta_token_{int(time.time())}'
                return self.send_json({
                    'success': True,
                    'token': token,
                    'admin': {'username': 'kushsheta', 'role': 'Super Admin'}
                })
            else:
                return self.send_json({
                    'success': False,
                    'message': 'Invalid user or pass'
                }, 401)

        # 6. Admin Approve User
        elif path == '/api/admin/approve':
            auth = self.headers.get('Authorization', '')
            if 'admin_session_kushsheta_token_' not in auth:
                conn.close()
                return self.send_json({'error': 'Unauthorized'}, 403)

            user_id = body.get('userId')
            approved_at = datetime.now().isoformat()

            cursor.execute('SELECT username FROM users WHERE id = ?', (user_id,))
            user_row = cursor.fetchone()
            if not user_row:
                conn.close()
                return self.send_json({'error': 'User not found.'}, 404)

            cursor.execute('UPDATE users SET status = "approved", approved_at = ? WHERE id = ?', (approved_at, user_id))
            conn.commit()
            conn.close()

            return self.send_json({
                'message': f'User {user_row[0]} approved successfully!',
                'userId': user_id,
                'status': 'approved'
            })

        # 7. Admin Reject User
        elif path == '/api/admin/reject':
            auth = self.headers.get('Authorization', '')
            if 'admin_session_kushsheta_token_' not in auth:
                conn.close()
                return self.send_json({'error': 'Unauthorized'}, 403)

            user_id = body.get('userId')
            cursor.execute('UPDATE users SET status = "rejected" WHERE id = ?', (user_id,))
            conn.commit()
            conn.close()

            return self.send_json({
                'message': 'User request rejected.',
                'userId': user_id,
                'status': 'rejected'
            })

        conn.close()
        return self.send_json({'error': 'Endpoint not found'}, 404)

if __name__ == '__main__':
    init_db()
    os.chdir(os.path.dirname(__file__))
    server = socketserver.TCPServer(('0.0.0.0', PORT), CustomHandler)
    print(f'[SERVER] Course Platform Backend running on http://localhost:{PORT}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nShutting down server.')
        server.shutdown()
