My personal blog, currently deployed at [danielzorin.ml](https://danielzorin.ml).

## Local photo dimensions

Install Pillow with `python -m pip install Pillow`. Scan a folder and all its
subfolders without contacting the photo server or Firebase:

```powershell
python photo_dimensions.py "D:\Photos"
```

The default output is `photo-dimensions.json` in the current directory.
Use `--output "D:\sizes.json"` to change it. Keys are relative paths with
forward slashes. Sizes include EXIF rotation. The photos are never modified.

To also write dimensions into the English and Russian trip and guide HTML:

```powershell
python photo_dimensions.py "D:\Photos" --apply
```

Choose the folder containing the CDN subfolders. For example,
`D:\Photos\exportbig\Gagra_035.JPG` matches
`https://photos.jfaranime.workers.dev/exportbig/Gagra_035.JPG`.
Paths and capitalization must match. Unmatched images are left alone.
Review the HTML diff before running the usual Firebase publishing process.
`prepare.py` reads dimensions from the HTML, not the JSON file.
