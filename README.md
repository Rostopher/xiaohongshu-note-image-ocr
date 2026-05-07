# xiaohongshu-note-image-ocr

Extract structured note metadata and image URLs from a Xiaohongshu share link, with a documented workflow for turning note images into clean Markdown via OCR.

## Why

Xiaohongshu browser access often hits risk control (`300012 IP存在风险`) even when the public share page HTML is still fetchable. This repo captures the robust fallback:

1. fetch the share page HTML directly
2. parse `__INITIAL_STATE__`
3. extract title / desc / author / image URLs
4. OCR each image with your vision stack
5. clean the text into pure Markdown

## Contents

- `SKILL.md` — reusable Hermes skill / workflow
- `scripts/xhs_extract_note.js` — helper script to extract structured note metadata from a share link

## Usage

```bash
node scripts/xhs_extract_note.js 'https://xhslink.com/o/xxxxx'
```

Example output:

```json
{
  "status": 200,
  "finalUrl": "https://www.xiaohongshu.com/discovery/item/...",
  "title": "Example title",
  "desc": "Example desc",
  "author": "Example author",
  "images": [
    "https://sns-webpic-qc.xhscdn.com/..."
  ]
}
```

## Notes

- The script extracts metadata and image URLs only.
- OCR execution depends on your own vision pipeline / agent runtime.
- The skill documents the full end-to-end Markdown workflow.

## License

MIT
