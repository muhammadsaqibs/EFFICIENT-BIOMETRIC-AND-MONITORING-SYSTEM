# -*- coding: utf-8 -*-
"""One-theme academic deck for EBMS. Calibri only. Navy and white only."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.oxml.ns import qn
from lxml import etree

OUT = r"d:\saqib\fyp\fyp\EFFICIENT BIOMETRIC AND MONITORING SYSTEM\ebms_slides.pptx"

NAVY = RGBColor(14, 42, 71)
INK = RGBColor(31, 41, 51)
MUTED = RGBColor(75, 85, 99)
LINE = RGBColor(203, 213, 225)
PALE = RGBColor(244, 247, 250)
WHITE = RGBColor(255, 255, 255)
FONT = "Calibri"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
prs.core_properties.title = "Efficient Biometric and Monitoring System"
BLANK = prs.slide_layouts[6]
TOTAL = 20


def rgb_fill(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def box(slide, l, t, w, h, fill=WHITE, line=LINE, radius=None):
    kind = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
    sh = slide.shapes.add_shape(kind, Inches(l), Inches(t), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(1.25)
    if radius is not None:
        try:
            sh.adjustments[0] = radius
        except Exception:
            pass
    return sh


def oval(slide, l, t, w, h, fill=WHITE, line=NAVY):
    sh = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(l), Inches(t), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    sh.line.color.rgb = line
    sh.line.width = Pt(1.5)
    return sh


def diamond(slide, l, t, w, h):
    sh = slide.shapes.add_shape(MSO_SHAPE.DIAMOND, Inches(l), Inches(t), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = WHITE
    sh.line.color.rgb = NAVY
    sh.line.width = Pt(1.5)
    return sh


def text(slide, l, t, w, h, value, size=16, bold=False, color=INK, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    tf.margin_top = Emu(0)
    tf.margin_bottom = Emu(0)
    anchor_map = {MSO_ANCHOR.TOP: "t", MSO_ANCHOR.MIDDLE: "ctr", MSO_ANCHOR.BOTTOM: "b"}
    tf._txBody.bodyPr.set("anchor", anchor_map[anchor])
    p = tf.paragraphs[0]
    p.alignment = align
    p.space_before = Pt(0)
    p.space_after = Pt(0)
    run = p.add_run()
    run.text = value
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    return tb


def bullets(slide, l, t, w, h, items, size=16):
    tb = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.level = 0
        p.space_before = Pt(8)
        p.space_after = Pt(8)
        pPr = p._p.get_or_add_pPr()
        pPr.set("marL", "228600")
        pPr.set("indent", "-171450")
        bu_font = etree.SubElement(pPr, qn("a:buFont"))
        bu_font.set("typeface", "Arial")
        bu_char = etree.SubElement(pPr, qn("a:buChar"))
        bu_char.set("char", "•")
        run = p.add_run()
        run.text = item
        run.font.name = FONT
        run.font.size = Pt(size)
        run.font.color.rgb = INK
    return tb


def line(slide, x1, y1, x2, y2, color=NAVY, width=1.5, arrow=False):
    sh = slide.shapes.add_connector(
        MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2)
    )
    sh.line.color.rgb = color
    sh.line.width = Pt(width)
    if arrow:
        ln = sh.line._get_or_add_ln()
        tail = etree.SubElement(ln, qn("a:tailEnd"))
        tail.set("type", "triangle")
        tail.set("w", "med")
        tail.set("h", "med")
    return sh


def footer(slide, n):
    text(slide, 0.45, 7.12, 9, 0.28, "Efficient Biometric and Monitoring System", 12, False, MUTED)
    text(slide, 11.2, 7.12, 1.7, 0.28, f"{n}  /  {TOTAL}", 12, False, MUTED, PP_ALIGN.RIGHT)


def chrome(slide, kicker, title, n):
    box(slide, 0, 0, 13.333, 0.08, NAVY, None)
    if kicker:
        text(slide, 0.45, 0.22, 12, 0.28, kicker, 13, True, NAVY)
        text(slide, 0.45, 0.48, 12.4, 0.48, title, 28, True, NAVY)
    else:
        text(slide, 0.45, 0.28, 12.4, 0.5, title, 28, True, NAVY)
    footer(slide, n)


def new(color=WHITE):
    s = prs.slides.add_slide(BLANK)
    fill = s.background.fill
    fill.solid()
    fill.fore_color.rgb = color
    return s


def actor(slide, x, y, name):
    oval(slide, x + 0.28, y, 0.42, 0.42, WHITE, NAVY)
    line(slide, x + 0.49, y + 0.42, x + 0.49, y + 1.05, NAVY, 1.5)
    line(slide, x + 0.15, y + 0.68, x + 0.83, y + 0.68, NAVY, 1.5)
    line(slide, x + 0.49, y + 1.05, x + 0.22, y + 1.5, NAVY, 1.5)
    line(slide, x + 0.49, y + 1.05, x + 0.76, y + 1.5, NAVY, 1.5)
    text(slide, x - 0.15, y + 1.55, 1.3, 0.32, name, 13, True, NAVY, PP_ALIGN.CENTER)


def entity(slide, l, t, w, h, title, lines):
    box(slide, l, t, w, h, WHITE, NAVY)
    box(slide, l, t, w, 0.36, NAVY, None)
    text(slide, l + 0.08, t + 0.04, w - 0.16, 0.28, title, 13, True, WHITE, PP_ALIGN.CENTER)
    text(slide, l + 0.1, t + 0.42, w - 0.2, h - 0.48, "\n".join(lines), 12, False, INK, PP_ALIGN.CENTER)


# 1 Title
s = new()
box(s, 0, 0, 13.333, 0.12, NAVY, None)
box(s, 0, 7.38, 13.333, 0.12, NAVY, None)
text(s, 0.7, 0.55, 12, 0.3, "COMSATS UNIVERSITY ISLAMABAD  ·  VEHARI CAMPUS", 14, True, NAVY)
text(s, 0.7, 1.15, 12, 0.3, "FINAL YEAR PROJECT DEFENSE", 14, True, MUTED)
text(s, 0.7, 1.7, 12, 1.5, "Efficient Biometric\nand Monitoring System", 40, True, NAVY)
text(s, 0.7, 3.45, 10, 0.6, "Continuous face check after login, using the laptop webcam.", 18, False, INK)
box(s, 0.7, 4.25, 2.2, 0.045, NAVY, None)
text(s, 0.7, 4.55, 3.2, 0.28, "SUBMITTED BY", 12, True, MUTED)
text(s, 0.7, 4.85, 4.5, 0.7, "Muhammad Saqib\nSP23-BCS-116", 18, True, NAVY)
text(s, 5.3, 4.55, 3.2, 0.28, "CO-AUTHOR", 12, True, MUTED)
text(s, 5.3, 4.85, 4, 0.7, "Waqas Ali\nSP23-BCS-096", 18, True, NAVY)
text(s, 9.3, 4.55, 3.2, 0.28, "SUPERVISOR", 12, True, MUTED)
text(s, 9.3, 4.85, 3.5, 0.7, "Waseem Akram\nSession 2023–2027", 18, True, NAVY)

# 2 Overview
s = new()
chrome(s, "PRESENTATION ORDER", "What we will cover", 2)
bullets(s, 0.6, 1.45, 12, 5.3, [
    "Problem — what stays open after a password login.",
    "Objectives — five things the system is built to do.",
    "Actors — User and Admin, and the screen each one sees.",
    "Design — architecture first, then use case, activity, sequence, state, DFD and ERD.",
    "Close — tools and technologies, then system limitations, then the conclusion.",
], 22)

# 3 Intro
s = new()
chrome(s, "INTRODUCTION", "What this system is", 3)
text(s, 0.55, 1.25, 12, 0.45, "A web system that keeps checking the enrolled face after login.", 20, True, NAVY)
bullets(s, 0.6, 1.9, 12, 4.6, [
    "The Chrome extension takes one frame every 10 seconds.",
    "The laptop webcam is enough. No extra camera and no fingerprint sensor.",
    "A wrong face, or no face, covers only the Chrome tab that is in front.",
    "Two actors: the user keeps working, and the admin reviews the events.",
], 22)

# 4 Problem
s = new()
chrome(s, "PROBLEM STATEMENT", "A password does not watch the chair", 4)
text(s, 0.55, 1.25, 12.2, 0.7, "Login proves who typed the password. It does not prove who is still sitting there.", 20, True, NAVY)
bullets(s, 0.6, 2.15, 12, 3.6, [
    "The password is checked once, at login.",
    "If the person stands up, the page stays open.",
    "The next person can read that open page.",
    "A Windows idle lock often waits several minutes.",
], 22)
text(s, 0.55, 5.7, 12.2, 1.0, "The need is a check that uses the webcam already on the laptop, and that runs again while the session is open.", 18, False, INK)

# 5 Current systems
s = new()
chrome(s, "EXISTING SYSTEMS", "What current checks fail to do", 5)
bullets(s, 0.6, 1.5, 12, 5.2, [
    "Password or PIN — checked once. After that the chair is trusted.",
    "Fingerprint scanner — needs extra hardware, and still checks only at login.",
    "Idle timer — waits minutes, and also interrupts a person who is only reading.",
    "CCTV — records the room. It does not lock the open account.",
], 22)

# 6 Comparison
s = new()
chrome(s, "COMPARISON", "Existing systems and EBMS", 6)
rows_data = [
    ["Approach", "How often", "Extra hardware", "Lock"],
    ["Password or PIN", "Once, at login", "None", "No"],
    ["Fingerprint", "Once, at login", "Sensor", "No"],
    ["Idle timer", "After some minutes", "None", "Late"],
    ["CCTV", "A person watches", "Cameras", "No"],
    ["EBMS", "Every 10 seconds", "Built-in webcam", "Active Chrome tab"],
]
table = s.shapes.add_table(6, 4, Inches(0.5), Inches(1.4), Inches(12.3), Inches(5.2)).table
widths = [3.2, 3.1, 3.0, 3.0]
for i, w in enumerate(widths):
    table.columns[i].width = Inches(w)
for r, row in enumerate(rows_data):
    for c, val in enumerate(row):
        cell = table.cell(r, c)
        cell.text = val
        cell.margin_left = Inches(0.12)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        for p in cell.text_frame.paragraphs:
            for run in p.runs:
                run.font.name = FONT
                run.font.size = Pt(16)
                run.font.bold = r == 0 or r == 5
                run.font.color.rgb = WHITE if r == 0 else NAVY
        cell.fill.solid()
        cell.fill.fore_color.rgb = NAVY if r == 0 else (PALE if r == 5 else WHITE)

# 7 Objectives
s = new()
chrome(s, "OBJECTIVES", "Five objectives", 7)
objs = [
    "Check the enrolled face again every 10 seconds.",
    "Cover the active Chrome tab when the face leaves or changes.",
    "Store a 128-number encoding for the match, not a video of the session.",
    "Give the admin a view of events and failed frames.",
    "Enroll a person from one webcam frame.",
]
bullets(s, 0.6, 1.5, 12, 5.2, [f"{i + 1}.  {item}" for i, item in enumerate(objs)], 22)

# 8 Actors
s = new()
chrome(s, "ACTORS", "Actors and their roles", 8)
text(s, 0.6, 1.3, 5.7, 0.45, "User", 24, True, NAVY)
text(s, 6.9, 1.3, 5.7, 0.45, "Admin", 24, True, NAVY)
bullets(s, 0.6, 1.9, 5.8, 4.8, [
    "Signs up and logs in.",
    "Organization code is a group name, not a password.",
    "Enrolls one face.",
    "Sees only the user dashboard.",
    "The extension checks the face while this person works.",
], 18)
bullets(s, 6.9, 1.9, 5.8, 4.8, [
    "Does not come from the public sign-up form.",
    "Logs in with the prepared admin account.",
    "Sees overview, logs and suspicious frames.",
    "A user cannot open these pages.",
    "The code groups people. It is not a second password.",
], 18)

# 9 Functional
s = new()
chrome(s, "FUNCTIONAL REQUIREMENTS", "What each actor can do", 9)
text(s, 0.6, 1.3, 5.8, 0.45, "User functions", 22, True, NAVY)
text(s, 6.9, 1.3, 5.8, 0.45, "Admin functions", 22, True, NAVY)
bullets(s, 0.6, 1.9, 5.8, 4.8, [
    "Register with username, email and password.",
    "Enter an organization code, or leave it blank.",
    "Enroll one webcam frame as a 128-number vector.",
    "Log in and allow the camera once.",
    "Keep working while the check repeats.",
], 18)
bullets(s, 6.9, 1.9, 5.8, 4.8, [
    "Open the admin overview.",
    "Read logs of match, mismatch, no face, login and logout.",
    "Open a failed frame when one was saved.",
    "See registered users.",
    "A normal user is refused these routes.",
], 18)

# 10 Architecture
s = new()
chrome(s, "SYSTEM DESIGN", "System architecture", 10)
bullets(s, 0.6, 1.45, 12, 4.6, [
    "Browser — user dashboard or admin pages. The extension captures the frame.",
    "Node.js API — Express 5. Login uses JWT. Socket.io can push a live event.",
    "Face engine — Python, Flask, OpenCV and dlib. It returns match, mismatch, or no face.",
    "Database — MongoDB Atlas stores the user, the vector, the events and a failed frame.",
], 20)
text(s, 0.6, 5.9, 12, 0.8, "The browser talks only to Node. Node talks to MongoDB and to the Python engine.", 18, False, INK)

# 11 Use case
s = new()
chrome(s, "UML", "Use case diagram", 11)
box(s, 2.55, 1.2, 10.3, 5.7, WHITE, NAVY)
text(s, 2.7, 1.28, 2.5, 0.28, "EBMS", 14, True, NAVY)
actor(s, 0.2, 1.85, "User")
actor(s, 0.2, 4.45, "Admin")
cases = [
    (2.9, 1.5, "Register"),
    (2.9, 2.5, "Log in"),
    (2.9, 3.5, "Enrol face"),
    (2.9, 4.5, "Own dashboard"),
    (6.3, 5.15, "View logs"),
    (6.3, 6.05, "Review frame"),
    (9.1, 2.2, "Verify face"),
    (9.1, 3.5, "Lock the tab"),
]
for x, y, label in cases:
    oval(s, x, y, 2.4, 0.82, WHITE, NAVY)
    text(s, x + 0.06, y + 0.16, 2.28, 0.5, label, 14, True, NAVY, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
for y in (1.91, 2.91, 3.91, 4.91):
    line(s, 1.1, y, 2.9, y, NAVY, 1.15)
line(s, 1.1, 5.56, 6.3, 5.56, NAVY, 1.25)
line(s, 1.1, 6.46, 6.3, 6.46, NAVY, 1.25)
line(s, 10.3, 3.02, 10.3, 3.5, NAVY, 1.25, True)
text(s, 10.4, 3.05, 1.15, 0.35, "include", 12, False, MUTED)

# 12 Activity
s = new()
chrome(s, "UML", "Activity diagram", 12)
flow = [
    (0.4, "Start"),
    (2.15, "Log in"),
    (3.9, "Password valid?"),
    (5.85, "Enrol if needed"),
    (7.8, "Wait 10 seconds"),
    (9.7, "Take one frame"),
    (11.4, "d < 0.6 ?"),
]
for x, label in flow:
    oval(s, x, 1.7, 1.6, 0.85, WHITE, NAVY)
    text(s, x + 0.05, 1.85, 1.5, 0.55, label, 12, True, NAVY, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
for i in range(len(flow) - 1):
    x1 = flow[i][0] + 1.6
    x2 = flow[i + 1][0]
    line(s, x1, 2.12, x2, 2.12, NAVY, 1.25, True)
box(s, 0.5, 3.3, 6.0, 3.2, PALE, LINE)
box(s, 6.8, 3.3, 6.0, 3.2, WHITE, LINE)
text(s, 0.75, 3.5, 5.5, 0.4, "Yes, same person", 18, True, NAVY)
bullets(s, 0.8, 4.1, 5.4, 2.1, [
    "The active tab stays open.",
    "An event can be written.",
    "The timer starts again.",
], 16)
text(s, 7.05, 3.5, 5.5, 0.4, "No, or no face", 18, True, NAVY)
bullets(s, 7.1, 4.1, 5.4, 2.1, [
    "The active tab is covered.",
    "The event is saved.",
    "A failed frame may be saved for the admin.",
], 16)

# 13 Sequence
s = new()
chrome(s, "UML", "Sequence diagram", 13)
names = ["User", "Extension", "Node API", "Flask", "MongoDB", "Admin"]
xs = [0.7, 2.7, 4.7, 6.7, 8.7, 10.7]
for x, name in zip(xs, names):
    box(s, x, 1.2, 1.55, 0.48, NAVY, None)
    text(s, x, 1.28, 1.55, 0.34, name, 12, True, WHITE, PP_ALIGN.CENTER)
    line(s, x + 0.78, 1.68, x + 0.78, 6.85, LINE, 1.25)
msgs = [
    (0, 1, 2.05, "log in"),
    (1, 2, 2.7, "frame, every 10 s"),
    (2, 4, 3.35, "read stored vector"),
    (2, 3, 4.0, "encode and compare"),
    (3, 2, 4.65, "match, mismatch, or no face"),
    (2, 1, 5.3, "cover the active tab"),
    (2, 5, 5.95, "event is available to admin"),
]
for a, b, y, label in msgs:
    x1 = xs[a] + 0.78
    x2 = xs[b] + 0.78
    line(s, x1, y, x2, y, NAVY, 1.25, True)
    left = min(x1, x2) + 0.08
    text(s, left, y - 0.28, abs(x2 - x1) - 0.1, 0.26, label, 11, False, INK)

# 14 State — one heading only
s = new()
chrome(s, None, "State Transition Diagram", 14)
oval(s, 0.6, 1.7, 2.8, 1.15, WHITE, NAVY)
text(s, 0.7, 1.95, 2.6, 0.7, "Active\nmonitoring", 16, True, NAVY, PP_ALIGN.CENTER)
oval(s, 5.2, 1.7, 2.8, 1.15, WHITE, NAVY)
text(s, 5.3, 2.05, 2.6, 0.5, "Verifying", 16, True, NAVY, PP_ALIGN.CENTER)
oval(s, 9.7, 1.7, 2.8, 1.15, WHITE, NAVY)
text(s, 9.8, 1.95, 2.6, 0.7, "Tab covered", 16, True, NAVY, PP_ALIGN.CENTER)
oval(s, 5.2, 4.7, 2.8, 1.15, WHITE, NAVY)
text(s, 5.3, 4.95, 2.6, 0.7, "Terminated", 16, True, NAVY, PP_ALIGN.CENTER)
line(s, 3.4, 2.1, 5.2, 2.1, NAVY, 1.5, True)
text(s, 3.7, 1.72, 1.2, 0.28, "every 10 s", 12, False, INK, PP_ALIGN.CENTER)
line(s, 5.2, 2.55, 3.4, 2.55, NAVY, 1.5, True)
text(s, 3.7, 2.6, 1.2, 0.28, "match", 12, False, INK, PP_ALIGN.CENTER)
line(s, 8.0, 2.27, 9.7, 2.27, NAVY, 1.5, True)
text(s, 8.05, 1.9, 1.5, 0.28, "no match", 12, False, INK, PP_ALIGN.CENTER)
line(s, 11.1, 1.7, 11.1, 1.38, NAVY, 1.25)
line(s, 11.1, 1.38, 2.0, 1.38, NAVY, 1.25)
line(s, 2.0, 1.38, 2.0, 1.7, NAVY, 1.35, True)
text(s, 4.6, 1.05, 2.6, 0.28, "face returns", 12, False, INK, PP_ALIGN.CENTER)
line(s, 2.0, 2.85, 5.6, 4.7, NAVY, 1.35, True)
text(s, 2.3, 3.6, 1.2, 0.28, "logout", 12, False, INK)
line(s, 11.1, 2.85, 7.6, 4.7, NAVY, 1.35, True)
text(s, 9.3, 3.6, 1.2, 0.28, "logout", 12, False, INK)

# 15 DFD
s = new()
chrome(s, "DATA FLOW", "Level 1 data flow diagram", 15)
# entities
box(s, 0.35, 1.45, 2.1, 0.8, WHITE, NAVY)
text(s, 0.4, 1.65, 2.0, 0.4, "User", 16, True, NAVY, PP_ALIGN.CENTER)
box(s, 10.55, 5.35, 2.3, 0.75, WHITE, NAVY)
text(s, 10.6, 5.52, 2.2, 0.4, "Admin", 16, True, NAVY, PP_ALIGN.CENTER)
procs = [
    (3.2, 1.35, "1.0", "Log in"),
    (6.0, 1.35, "2.0", "Enrol face"),
    (8.8, 1.35, "3.0", "Verify"),
    (6.0, 3.55, "4.0", "Cover tab"),
    (8.8, 3.55, "5.0", "Write event"),
]
for x, y, num, name in procs:
    oval(s, x, y, 1.7, 1.15, WHITE, NAVY)
    text(s, x + 0.05, y + 0.18, 1.6, 0.3, num, 12, True, NAVY, PP_ALIGN.CENTER)
    text(s, x + 0.05, y + 0.5, 1.6, 0.4, name, 14, True, NAVY, PP_ALIGN.CENTER)
# stores as open bars
def store(slide, x, y, label):
    line(slide, x, y, x + 2.3, y, NAVY, 1.75)
    line(slide, x, y + 0.55, x + 2.3, y + 0.55, NAVY, 1.75)
    text(slide, x, y + 0.12, 2.3, 0.35, label, 12, True, NAVY, PP_ALIGN.CENTER)
store(s, 2.9, 2.72, "D1  Users")
store(s, 10.7, 1.55, "D2  Vectors")
store(s, 10.7, 4.15, "D3  Events")
line(s, 2.45, 1.85, 3.2, 1.85, NAVY, 1.25, True)
line(s, 4.05, 2.5, 4.05, 2.72, NAVY, 1.25, True)
line(s, 4.9, 1.9, 6.0, 1.9, NAVY, 1.25, True)
line(s, 7.7, 1.9, 8.8, 1.9, NAVY, 1.25, True)
line(s, 10.5, 1.85, 10.7, 1.8, NAVY, 1.25, True)
line(s, 9.65, 2.5, 6.85, 3.55, NAVY, 1.25, True)
line(s, 7.7, 4.1, 8.8, 4.1, NAVY, 1.25, True)
line(s, 10.5, 4.15, 10.7, 4.35, NAVY, 1.25, True)
line(s, 11.7, 4.7, 11.7, 5.35, NAVY, 1.25, True)
text(s, 0.4, 6.35, 12.4, 0.55, "Login writes D1. Enrol and verify use D2. A failed check covers the tab and writes D3. Admin reads D3.", 14, False, MUTED)

# 16 ERD vertical
s = new()
chrome(s, "DATABASE", "Entity relationship diagram", 16)
entity(s, 4.85, 1.15, 3.6, 1.7, "USER", ["username, email", "password hash", "role: user or admin", "organization code"])
diamond(s, 1.55, 3.15, 1.7, 0.85)
text(s, 1.6, 3.38, 1.6, 0.4, "has", 13, True, NAVY, PP_ALIGN.CENTER)
diamond(s, 5.8, 3.15, 1.7, 0.85)
text(s, 5.85, 3.38, 1.6, 0.4, "records", 13, True, NAVY, PP_ALIGN.CENTER)
diamond(s, 10.05, 3.15, 1.7, 0.85)
text(s, 10.1, 3.38, 1.6, 0.4, "flags", 13, True, NAVY, PP_ALIGN.CENTER)
entity(s, 0.4, 4.35, 3.9, 1.85, "FACIAL ENCODING", ["one per user", "128 numbers", "user id"])
entity(s, 4.7, 4.35, 3.9, 1.85, "EVENT", ["many per user", "match, mismatch, no face", "login, logout, time"])
entity(s, 9.0, 4.35, 3.9, 1.85, "SUSPICIOUS FACE", ["many per user", "failed frame path", "time"])
# vertical lines from user to diamonds to children
line(s, 6.65, 2.85, 6.65, 3.15, NAVY, 1.25)
line(s, 6.65, 3.15, 2.4, 3.15, NAVY, 1.25)
line(s, 6.65, 3.15, 10.9, 3.15, NAVY, 1.25)
line(s, 2.4, 4.0, 2.4, 4.35, NAVY, 1.25, True)
line(s, 6.65, 4.0, 6.65, 4.35, NAVY, 1.25, True)
line(s, 10.9, 4.0, 10.9, 4.35, NAVY, 1.25, True)
text(s, 2.5, 3.0, 0.4, 0.25, "1", 12, True, NAVY)
text(s, 6.75, 3.0, 0.4, 0.25, "1", 12, True, NAVY)
text(s, 10.45, 3.0, 0.4, 0.25, "1", 12, True, NAVY)
text(s, 2.5, 4.05, 0.4, 0.25, "1", 12, True, NAVY)
text(s, 6.75, 4.05, 0.4, 0.25, "N", 12, True, NAVY)
text(s, 11.0, 4.05, 0.4, 0.25, "N", 12, True, NAVY)
text(s, 0.45, 6.4, 12.4, 0.5, "One user has one encoding. The same user can have many events and many failed frames.", 14, False, MUTED)

# 17 Tools
s = new()
chrome(s, "IMPLEMENTATION", "Tools and technologies", 17)
bullets(s, 0.6, 1.45, 12, 4.4, [
    "Frontend — React 18, Vite, Tailwind CSS, Chrome extension.",
    "Backend — Node.js, Express 5, JWT, Socket.io.",
    "Face engine — Python 3.11, Flask, OpenCV, dlib.",
    "Data and tools — MongoDB Atlas, bcrypt, VS Code, Postman.",
], 22)
text(s, 0.6, 5.7, 12, 0.9, "Path: the extension sends a frame to the Node API. Node reads MongoDB and calls Flask. The browser does not call Python.", 18, False, INK)

# 18 Limitations — bullets, no boundaries, no liveness card
s = new()
chrome(s, "LIMITATIONS", "System limitations", 18)
limits = [
    "Dim light, glare, or a face turned far to the side can fail the check.",
    "The cover is placed on the Chrome tab that is in front. Other tabs stay as they were.",
    "The whole computer is not locked. A Chrome extension cannot lock Windows.",
    "The organization code only names a group. It does not hide one group from an admin who has the admin password.",
    "The match uses distance under 0.6. This build does not publish a separate accuracy percentage.",
]
bullets(s, 0.6, 1.5, 12, 5.2, [f"{i + 1}.  {item}" for i, item in enumerate(limits)], 20)

# 19 Conclusion
s = new()
chrome(s, "CONCLUSION", "Conclusion", 19)
done = [
    "The check continues after login, every 10 seconds.",
    "A match is a distance under 0.6 against the stored 128 numbers.",
    "The user sees a personal dashboard. The admin sees logs and failed frames.",
    "The active Chrome tab is covered when the enrolled face is missing.",
]
text(s, 0.5, 1.25, 12, 0.4, "What the system does", 20, True, NAVY)
bullets(s, 0.55, 1.75, 12, 2.4, done, 17)
text(s, 0.5, 4.3, 12, 0.4, "What can be added later", 20, True, NAVY)
bullets(s, 0.55, 4.8, 12, 2.0, [
    "A Windows-level lock, so the whole computer stops, not only the front tab.",
    "A direct alert to the admin when a failed frame is saved.",
], 17)

# 20 Thanks
s = new()
box(s, 0, 0, 13.333, 0.12, NAVY, None)
box(s, 0, 7.38, 13.333, 0.12, NAVY, None)
text(s, 0.7, 1.8, 12, 0.8, "Thank you", 44, True, NAVY)
text(s, 0.7, 2.8, 12, 0.5, "Questions", 28, False, INK)
box(s, 0.7, 3.6, 2.2, 0.045, NAVY, None)
text(s, 0.7, 4.0, 11, 1.2, "Muhammad Saqib  ·  Waqas Ali\nSupervisor: Waseem Akram\nCOMSATS University Islamabad, Vehari Campus", 20, False, INK)
text(s, 0.7, 5.6, 11, 0.4, "Efficient Biometric and Monitoring System", 16, True, NAVY)

prs.save(OUT)
print("slides", len(prs.slides))
