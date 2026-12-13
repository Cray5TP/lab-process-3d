"""Tiny static server for the web/ folder (used by posters, tests and analysis)."""
import functools, http.server, pathlib, threading

WEB = pathlib.Path(__file__).resolve().parents[1] / "web"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start(directory=WEB):
    """Serve `directory` on a free local port; returns (server, base_url)."""
    h = functools.partial(Quiet, directory=str(directory))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}"


def scene_ids():
    """All scene ids (surf-kit is a helper module, not a scene)."""
    return sorted(p.stem for p in (WEB / "scenes").glob("*.js") if p.stem != "surf-kit")
