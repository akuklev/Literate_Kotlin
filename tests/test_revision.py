import os
import shutil
import subprocess
import unittest
from datetime import datetime
from email.message import Message
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import ANY, patch
from urllib.error import URLError

from literate_kotlin.revision import Revision, manuscript_revision, public_commit


@unittest.skipUnless(shutil.which("git"), "revision fixtures require Git")
class ManuscriptRevisions(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.repo = self.root / "author"
        self.origin = self.root / "upstream.git"
        self.run_git(self.root, "init", "-q", "--bare", "-b", "main", str(self.origin))
        self.run_git(self.root, "init", "-q", "-b", "main", str(self.repo))
        self.run_git(self.repo, "remote", "add", "origin", str(self.origin))
        self.file = self.repo / "notes/source [1].lkt"
        self.file.parent.mkdir()
        self.file.write_text("first\n")
        self.run_git(self.repo, "add", ".")
        self.first = self.commit(self.repo, "Paper", "2024-03-05")
        self.run_git(self.repo, "push", "-qu", "origin", "main")

    def run_git(self, cwd, *args, env=None):
        return subprocess.check_output(
            ["git", "-c", "user.name=Tests", "-c", "user.email=tests@example.org",
             "-c", "commit.gpgsign=false", *args], cwd=cwd, env=env, text=True,
            stderr=subprocess.PIPE).strip()

    def commit(self, repo, message, day):
        date = day + "T12:10:00+02:00"
        self.run_git(repo, "commit", "-qam", message,
                     env={**os.environ, "GIT_AUTHOR_DATE": date, "GIT_COMMITTER_DATE": date})
        return self.run_git(repo, "rev-parse", "HEAD")

    def modified(self, path):
        stamp = datetime(2011, 2, 3, 12).timestamp()
        os.utime(path, (stamp, stamp))
        return Revision("2011-02-03")

    def test_date_belongs_to_file_and_uses_working_content(self):
        (self.repo / "other").touch()
        self.run_git(self.repo, "add", "other")
        self.commit(self.repo, "Other file", "2024-04-06")
        self.run_git(self.repo, "push", "-q")
        self.modified(self.file)
        self.assertEqual(manuscript_revision(self.file), Revision("2024-03-05", self.first))
        self.file.write_text("local\n")
        self.run_git(self.repo, "add", "-u")
        self.assertEqual(self.modified(self.file), manuscript_revision(self.file))
        self.file.write_text("first\n")  # The index still contains a different version.
        self.assertEqual(manuscript_revision(self.file), Revision("2024-03-05", self.first))
        self.file.write_text("local\n")
        self.commit(self.repo, "Only local", "2024-05-07")
        self.assertEqual(self.modified(self.file), manuscript_revision(self.file))
        self.run_git(self.repo, "push", "-q")
        self.assertEqual(manuscript_revision(self.file).date, "2024-05-07")

    def test_live_upstream_can_advance_without_a_local_fetch(self):
        peer = self.root / "peer"
        self.run_git(self.root, "clone", "-q", str(self.origin), str(peer))
        file = peer / self.file.relative_to(self.repo)
        file.write_text("second\n")
        published = self.commit(peer, "Upstream edit", "2024-06-08")
        self.run_git(peer, "push", "-q")
        self.assertEqual(self.modified(self.file), manuscript_revision(self.file))
        self.file.write_text(file.read_text())
        self.assertEqual(manuscript_revision(self.file), Revision("2024-06-08", published))
        self.assertEqual(self.run_git(self.repo, "rev-parse", "@{upstream}"), self.first)
        self.assertEqual(self.run_git(self.repo, "rev-parse", "HEAD"), self.first)

    def test_detached_shallow_checkout_uses_remote_file_history(self):
        (self.repo / "other").touch()
        self.run_git(self.repo, "add", "other")
        self.commit(self.repo, "Other file", "2024-04-06")
        self.run_git(self.repo, "push", "-q")
        other = self.root / "ci"
        self.run_git(self.root, "clone", "-q", "--depth=1", self.origin.as_uri(), str(other))
        self.run_git(other, "checkout", "-q", "--detach")
        self.assertEqual(manuscript_revision(other / self.file.relative_to(self.repo)),
                         Revision("2024-03-05", self.first))

    def test_untracked_unpublished_offline_and_non_git_files(self):
        for file in (self.repo / "new.lkt", self.root / "outside.lkt"):
            file.write_text("draft")
            self.assertEqual(self.modified(file), manuscript_revision(file))
        self.run_git(self.repo, "add", "new.lkt")
        file = self.repo / "new.lkt"
        self.assertEqual(self.modified(file), manuscript_revision(file))
        self.run_git(self.repo, "remote", "set-url", "origin", str(self.root / "unavailable"))
        self.assertEqual(self.modified(self.file), manuscript_revision(self.file))


class PublicLinks(unittest.TestCase):
    @patch("literate_kotlin.revision.urlopen")
    def test_anonymous_links_to_the_correct_forge(self, get):
        headers = Message()
        headers["Content-Type"] = "application/x-git-upload-pack-advertisement"
        get.return_value.__enter__.return_value.headers = headers
        for remote, base, route in [
                ("git@github.com:Owner/Repo.git", "https://github.com/Owner/Repo", "commit"),
                ("https://user:secret@gitlab.com/group/sub/repo.git", "https://gitlab.com/group/sub/repo", "-/commit"),
                ("ssh://git@codeberg.org/owner/repo.git", "https://codeberg.org/owner/repo", "commit"),
                ("https://bitbucket.org/owner/repo", "https://bitbucket.org/owner/repo", "commits")]:
            self.assertEqual(public_commit(remote, "abcdef"), f"{base}/{route}/abcdef")
            get.assert_called_with(base + ".git/info/refs?service=git-upload-pack", timeout=4, context=ANY)
        get.return_value.__enter__.return_value.headers = Message()
        self.assertEqual(public_commit("https://github.com/owner/private", "abcdef"), "")
        get.side_effect = URLError("unavailable")
        self.assertEqual(public_commit("https://github.com/owner/unreachable", "abcdef"), "")
        get.reset_mock()
        self.assertEqual(public_commit("/local/remote.git", "abcdef"), "")
        get.assert_not_called()
