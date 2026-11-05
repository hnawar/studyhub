#!/usr/bin/env python3
"""
server.py — Zero-dependency HTTP/HTTPS Web Server for Malak's Year 8 Revision Hub.

Features:
- Serves static frontend assets from ./static
- Provides REST API backed by SQLite (database.py) and modular curriculum/*.json
- Supports native HTTPS via Python's built-in `ssl` module when Let's Encrypt
  or local TLS certificates are present (either via --cert / --key CLI flags
  or auto-detected at ./certs/fullchain.pem and ./certs/privkey.pem).
"""

import argparse
import json
import mimetypes
import os
import ssl
import sys
import threading
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, List, Optional, Tuple

import database

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
DEFAULT_CERT = os.path.join(BASE_DIR, "certs", "fullchain.pem")
DEFAULT_KEY = os.path.join(BASE_DIR, "certs", "privkey.pem")

# Security & Rate-Limiting Constants
MAX_BODY_BYTES = 64 * 1024  # 64 KB max JSON payload
LOGIN_WINDOW_SECONDS = 15 * 60  # 15 minutes
LOGIN_MAX_FAILURES = 5  # Max 5 failed password attempts per 15 mins per IP
API_WINDOW_SECONDS = 60  # 1 minute
API_MAX_REQUESTS = 120  # Max 120 API calls per minute per IP

_rate_lock = threading.Lock()
_login_failures: Dict[str, List[float]] = {}
_api_requests: Dict[str, List[float]] = {}


def _is_login_rate_limited(ip: str) -> Tuple[bool, int]:
    """Returns (is_blocked, seconds_remaining)."""
    now = time.time()
    with _rate_lock:
        timestamps = [t for t in _login_failures.get(ip, []) if now - t < LOGIN_WINDOW_SECONDS]
        _login_failures[ip] = timestamps
        if len(timestamps) >= LOGIN_MAX_FAILURES:
            oldest = min(timestamps)
            retry_after = max(1, int(LOGIN_WINDOW_SECONDS - (now - oldest)))
            return True, retry_after
        return False, 0


def _record_login_failure(ip: str) -> None:
    now = time.time()
    with _rate_lock:
        timestamps = [t for t in _login_failures.get(ip, []) if now - t < LOGIN_WINDOW_SECONDS]
        timestamps.append(now)
        _login_failures[ip] = timestamps


def _clear_login_failures(ip: str) -> None:
    with _rate_lock:
        _login_failures.pop(ip, None)


def _check_api_rate_limit(ip: str) -> bool:
    """Returns True if allowed, False if rate-limited."""
    now = time.time()
    with _rate_lock:
        timestamps = [t for t in _api_requests.get(ip, []) if now - t < API_WINDOW_SECONDS]
        if len(timestamps) >= API_MAX_REQUESTS:
            _api_requests[ip] = timestamps
            return False
        timestamps.append(now)
        _api_requests[ip] = timestamps
        return True


class PayloadTooLargeError(Exception):
    """Raised when Content-Length exceeds MAX_BODY_BYTES."""


