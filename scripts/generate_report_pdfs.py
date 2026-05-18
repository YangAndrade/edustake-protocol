from __future__ import annotations

import html
import re
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
)


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DOCS_DIR = PROJECT_ROOT / "docs"
DOWNLOADS_DIR = Path.home() / "Downloads"


def make_styles():
    base = getSampleStyleSheet()
    base["Title"].fontName = "Helvetica-Bold"
    base["Title"].fontSize = 22
    base["Title"].leading = 28
    base["Title"].spaceAfter = 18

    base["Heading1"].fontName = "Helvetica-Bold"
    base["Heading1"].fontSize = 16
    base["Heading1"].leading = 20
    base["Heading1"].spaceBefore = 14
    base["Heading1"].spaceAfter = 8

    base["Heading2"].fontName = "Helvetica-Bold"
    base["Heading2"].fontSize = 13
    base["Heading2"].leading = 17
    base["Heading2"].spaceBefore = 10
    base["Heading2"].spaceAfter = 6

    base["BodyText"].fontName = "Helvetica"
    base["BodyText"].fontSize = 10.5
    base["BodyText"].leading = 15
    base["BodyText"].spaceAfter = 8

    base.add(
        ParagraphStyle(
            name="CodeBlock",
            parent=base["Code"],
            fontName="Courier",
            fontSize=8.5,
            leading=11,
            leftIndent=8,
            rightIndent=8,
            spaceBefore=6,
            spaceAfter=8,
            backColor=colors.HexColor("#F1F3F0"),
            borderColor=colors.HexColor("#D9DED8"),
            borderPadding=6,
        )
    )

    base.add(
        ParagraphStyle(
            name="BulletBody",
            parent=base["BodyText"],
            leftIndent=12,
            firstLineIndent=0,
        )
    )

    return base


def inline_markdown_to_html(text: str) -> str:
    text = html.escape(text)
    text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)
    return text


def build_pdf(source: Path, output: Path) -> None:
    styles = make_styles()
    story = []
    bullet_items = []
    in_code = False
    code_lines = []

    def flush_bullets():
        nonlocal bullet_items
        if bullet_items:
            story.append(
                ListFlowable(
                    bullet_items,
                    bulletType="bullet",
                    start="circle",
                    leftIndent=16,
                    bulletFontName="Helvetica",
                )
            )
            story.append(Spacer(1, 4))
            bullet_items = []

    def flush_code():
        nonlocal code_lines
        if code_lines:
            story.append(Preformatted("\n".join(code_lines), styles["CodeBlock"]))
            code_lines = []

    lines = source.read_text(encoding="utf-8").splitlines()

    for line in lines:
        stripped = line.strip()

        if stripped.startswith("```"):
            if in_code:
                flush_code()
                in_code = False
            else:
                flush_bullets()
                in_code = True
            continue

        if in_code:
            code_lines.append(line)
            continue

        if not stripped:
            flush_bullets()
            story.append(Spacer(1, 4))
            continue

        if stripped.startswith("# "):
            flush_bullets()
            if story:
                story.append(PageBreak())
            story.append(Paragraph(inline_markdown_to_html(stripped[2:]), styles["Title"]))
            continue

        if stripped.startswith("## "):
            flush_bullets()
            story.append(Paragraph(inline_markdown_to_html(stripped[3:]), styles["Heading1"]))
            continue

        if stripped.startswith("### "):
            flush_bullets()
            story.append(Paragraph(inline_markdown_to_html(stripped[4:]), styles["Heading2"]))
            continue

        if stripped.startswith("- "):
            bullet_items.append(
                ListItem(
                    Paragraph(inline_markdown_to_html(stripped[2:]), styles["BulletBody"]),
                    leftIndent=8,
                )
            )
            continue

        flush_bullets()
        story.append(Paragraph(inline_markdown_to_html(stripped), styles["BodyText"]))

    flush_bullets()
    flush_code()

    doc = SimpleDocTemplate(
        str(output),
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=1.8 * cm,
        bottomMargin=1.8 * cm,
        title=source.stem.replace("_", " ").title(),
        author="EduStake Protocol",
    )
    doc.build(story)


def main() -> None:
    outputs = {
        DOCS_DIR / "RELATORIO_TECNICO.md": DOWNLOADS_DIR / "U1C5O1T1_NomeSobrenome.pdf",
        DOCS_DIR / "RELATORIO_AUDITORIA.md": DOWNLOADS_DIR / "RELATORIO_AUDITORIA_EduStake.pdf",
    }

    for source, output in outputs.items():
        build_pdf(source, output)
        print(output)


if __name__ == "__main__":
    main()
