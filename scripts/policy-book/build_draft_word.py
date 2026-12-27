#!/usr/bin/env python3
"""Make the plain Word copy of a draft policy that has no signed original.

Run after editing a policy whose front matter has a "word:" line. The text
comes from the policy's .md file and carries no formatting on purpose: the
legal team applies its own.
"""
import re, zipfile
from pathlib import Path
from xml.sax.saxutils import escape
from build_policy_book import parse, split_blocks

HERE = Path(__file__).resolve().parent
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG = "http://schemas.openxmlformats.org/package/2006"
WML = "application/vnd.openxmlformats-officedocument.wordprocessingml"


def lines_of(p):
    out = [p["title"]]
    out += [f"{label}: {p[key]}" for label, key in (("Status", "status"), ("Adoption", "adopted"), ("Authority", "authority"), ("Responsible office", "responsible")) if p.get(key)]
    for block in split_blocks(p["body"]):
        lines = block.split("\n")
        if re.match(r"##+ ", lines[0]):
            out.append(lines.pop(0).lstrip("# ").strip())
        if lines and all(l.startswith("- ") for l in lines):
            out += [l[2:].strip() for l in lines]
        elif any(l.strip() for l in lines):
            if re.match(r" *(-|\||>|\d+\.|\(?[a-z]+[.)]) ", lines[0]) or re.search(r"\*\*|\]\(", block):
                raise SystemExit("This policy uses formatting the Word copy does not handle yet: " + lines[0][:60])
            out.append(" ".join(l.strip() for l in lines))
    return out


def write_docx(p, path):
    paragraphs = "".join(f'<w:p><w:r><w:t xml:space="preserve">{escape(t)}</w:t></w:r></w:p>' for t in lines_of(p))
    # The defaults of a blank Word document: one font, one size, a gap between paragraphs.
    styles = ('<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault>'
              '<w:pPrDefault><w:pPr><w:spacing w:after="160"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>')
    parts = {
        "[Content_Types].xml": f'<Types xmlns="{PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
            f'<Override PartName="/word/document.xml" ContentType="{WML}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="{WML}.styles+xml"/></Types>',
        "_rels/.rels": f'<Relationships xmlns="{PKG}/relationships"><Relationship Id="rId1" Type="{REL}/officeDocument" Target="word/document.xml"/></Relationships>',
        "word/_rels/document.xml.rels": f'<Relationships xmlns="{PKG}/relationships"><Relationship Id="rId1" Type="{REL}/styles" Target="styles.xml"/></Relationships>',
        "word/document.xml": f'<w:document {W}><w:body>{paragraphs}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>',
        "word/styles.xml": f"<w:styles {W}>{styles}</w:styles>",
    }
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, xml in parts.items():
            # A fixed date keeps the file identical when the text is.
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, XML + xml)


if __name__ == "__main__":
    for f in sorted((HERE / "policies").glob("*.md")):
        p = parse(f)
        if p.get("word"):
            path = HERE.parents[1] / "pages" / p["word"]
            # A hidden policy's copy stays out of the published site.
            if p.get("hidden", "").lower() in ("yes", "true"):
                path = HERE.parents[1] / "output/policy-drafts" / path.name
                path.parent.mkdir(parents=True, exist_ok=True)
            write_docx(p, path)
            print("Made the Word copy of", p["title"], "at", path.resolve().relative_to(HERE.parents[1]))
