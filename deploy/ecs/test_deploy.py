"""Exercise release selection and recovery without touching systemd or the live site."""
import json
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock


class DeployTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.current = root / 'current'
        self.releases = root / 'releases'
        self.releases.mkdir()
        self.state = root / 'deploy.json'
        self.old = '717212df'
        self.new = 'b' * 40
        self.prepare = Mock(side_effect=lambda sha: (self.releases / sha).mkdir())
        self.activate = Mock(side_effect=self.switch)
        self.remote = Mock(return_value=self.new)
        self.deploy = runpy.run_path(str(Path(__file__).with_name('blog-deploy')))['deploy']
        self.deploy.__globals__.update(CURRENT=self.current, RELEASES=self.releases,
                                       STATE=self.state, prepare=self.prepare,
                                       activate=self.activate, remote_head=self.remote)
        (self.releases / self.old).mkdir()
        self.switch(self.old)

    def switch(self, sha):
        self.current.unlink(missing_ok=True)
        self.current.symlink_to(self.releases / sha)

    def test_no_change(self):
        self.remote.return_value = self.old + '0' * 32
        self.deploy()
        self.prepare.assert_not_called()
        self.activate.assert_not_called()

    def test_build_failure(self):
        self.prepare.side_effect = RuntimeError('build')
        with self.assertRaisesRegex(RuntimeError, 'build'):
            self.deploy()
        self.activate.assert_not_called()
        self.assertEqual(self.current.resolve().name, self.old)

    def test_failed_health_restores_previous_and_holds_bad_commit(self):
        def unhealthy(sha):
            self.switch(sha)
            if sha == self.new:
                raise RuntimeError('health')
        self.activate.side_effect = unhealthy
        with self.assertRaisesRegex(RuntimeError, 'health'):
            self.deploy()
        self.deploy()
        self.assertEqual(self.current.resolve().name, self.old)
        self.assertFalse((self.releases / self.new).exists())
        self.prepare.assert_called_once_with(self.new)
        self.activate.side_effect = self.switch
        self.deploy(retry=True)
        self.assertEqual(self.current.resolve().name, self.new)

    def test_manual_rollback_and_following_commit(self):
        self.deploy()
        self.deploy(rollback=True)
        self.deploy()
        self.assertEqual(self.current.resolve().name, self.old)
        self.remote.return_value = 'c' * 40
        self.deploy()
        self.assertEqual(self.current.resolve().name, 'c' * 40)

    def test_recover_interrupted_switch(self):
        self.state.write_text(json.dumps({'history': [self.old], 'pending': self.new}))
        self.prepare(self.new)
        self.switch(self.new)
        self.deploy()
        self.assertEqual(self.current.resolve().name, self.old)
        self.remote.assert_not_called()

    def test_retain_three(self):
        for letter in 'bcde':
            self.remote.return_value = letter * 40
            self.deploy()
        self.assertEqual(sorted(p.name for p in self.releases.iterdir()),
                         [letter * 40 for letter in 'cde'])
