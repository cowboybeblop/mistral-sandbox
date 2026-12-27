set -e
python3 planches.py; python3 encoder.py >/dev/null; python3 fonds.py
python3 -c "
import glob
from PIL import Image
for n in ['bouffe1','bouffe2','langue','eclats','arcs','eclairs','sol','petits','raie']: open(f'planches/{n}.rgba','wb').write(Image.open(f'planches/{n}.png').tobytes())"
lune run tester; lune run simuler_client; lune run exporter; lune run assembler Raie_dOrage_v3.rbxl
