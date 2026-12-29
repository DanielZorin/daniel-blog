import json
import unittest
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory
from unittest.mock import patch

from photo_dimensions import PREFIX, add_dimensions, collect_sizes, main, update_html


class PhotoDimensionsTest(unittest.TestCase):
    def test_local_scan_and_html(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root / "exportbig"
            folder.mkdir()
            source = Path(__file__).parent / "src/assets/black-square.png"
            image = folder / "my photo.png"
            copyfile(source, image)
            report = root / "sizes.json"
            with patch("sys.argv", ["photo_dimensions.py", str(root), "--output", str(report)]):
                main()
            sizes = json.loads(report.read_text())
            self.assertEqual(sizes, {"exportbig/my photo.png": {"width": 200, "height": 200}})
            self.assertEqual(source.read_bytes(), image.read_bytes())
            for section in ("en/trips", "ru/trips", "ru/guides"):
                dest = root / section
                dest.mkdir(parents=True)
                (dest / "test.html").write_bytes(
                    f'<img src="{PREFIX}exportbig/my%20photo.png" width="800"/>\r\n'.encode())
            self.assertEqual(update_html(sizes, root), 3)
            self.assertEqual(update_html(sizes, root), 0)
            html = (root / "en/trips/test.html").read_bytes()
            self.assertIn(b'width="200" height="200"', html)
            self.assertTrue(html.endswith(b"\r\n"))

    def test_portrait_rotation(self):
        with TemporaryDirectory() as directory, patch("photo_dimensions.Image.open") as opened:
            root = Path(directory)
            (root / "portrait.jpg").touch()
            photo = opened.return_value.__enter__.return_value
            photo.size = (1200, 800)
            photo.getexif.return_value = {274: 6}
            self.assertEqual(collect_sizes(root)["portrait.jpg"], {"width": 800, "height": 1200})

    def test_unmatched_paths_unchanged(self):
        html = f'<img src="{PREFIX}other/a.jpg"><img src="https://example.org/a.jpg">'
        self.assertEqual(add_dimensions(html, {"a.jpg": {"width": 50, "height": 80}}), html)
