"""
============================================================================
STAYCATION HavenStay Suites - SECURE LOCAL REAL-TIME SERVER (SSE + AUTH + REST API)
Serves:
  - http://localhost:3000/                    -> Customer Booking Website
  - http://localhost:3000/admin               -> Protected Admin Dashboard
  - POST /api/admin/login                     -> Verify Owner Credentials & Issue Token
  - GET  /api/admin/verify                    -> Verify Active Session Token
  - POST /api/admin/change-password           -> Update Admin Password
  - GET  /api/state                           -> Public/Protected State (Strips secrets for public)
  - POST /api/bookings                        -> Public Customer Booking Submission
  - POST /api/state                           -> Protected Admin Mutations (Requires X-Admin-Token)
  - GET  /api/events                          -> Server-Sent Events (SSE) Real-Time Stream
============================================================================
"""

import copy
import json
import os
import queue
import secrets
import threading
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
DB_FILE = os.path.join(BASE_DIR, "data", "db.json")

sse_clients = set()
sse_lock = threading.Lock()
db_lock = threading.Lock()
active_admin_tokens = set()


def load_db():
    with db_lock:
        if os.path.exists(DB_FILE):
            with open(DB_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        return {}


def save_db(data):
    with db_lock:
        os.makedirs(os.path.dirname(DB_FILE), exist_ok=True)
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)


def broadcast_sse(event_payload):
    msg = f"data: {json.dumps(event_payload)}\n\n"
    with sse_lock:
        dead = []
        for q in sse_clients:
            try:
                q.put_nowait(msg)
            except Exception:
                dead.append(q)
        for d in dead:
            sse_clients.discard(d)


class HavenStayRequestHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def is_admin_authenticated(self):
        token = self.headers.get("X-Admin-Token", "")
        return bool(token and token in active_admin_tokens)

    def send_json(self, status_code, obj):
        payload = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        path = self.path.split("?")[0]

        if path == "/api/admin/verify":
            self.send_json(200, {"ok": self.is_admin_authenticated()})
            return

        if path == "/api/state":
            data = copy.deepcopy(load_db())
            # Strip sensitive admin_passcode from all responses
            if "settings" in data and isinstance(data["settings"], dict):
                data["settings"].pop("admin_passcode", None)
                if not self.is_admin_authenticated():
                    # Hide Resend API secret from public clients
                    if "cloud_config" in data["settings"]:
                        data["settings"]["cloud_config"]["resend_api_key"] = ""
            self.send_json(200, data)
            return

        if path == "/api/events":
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.end_headers()

            client_queue = queue.Queue()
            with sse_lock:
                sse_clients.add(client_queue)

            try:
                self.wfile.write(b'data: {"type":"CONNECTED"}\n\n')
                self.wfile.flush()
                while True:
                    try:
                        msg = client_queue.get(timeout=15)
                        self.wfile.write(msg.encode("utf-8"))
                        self.wfile.flush()
                    except queue.Empty:
                        self.wfile.write(b'data: {"type":"HEARTBEAT"}\n\n')
                        self.wfile.flush()
            except Exception:
                pass
            finally:
                with sse_lock:
                    sse_clients.discard(client_queue)
            return

        if path == "/supabase/schema.sql":
            sql_path = os.path.join(BASE_DIR, "supabase", "schema.sql")
            if os.path.exists(sql_path):
                with open(sql_path, "rb") as f:
                    content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return

        if path == "/" or path == "/index.html":
            self.serve_static_file(os.path.join(PUBLIC_DIR, "index.html"), "text/html; charset=utf-8")
            return
        if path == "/admin" or path == "/admin.html":
            self.serve_static_file(os.path.join(PUBLIC_DIR, "admin.html"), "text/html; charset=utf-8")
            return
        if path == "/unit-1" or path == "/unit-1.html":
            self.serve_static_file(os.path.join(PUBLIC_DIR, "unit-1.html"), "text/html; charset=utf-8")
            return
        if path == "/unit-2" or path == "/unit-2.html":
            self.serve_static_file(os.path.join(PUBLIC_DIR, "unit-2.html"), "text/html; charset=utf-8")
            return

        rel_path = path.lstrip("/")
        full_path = os.path.join(PUBLIC_DIR, rel_path)
        if os.path.isfile(full_path):
            ctype = "application/octet-stream"
            if full_path.endswith(".css"):
                ctype = "text/css; charset=utf-8"
            elif full_path.endswith(".js"):
                ctype = "application/javascript; charset=utf-8"
            elif full_path.endswith(".html"):
                ctype = "text/html; charset=utf-8"
            elif full_path.endswith(".pdf"):
                ctype = "application/pdf"
            self.serve_static_file(full_path, ctype)
            return

        self.send_error(404, "Not Found")

    def do_POST(self):
        path = self.path.split("?")[0]
        length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"

        try:
            body = json.loads(raw_body)
        except Exception:
            body = {}

        # 1. Admin Login Endpoint
        if path == "/api/admin/login":
            db = load_db()
            settings = db.get("settings", {})
            expected_email = (settings.get("admin_email") or "demo@havenstay.com").strip().lower()
            expected_pass = settings.get("admin_passcode") or "12345"

            given_email = (body.get("email") or "").strip().lower()
            given_pass = body.get("password") or ""

            if given_email == expected_email and given_pass == expected_pass:
                token = secrets.token_hex(24)
                active_admin_tokens.add(token)
                self.send_json(200, {"ok": True, "token": token})
            else:
                self.send_json(401, {"ok": False, "error": "Invalid admin email or password."})
            return

        # 2. Admin Change Password Endpoint
        if path == "/api/admin/change-password":
            if not self.is_admin_authenticated():
                self.send_json(403, {"ok": False, "error": "Unauthorized admin session."})
                return

            db = load_db()
            settings = db.get("settings", {})
            expected_pass = settings.get("admin_passcode") or "12345"
            curr_pass = body.get("current_password") or ""
            new_pass = body.get("new_password") or ""
            new_email = (body.get("new_email") or "").strip()

            if curr_pass != expected_pass:
                self.send_json(400, {"ok": False, "error": "Current password did not match."})
                return

            if new_pass:
                if len(new_pass) < 6:
                    self.send_json(400, {"ok": False, "error": "New password must be at least 6 characters."})
                    return
                db.setdefault("settings", {})["admin_passcode"] = new_pass

            if new_email:
                db.setdefault("settings", {})["admin_email"] = new_email
            save_db(db)
            self.send_json(200, {"ok": True})
            return

        # 3. Public Customer Booking Endpoint (Only appends a new pending booking)
        if path == "/api/bookings":
            booking = body.get("booking")
            if not booking or not isinstance(booking, dict):
                self.send_json(400, {"ok": False, "error": "Invalid booking payload."})
                return

            db = load_db()
            booking["status"] = "pending"
            db.setdefault("bookings", []).insert(0, booking)
            save_db(db)
            broadcast_sse({"type": "NEW_BOOKING", "booking": booking})
            self.send_json(200, {"ok": True, "booking": booking})
            return

        # 4. Protected Admin State Mutation Endpoint (Requires valid X-Admin-Token)
        if path == "/api/state":
            if not self.is_admin_authenticated():
                self.send_json(403, {"ok": False, "error": "Unauthorized: Admin login required."})
                return

            existing_db = load_db()
            preserved_passcode = existing_db.get("settings", {}).get("admin_passcode", "12345")

            new_state = body.get("state", body)
            if "settings" in new_state and isinstance(new_state["settings"], dict):
                new_state["settings"]["admin_passcode"] = preserved_passcode

            event_detail = body.get("event", {"type": "UPDATED"})
            save_db(new_state)
            broadcast_sse(event_detail)
            self.send_json(200, {"ok": True})
            return

        # 5. Email Notification Proxy
        if path == "/api/notify":
            try:
                db = load_db()
                api_key = (
                    body.get("resend_api_key")
                    or db.get("settings", {}).get("cloud_config", {}).get("resend_api_key")
                    or os.environ.get("RESEND_API_KEY", "")
                )
                booking = body.get("booking", {})
                recipient = body.get("admin_email") or db.get("settings", {}).get("admin_email") or "demo@havenstay.com"

                if api_key and booking:
                    email_payload = json.dumps({
                        "from": "HavenStay Suites Booking <onboarding@resend.dev>",
                        "to": [recipient],
                        "subject": f"[HavenStay Suites] New {booking.get('stay_type', '22hr')} Request {booking.get('reference_code')} - {booking.get('unit_name')}",
                        "html": f"<h2>New Booking Request ({booking.get('reference_code')})</h2><p>Guest: {booking.get('guest_name')} ({booking.get('guest_phone')})</p><p>Unit: {booking.get('unit_name')} ({booking.get('stay_type', '22hr')})</p><p>Dates: {booking.get('check_in')} ({booking.get('check_in_time')} - {booking.get('check_out_time')})</p>"
                    }).encode("utf-8")
                    req = urllib.request.Request(
                        "https://api.resend.com/emails",
                        data=email_payload,
                        headers={
                            "Authorization": f"Bearer {api_key}",
                            "Content-Type": "application/json"
                        },
                        method="POST"
                    )
                    urllib.request.urlopen(req, timeout=8)
                self.send_json(200, {"ok": True})
            except Exception as e:
                self.send_json(200, {"ok": False, "error": str(e)})
            return

        self.send_error(404, "Endpoint not found")

    def serve_static_file(self, filepath, content_type):
        with open(filepath, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 3000))
    server = ThreadingHTTPServer(("0.0.0.0", port), HavenStayRequestHandler)
    print("============================================================")
    print(" HavenStay Suites Real-Time Server Running!")
    print(f" Customer Website : http://localhost:{port}")
    print(f" Admin Portal     : http://localhost:{port}/admin")
    print("============================================================")
    server.serve_forever()
