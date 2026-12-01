"""Find the published revision of a manuscript and its printable ISO date."""
import os
import re
import ssl
import subprocess
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


@dataclass(frozen=True)
class Revision:
    date: str
    commit: str = ""
    url: str = ""


def public_commit(remote, commit):
    # Construct an anonymous web URL even when the fetch remote uses SSH or credentials.
    remote = re.sub(r"^(?:[^/@:]+@)?([\w.-]+):(?=[^/])", r"https://\1/", remote)
    url = urlsplit(remote)
    routes = {"github.com": "commit", "gitlab.com": "-/commit",
              "codeberg.org": "commit", "bitbucket.org": "commits"}
    host = url.hostname
    project = url.path.strip("/").removesuffix(".git")
    if (url.scheme not in {"https", "http", "ssh", "git"} or not host
            or not re.fullmatch(r"[\w.-]+(?:/[\w.-]+)+", project)):
        return ""
    scheme = "http" if url.scheme == "http" and host not in routes else "https"
    authority = url.netloc.rsplit("@", 1)[-1] if url.scheme in {"http", "https"} else host
    base = f"{scheme}://{authority}/{project}"
    # A private repo or a sign-in page cannot serve an anonymous Git advertisement.
    try:
        trust = ssl.create_default_context()
        # Some framework Pythons on macOS omit the system CA bundle from their search path.
        if not trust.get_ca_certs() and Path("/etc/ssl/cert.pem").is_file():
            trust.load_verify_locations("/etc/ssl/cert.pem")
        with urlopen(base + ".git/info/refs?service=git-upload-pack", timeout=4, context=trust) as response:
            if response.headers.get_content_type() != "application/x-git-upload-pack-advertisement":
                return ""
        if host in routes:
            return f"{base}/{routes[host]}/{commit}"
        # Common self-hosted forges publish commits under one of these paths.
        for route in ("commit", "-/commit", "commits"):
            candidate = f"{base}/{route}/{commit}"
            try:
                with urlopen(Request(candidate, method="HEAD"), timeout=4, context=trust) as page:
                    if page.geturl().rstrip("/") == candidate:
                        return candidate
            except OSError:
                continue
    except OSError:
        pass
    return ""


def git(directory, *args, timeout=None):
    try:
        return subprocess.check_output(
            ["git", "--literal-pathspecs", *args], cwd=directory, text=True, timeout=timeout,
            env={**os.environ, "GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never"},
            stderr=subprocess.DEVNULL).rstrip("\n")
    except (OSError, subprocess.SubprocessError):
        return None


def manuscript_revision(path: Path):
    path = path.resolve()
    modified = Revision(datetime.fromtimestamp(path.stat().st_mtime).date().isoformat())
    if not git(path.parent, "ls-files", "--error-unmatch", "--", path.name):
        return modified
    root = Path(git(path.parent, "rev-parse", "--show-toplevel"))
    name = path.relative_to(root).as_posix()
    branch = git(root, "symbolic-ref", "--quiet", "HEAD")
    upstream = "--format=%(upstream:remotename) %(upstream:remoteref)"
    tracking = git(root, "for-each-ref", upstream, branch) if branch else ""
    if tracking and tracking.strip():
        remote, ref = tracking.split()
    else:
        remotes = (git(root, "remote") or "").splitlines()
        remote = "origin" if "origin" in remotes else remotes[0] if len(remotes) == 1 else ""
        ref = "HEAD"
    if not remote or remote == ".":
        return modified
    # Ask for the live tip. A remote-tracking ref can be stale in either direction.
    advertised = git(root, "ls-remote", "--exit-code", "--", remote, ref, timeout=6)
    if not advertised:
        return modified
    tip = advertised.split()[0]
    url = git(root, "remote", "get-url", remote)
    if not url:
        return modified
    blob = git(root, "hash-object", "--", name)

    def file_revision(repo, tip):
        if not blob or git(repo, "rev-parse", "--verify", f"{tip}:{name}") != blob:
            return modified
        change = git(repo, "log", "-1", "--format=%H %cs", tip, "--", name)
        if not change:
            return modified
        commit, date = change.split()
        return Revision(date, commit, public_commit(url, commit))

    complete = git(root, "rev-parse", "--is-shallow-repository") == "false"
    if complete and git(root, "cat-file", "-e", tip + "^{commit}") == "":
        return file_revision(root, tip)
    # Fetch missing history into a bare repo that borrows locally available objects.
    with TemporaryDirectory() as tmp:
        object_format = git(root, "rev-parse", "--show-object-format")
        if git(root, "init", "--quiet", "--bare", "--object-format=" + object_format, tmp) is None:
            return modified
        if complete:
            objects = git(root, "rev-parse", "--path-format=absolute", "--git-path", "objects")
            (Path(tmp) / "objects/info/alternates").write_text(objects + "\n")
            head = git(root, "rev-parse", "--verify", "HEAD")
            if head:
                git(tmp, "update-ref", "refs/heads/local", head)
        if "://" not in url and ":" not in url and not os.path.isabs(url):
            url = str((root / url).resolve())
        if git(tmp, "fetch", "--quiet", "--no-tags", "--", url, ref, timeout=30) is None:
            return modified
        return file_revision(tmp, "FETCH_HEAD")