class HubRequestHandler(BaseHTTPRequestHandler):
    """Handles both static files and /api/* JSON endpoints with security hardening."""

    server_version = "MalakYear8Hub/1.1"
    sys_version = ""
    timeout = 10  # 10s socket timeout against Slowloris / hanging connections

    def log_message(self, fmt: str, *args: Any) -> None:
        # Clean, concise request logging with client IP
        sys.stderr.write(f"[Hub] {self._get_client_ip()} - {fmt % args}\n")

    def _get_client_ip(self) -> str:
        peer_ip = self.client_address[0] if self.client_address else "127.0.0.1"
        if peer_ip.startswith("::ffff:"):
            peer_ip = peer_ip[7:]
        # Only trust proxy headers if the connection came from local reverse proxy / Cloudflare tunnel daemon
        if peer_ip in ("127.0.0.1", "::1"):
            cf_ip = self.headers.get("CF-Connecting-IP", "").strip()
            if cf_ip:
                return cf_ip
            xff = self.headers.get("X-Forwarded-For", "").strip()
            if xff:
                return xff.split(",")[0].strip()
        return peer_ip

    def _send_security_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data:; "
            "script-src 'self'; "
            "connect-src 'self'; "
            "frame-ancestors 'none';",
        )

    def _send_json(self, data: Any, status: int = 200) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_security_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        if length > MAX_BODY_BYTES:
            raise PayloadTooLargeError(f"Request body exceeds {MAX_BODY_BYTES} bytes limit.")
        raw = self.rfile.read(length).decode("utf-8")
        if not raw.strip():
            return {}
        return json.loads(raw)

    def _get_token(self, query_params: Dict[str, list]) -> str:
        header_token = self.headers.get("X-Auth-Token", "").strip()
        if header_token:
            return header_token
        auth_header = self.headers.get("Authorization", "").strip()
        if auth_header.lower().startswith("bearer "):
            return auth_header[7:].strip()
        if "token" in query_params and query_params["token"]:
            return query_params["token"][0]
        return ""

    def _require_auth(self, query_params: Dict[str, list]) -> bool:
        token = self._get_token(query_params)
        if not database.verify_session(token):
            self._send_json({"error": "Unauthorized. Please unlock Malak's Hub first."}, status=401)
            return False
        return True

    def do_GET(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)
        client_ip = self._get_client_ip()

        if path.startswith("/api/") and not _check_api_rate_limit(client_ip):
            self._send_json(
                {"error": "Too many requests from this IP. Please wait a moment and try again."},
                status=429,
            )
            return

        if path == "/api/health":
            self._send_json({"ok": True, "school": "Coombe Girls' School", "student": "Malak"})
            return

        if path == "/api/bootstrap":
            if not self._require_auth(query):
                return
            token = self._get_token(query)
            self._send_json(database.get_bootstrap_data(current_token=token))
            return

        if path == "/api/backup/export":
            if not self._require_auth(query):
                return
            self._send_json(database.export_backup())
            return

        # Serve static files
        self._serve_static(path)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)
        client_ip = self._get_client_ip()
        user_agent = self.headers.get("User-Agent", "").strip()

        if not _check_api_rate_limit(client_ip):
            self._send_json(
                {"error": "Too many requests from this IP. Please wait a moment and try again."},
                status=429,
            )
            return

        try:
            body = self._read_json_body()
        except PayloadTooLargeError as exc:
            self._send_json({"error": str(exc)}, status=413)
            return
        except Exception as exc:
            self._send_json({"error": f"Invalid JSON payload: {exc}"}, status=400)
            return

        # Public login endpoint with Brute-Force Protection & Device/IP Tracking
        if path == "/api/login":
            blocked, retry_secs = _is_login_rate_limited(client_ip)
            device_id = str(body.get("device_id", "") or self.headers.get("X-Device-Id", ""))
            device_label = str(body.get("device_label", ""))
            if blocked:
                database.record_rate_limited_login(
                    ip_address=client_ip,
                    user_agent=user_agent,
                    device_id=device_id,
                )
                mins = max(1, round(retry_secs / 60))
                self._send_json(
                    {
                        "ok": False,
                        "error": f"🛡️ Too many failed password attempts from {client_ip}. Login locked for ~{mins} min(s).",
                    },
                    status=429,
                )
                return

            password = str(body.get("password", ""))
            token = database.verify_password(
                password,
                ip_address=client_ip,
                user_agent=user_agent,
                device_id=device_id,
                device_label=device_label,
            )
            if token:
                _clear_login_failures(client_ip)
                self._send_json({"ok": True, "token": token})
            else:
                _record_login_failure(client_ip)
                self._send_json(
                    {"ok": False, "error": "Oops! That password didn't match. Ask Dad or check the hint!"},
                    status=401,
                )
            return

        # All other POST endpoints require session authentication
        if not self._require_auth(query):
            return

        token = self._get_token(query)

        try:
            if path == "/api/logout":
                database.logout_session(token)
                self._send_json({"ok": True})
                return

            if path == "/api/security/ack-alerts":
                event_ids = body.get("event_ids")
                res = database.acknowledge_security_alerts(
                    event_ids if isinstance(event_ids, list) else None
                )
                self._send_json(res)
                return

            if path == "/api/security/trust-device":
                dev_id = str(body.get("device_id", "")).strip()
                is_trusted = bool(body.get("is_trusted", True))
                custom_name = body.get("custom_name")
                res = database.set_device_trust(
                    device_id=dev_id,
                    is_trusted=is_trusted,
                    custom_name=str(custom_name) if custom_name else None,
                )
                self._send_json(res)
                return

            if path == "/api/security/revoke-sessions":
                removed = database.revoke_other_sessions(keep_token=token)
                self._send_json({"ok": True, "revoked_count": removed})
                return

            if path == "/api/change-password":
                ok, msg = database.change_password(
                    str(body.get("current_password", "")),
                    str(body.get("new_password", "")),
                )
                self._send_json({"ok": ok, "message": msg}, status=200 if ok else 400)
                return

            if path == "/api/quiz/generate":
                quiz = database.generate_quiz(body)
                self._send_json(quiz)
                return

            if path == "/api/quiz/grade":
                question = body.get("question", {})
                user_answer = str(body.get("user_answer", ""))
                result = database.grade_answer(question, user_answer)
                self._send_json(result)
                return

            if path == "/api/quiz/submit":
                result = database.submit_quiz(body)
                self._send_json(result)
                return

            if path == "/api/cheatsheets/memorize":
                res = database.toggle_memorized_point(
                    str(body.get("topic_id", "")),
                    str(body.get("point_key", "")),
                )
                self._send_json(res)
                return

            if path == "/api/cheatsheets/star":
                res = database.toggle_star_cheatsheet(str(body.get("topic_id", "")))
                self._send_json(res)
                return

            if path == "/api/cheatsheets/add-point":
                res = database.add_cheatsheet_point(
                    str(body.get("topic_id", "")),
                    str(body.get("new_point", "")),
                    body.get("exam_tip"),
                )
                self._send_json(res)
                return

            if path == "/api/questions":
                res = database.create_custom_question(body)
                self._send_json(res)
                return

            if path == "/api/questions/delete":
                res = database.delete_question(str(body.get("id", "")))
                self._send_json(res)
                return

            if path == "/api/custom-quizzes":
                res = database.save_custom_quiz(body)
                self._send_json(res)
                return

            if path == "/api/custom-quizzes/delete":
                res = database.delete_custom_quiz(str(body.get("id", "")))
                self._send_json(res)
                return

            if path == "/api/profile/avatar":
                res = database.update_avatar(body)
                self._send_json(res)
                return

            if path == "/api/sync-curriculum":
                counts = database.sync_curriculum_from_json()
                self._send_json({"ok": True, "synced": counts})
                return

            if path == "/api/backup/import":
                res = database.import_backup(body)
                self._send_json(res)
                return

            self._send_json({"error": f"Unknown endpoint: {path}"}, status=404)
        except Exception as exc:
            self._send_json({"error": str(exc)}, status=500)

    def _serve_static(self, url_path: str) -> None:
        if url_path in ("", "/"):
            rel_path = "index.html"
        else:
            rel_path = url_path.lstrip("/")

        # Prevent directory traversal
        safe_path = os.path.normpath(os.path.join(STATIC_DIR, rel_path))
        if not safe_path.startswith(STATIC_DIR) or not os.path.isfile(safe_path):
            # Fallback to index.html for SPA routes
            safe_path = os.path.join(STATIC_DIR, "index.html")
            if not os.path.isfile(safe_path):
                self._send_json({"error": "Static file not found"}, status=404)
                return

        ctype, _ = mimetypes.guess_type(safe_path)
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype += "; charset=utf-8"

        with open(safe_path, "rb") as f:
            content = f.read()

        self.send_response(200)
        self._send_security_headers()
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)


