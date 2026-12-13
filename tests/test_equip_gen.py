"""Every generated SVG must be valid XML and pass the text-overlap checker."""
import glob, importlib, os, sys, unittest
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
GEN = os.path.join(HERE, "..", "equip_gen")
sys.path.insert(0, GEN)
from common import write  # noqa: E402

NAMES = sorted(os.path.basename(f)[2:-3] for f in glob.glob(os.path.join(GEN, "f_*.py")))


class EquipGen(unittest.TestCase):
    def test_all_figures(self):
        self.assertGreaterEqual(len(NAMES), 9)
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            for n in NAMES:
                with self.subTest(fig=n):
                    fig = importlib.import_module("f_" + n).build()
                    p = os.path.join(d, fig.fid + ".svg")
                    bad = write(fig, p)
                    root = ET.parse(p).getroot()  # raises on invalid XML
                    self.assertTrue(root.tag.endswith("svg"))
                    self.assertEqual(bad, [], f"text overlaps in {n}: {bad[:3]}")
                    with open(p, encoding="utf-8") as fh:
                        self.assertFalse(any(0x3130 <= ord(c) <= 0xD7A3 for c in fh.read()), "non-English text left")


if __name__ == "__main__":
    unittest.main()
