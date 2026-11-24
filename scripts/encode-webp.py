import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    raise SystemExit("Instale o Pillow antes de gerar imagens: python -m pip install Pillow")


def main():
    source, destination = map(Path, sys.argv[1:])
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image.convert("RGBA").save(destination, format="WEBP", quality=85, method=6)


if __name__ == "__main__":
    main()