def run_server(
    host: str = "0.0.0.0",
    port: int = 3344,
    cert_path: Optional[str] = None,
    key_path: Optional[str] = None,
) -> None:
    database.init_db(sync_json=True)

    # Auto-detect certificates in ./certs/ or /etc/letsencrypt/live/home.nawar.biz/ if not explicitly passed
    if not cert_path and not key_path:
        le_cert = "/etc/letsencrypt/live/home.nawar.biz/fullchain.pem"
        le_key = "/etc/letsencrypt/live/home.nawar.biz/privkey.pem"
        if os.path.isfile(DEFAULT_CERT) and os.path.isfile(DEFAULT_KEY):
            cert_path = DEFAULT_CERT
            key_path = DEFAULT_KEY
        elif os.access(le_cert, os.R_OK) and os.access(le_key, os.R_OK):
            cert_path = le_cert
            key_path = le_key

    httpd = ThreadingHTTPServer((host, port), HubRequestHandler)
    scheme = "http"

    if cert_path and key_path:
        if not os.path.isfile(cert_path) or not os.path.isfile(key_path):
            print(f"❌ Certificate or key file not found: {cert_path}, {key_path}", file=sys.stderr)
            sys.exit(1)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(certfile=cert_path, keyfile=key_path)
        httpd.socket = context.wrap_socket(httpd.socket, server_side=True)
        scheme = "https"

    domain = os.environ.get("HUB_DOMAIN", "home.nawar.biz")
    print("=" * 68)
    print("🦒 Malak's Year 8 Revision Hub — Coombe Girls' School")
    print("=" * 68)
    print(f"🌐 Primary URL:         {scheme}://{domain}:{port}")
    print(f"🏠 Local URL:           {scheme}://localhost:{port}")
    if scheme == "https":
        print(f"🔒 TLS/HTTPS Enabled:   {cert_path}")
    else:
        print("ℹ️  Running in HTTP mode. (Run ./setup_https.sh to enable free HTTPS for home.nawar.biz)")
    print("🔑 Initial Password:    changeme (or existing password in malak_hub.db; changeable inside Settings)")
    print("=" * 68)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n👋 Shutting down Malak's Revision Hub...")
        httpd.server_close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Malak's Year 8 Revision Hub Server")
    parser.add_argument("--host", default=os.environ.get("HUB_HOST", "0.0.0.0"), help="Bind address (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=int(os.environ.get("HUB_PORT", "3344")), help="Port number (default: 3344)")
    parser.add_argument("--cert", default=os.environ.get("HUB_TLS_CERT"), help="Path to TLS fullchain.pem")
    parser.add_argument("--key", default=os.environ.get("HUB_TLS_KEY"), help="Path to TLS privkey.pem")
    args = parser.parse_args()
    run_server(host=args.host, port=args.port, cert_path=args.cert, key_path=args.key)
