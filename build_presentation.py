"""BioMonitor FYP defense deck — 12 widescreen slides."""
import os
from io import BytesIO
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn
from lxml import etree

ROOT = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ROOT, "frontend", "public", "images")
OUT = os.path.join(ROOT, "BioMonitor-FYP-Presentation.pptx")

NAVY = RGBColor(6, 20, 56)
NAVY2 = RGBColor(12, 36, 92)
BLUE = RGBColor(29, 78, 216)
TEAL = RGBColor(56, 189, 248)
WHITE = RGBColor(255, 255, 255)
INK = RGBColor(15, 23, 42)
MUTED = RGBColor(71, 85, 105)
SOFT = RGBColor(241, 245, 249)
LINE = RGBColor(226, 232, 240)
CARD = RGBColor(255, 255, 255)
AMBER = RGBColor(180, 83, 9)
ROSE = RGBColor(190, 18, 60)
GREEN = RGBColor(4, 120, 87)

W, H = Inches(13.333), Inches(7.5)


def crop(name, tw, th, focus=(0.5, 0.45)):
    im = Image.open(os.path.join(IMG, name)).convert("RGB")
    scale = max(tw / im.width, th / im.height)
    nw, nh = int(im.width * scale), int(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = max(0, min(nw - tw, int((nw - tw) * focus[0])))
    top = max(0, min(nh - th, int((nh - th) * focus[1])))
    im = im.crop((left, top, left + tw, top + th))
    buf = BytesIO()
    im.save(buf, format="JPEG", quality=88)
    buf.seek(0)
    return buf


def set_run(run, text, size, color, bold=False, font="Calibri"):
    run.text = text
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.name = font


def add_text(slide, l, t, w, h, text, size=18, color=INK, bold=False, align=PP_ALIGN.LEFT, font="Calibri", anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    tf.margin_top = Emu(0)
    tf.margin_bottom = Emu(0)
    try:
        tf._txBody.bodyPr.set("anchor", {MSO_ANCHOR.TOP: "t", MSO_ANCHOR.MIDDLE: "ctr", MSO_ANCHOR.BOTTOM: "b"}[anchor])
    except Exception:
        pass
    p = tf.paragraphs[0]
    p.alignment = align
    p.space_before = Pt(0)
    p.space_after = Pt(0)
    set_run(p.add_run() if p.runs else p.runs[0] if False else _ensure_run(p), text, size, color, bold, font)
    return box


def _ensure_run(p):
    if p.runs:
        return p.runs[0]
    return p.add_run()


def rect(slide, l, t, w, h, fill, line=None, radius=None):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE,
        Inches(l), Inches(t), Inches(w), Inches(h),
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill
    if line is None:
        shape.line.fill.background()
    else:
        shape.line.color.rgb = line
        shape.line.width = Pt(1)
    if radius is not None:
        try:
            shape.adjustments[0] = radius
        except Exception:
            pass
    # no shadow
    spPr = shape._element.spPr
    effect = spPr.find(qn("a:effectLst"))
    if effect is not None:
        spPr.remove(effect)
    return shape


def bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def footer(slide, n, dark=False):
    c = RGBColor(148, 163, 184) if dark else RGBColor(148, 163, 184)
    add_text(slide, 0.55, 7.12, 8, 0.28, "BioMonitor  ·  Efficient Biometric and Monitoring System", 11, c, False)
    add_text(slide, 11.4, 7.12, 1.4, 0.28, f"{n:02d}  /  12", 11, c, False, PP_ALIGN.RIGHT)


def kicker(slide, text, l=0.55, t=0.32):
    add_text(slide, l, t, 8, 0.28, text.upper(), 12, BLUE, True)


def title(slide, text, l=0.55, t=0.58, w=12):
    add_text(slide, l, t, w, 0.55, text, 32, NAVY, True)


prs = Presentation()
prs.slide_width = W
prs.slide_height = H
prs.core_properties.title = "Efficient Biometric and Monitoring System"
prs.core_properties.subject = "Final Year Project defense"
blank = prs.slide_layouts[6]


# ───────── 1 Title ─────────
s = prs.slides.add_slide(blank)
bg(s, NAVY)
rect(s, 0, 0, 0.18, 7.5, TEAL)
# right photo
pic = crop("young person webcam laptop close up.jpg", 900, 1125, (0.92, 0.38))
s.shapes.add_picture(pic, Inches(8.55), Inches(0), Inches(4.78), Inches(7.5))
rect(s, 7.7, 0, 1.3, 7.5, NAVY)  # fade edge is a hard band; keep photo clean instead
# remove the band — a navy strip over the photo edge looks like a block. Leave photo full.
# Actually the band covers the seam. OK.

logo = os.path.join(IMG, "logo.png")
if os.path.exists(logo):
    s.shapes.add_picture(logo, Inches(0.62), Inches(0.48), Inches(0.62), Inches(0.62))
add_text(s, 1.4, 0.58, 5, 0.4, "BIOMONITOR", 18, WHITE, True)
add_text(s, 0.62, 1.7, 7.2, 0.32, "FINAL YEAR PROJECT", 13, TEAL, True)
add_text(s, 0.62, 2.15, 7.4, 2.1, "Efficient Biometric\nand Monitoring System", 40, WHITE, True)
add_text(s, 0.62, 4.45, 6.8, 0.9, "Continuous face verification for the person sitting at the screen — exams, offices, and shared computers.", 18, RGBColor(203, 213, 225), False)
rect(s, 0.62, 5.6, 2.2, 0.06, TEAL)
add_text(s, 0.62, 5.9, 7, 0.7, "Web app   ·   Chrome extension   ·   128-D face engine\nbiomonitor.site", 16, WHITE, False)
add_text(s, 0.62, 6.9, 7, 0.3, "Final year defense  ·  2026", 13, RGBColor(148, 163, 184), False)


# ───────── 2 Problem ─────────
s = prs.slides.add_slide(blank)
bg(s, SOFT)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "01   —   Problem statement")
title(s, "A password cannot tell who is at the desk")
problems = [
    ("01", "Walk-away sessions", "A user logs in and leaves. The session stays open, and the next person inherits the screen."),
    ("02", "Proxy in online exams", "The enrolled student can hand the seat to someone else. A one-time login never notices."),
    ("03", "Video is the wrong record", "CCTV stores hours of footage. It is heavy, late, and not tied to the account that is open."),
    ("04", "Identity is checked once", "Most systems authenticate at login only. After that, the machine trusts whoever is sitting there."),
]
for i, (num, head, body) in enumerate(problems):
    col = i % 2
    row = i // 2
    x = 0.55 + col * 6.35
    y = 1.7 + row * 2.45
    rect(s, x, y, 6.05, 2.25, WHITE, radius=0.08)
    rect(s, x, y, 0.1, 2.25, TEAL if i % 2 == 0 else BLUE)
    add_text(s, x + 0.4, y + 0.28, 1.2, 0.4, num, 20, BLUE, True)
    add_text(s, x + 0.4, y + 0.78, 5.3, 0.45, head, 20, NAVY, True)
    add_text(s, x + 0.4, y + 1.28, 5.3, 0.75, body, 15, MUTED, False)
footer(s, 2)


# ───────── 3 Objectives ─────────
s = prs.slides.add_slide(blank)
bg(s, WHITE)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "02   —   Objectives")
title(s, "What the system is built to do")
objectives = [
    ("Register once", "Turn one clear webcam frame into a 128-number face encoding and store that, not a photo album."),
    ("Keep checking", "Confirm, about every 5 seconds, that the enrolled person is still in front of the camera."),
    ("Lock the screen", "Blur the display when the face leaves, or when a different person sits down."),
    ("Protect the exam", "Flag a seat swap so an administrator can see who was at the machine."),
    ("Leave an audit", "Write each verification to a log the admin dashboard can show live."),
]
for i, (head, body) in enumerate(objectives):
    y = 1.55 + i * 1.02
    rect(s, 0.55, y, 12.2, 0.9, SOFT, radius=0.06)
    circ = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(0.78), Inches(y + 0.2), Inches(0.5), Inches(0.5))
    circ.fill.solid()
    circ.fill.fore_color.rgb = NAVY
    circ.line.fill.background()
    add_text(s, 0.78, y + 0.28, 0.5, 0.36, str(i + 1), 16, WHITE, True, PP_ALIGN.CENTER)
    add_text(s, 1.55, y + 0.12, 4.2, 0.66, head, 18, NAVY, True, anchor=MSO_ANCHOR.MIDDLE)
    add_text(s, 5.8, y + 0.14, 6.6, 0.64, body, 15, MUTED, False, anchor=MSO_ANCHOR.MIDDLE)
footer(s, 3)


# ───────── 4 Solution ─────────
s = prs.slides.add_slide(blank)
bg(s, SOFT)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "03   —   Proposed solution")
title(s, "BioMonitor stays with the session")
add_text(s, 0.55, 1.28, 12, 0.45, "One account, one enrolled face, and a check that continues after login.", 18, MUTED)
steps = [
    ("See", "The Chrome extension reads a single webcam frame in the background. It does not record a video."),
    ("Decide", "The Python engine turns the frame into a 128-D encoding and compares it with the face stored for that user."),
    ("Protect", "A match keeps the screen open. No face, or the wrong face, blurs the screen and writes an event."),
]
for i, (head, body) in enumerate(steps):
    x = 0.55 + i * 4.2
    rect(s, x, 2.0, 3.95, 2.55, WHITE, radius=0.08)
    rect(s, x, 2.0, 3.95, 0.1, TEAL if i == 0 else BLUE if i == 1 else NAVY)
    add_text(s, x + 0.28, 2.28, 3.4, 0.4, f"0{i+1}", 14, BLUE, True)
    add_text(s, x + 0.28, 2.68, 3.4, 0.5, head, 26, NAVY, True)
    add_text(s, x + 0.28, 3.3, 3.4, 1.0, body, 15, MUTED)
# bottom photo strip
pic = crop("university classroom computer students.jpg", 1600, 300, (0.5, 0.42))
s.shapes.add_picture(pic, Inches(0.55), Inches(4.8), Inches(12.2), Inches(2.05))
footer(s, 4)


# ───────── 5 Architecture ─────────
s = prs.slides.add_slide(blank)
bg(s, WHITE)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "04   —   Architecture")
title(s, "Four parts, one session")
add_text(s, 0.55, 1.25, 12, 0.4, "The browser never talks to the face engine directly. Node holds the account and calls Python.", 16, MUTED)

boxes = [
    (0.5, "Browser", "React + Vite\nChrome extension\nWebcam frame"),
    (3.55, "API", "Express on cPanel\nJWT login\nSocket.io live events"),
    (6.6, "Data", "MongoDB Atlas\nUser, encoding,\naudit event"),
    (9.65, "AI engine", "Flask + OpenCV\ndlib 128-D\nencode and compare"),
]
colors = [NAVY, BLUE, NAVY2, RGBColor(14, 116, 144)]
for (x, head, body), col in zip(boxes, colors):
    rect(s, x, 2.05, 2.85, 2.7, col, radius=0.08)
    add_text(s, x + 0.22, 2.25, 2.45, 0.5, head, 20, WHITE, True)
    add_text(s, x + 0.22, 2.9, 2.45, 1.5, body, 15, RGBColor(226, 232, 240))

add_text(s, 0.55, 5.0, 12.2, 0.35, "Request path", 14, BLUE, True)
path = [
    "1   Sign in on biomonitor.site",
    "2   Extension posts a frame to the API",
    "3   API asks the engine for a 128-D encoding",
    "4   API compares, then emits the result on Socket.io",
]
for i, line in enumerate(path):
    x = 0.5 + (i % 4) * 3.2
    rect(s, x, 5.5, 3.02, 1.15, SOFT, radius=0.08)
    add_text(s, x + 0.16, 5.7, 2.7, 0.8, line, 14, INK, False, anchor=MSO_ANCHOR.MIDDLE)
footer(s, 5)


# ───────── 6 How recognition works ─────────
s = prs.slides.add_slide(blank)
bg(s, SOFT)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "05   —   Face engine")
title(s, "A photo becomes 128 numbers")
pipeline = [
    ("Frame", "One webcam image, about every 5 seconds. Not a video file."),
    ("Find", "HOG face detection on CPU. The engine expects a single clear face."),
    ("Encode", "dlib writes a 128-D vector. That vector is what we store."),
    ("Compare", "Euclidean distance against the enrolled vector. Match if distance is under 0.6."),
]
for i, (head, body) in enumerate(pipeline):
    x = 0.5 + i * 3.2
    rect(s, x, 1.6, 3.02, 2.35, WHITE, radius=0.08)
    add_text(s, x + 0.2, 1.78, 2.6, 0.35, f"0{i+1}", 13, BLUE, True)
    add_text(s, x + 0.2, 2.15, 2.6, 0.45, head, 22, NAVY, True)
    add_text(s, x + 0.2, 2.7, 2.6, 1.0, body, 14, MUTED)

facts = [
    ("128-D", "Encoding length stored for each enrolled user."),
    ("0.6", "Distance threshold. Lower would be stricter."),
    ("~130 bytes", "Stored per user. The check itself keeps no photo."),
    ("Separate host", "dlib cannot run on shared cPanel, so the engine is its own service."),
]
for i, (head, body) in enumerate(facts):
    x = 0.5 + i * 3.2
    rect(s, x, 4.2, 3.02, 2.45, NAVY, radius=0.08)
    add_text(s, x + 0.2, 4.4, 2.6, 0.6, head, 22, TEAL, True)
    add_text(s, x + 0.2, 5.15, 2.6, 1.2, body, 14, RGBColor(226, 232, 240))
footer(s, 6)


# ───────── 7 Modules with pictures ─────────
s = prs.slides.add_slide(blank)
bg(s, WHITE)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "06   —   Modules")
title(s, "What a user actually gets")
modules = [
    ("young person webcam laptop close up.jpg", (0.92, 0.38), "Face check", "Background verification while the person works."),
    ("person walking away from laptop.jpg", (0.5, 0.4), "Screen blur", "The display locks when that person steps away."),
    ("university student exam laptop.jpg", (0.5, 0.28), "Exam watch", "The enrolled student has to stay at the desk."),
    ("security control room computer monitors.jpg", (0.5, 0.42), "Audit log", "Every result is a timestamped event for the admin."),
]
for i, (file, focus, head, body) in enumerate(modules):
    col = i % 2
    row = i // 2
    x = 0.5 + col * 6.4
    y = 1.55 + row * 2.65
    rect(s, x, y, 6.15, 2.45, SOFT, radius=0.08)
    pic = crop(file, 640, 420, focus)
    s.shapes.add_picture(pic, Inches(x + 0.15), Inches(y + 0.18), Inches(2.35), Inches(2.1))
    add_text(s, x + 2.7, y + 0.4, 3.2, 0.55, head, 20, NAVY, True)
    add_text(s, x + 2.7, y + 1.1, 3.2, 0.95, body, 15, MUTED)
footer(s, 7)


# ───────── 8 Where it fits ─────────
s = prs.slides.add_slide(blank)
bg(s, SOFT)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "07   —   Where it fits")
title(s, "Same check, three rooms")
places = [
    ("university classroom computer students.jpg", (0.5, 0.4), "University exams", "The person who enrolled is the person who sits the paper. A substitute is an event, not a silent login."),
    ("bank officer working on computer.jpg", (0.55, 0.25), "Staff workstations", "When the officer leaves the chair, the screen blurs until the enrolled face returns."),
    ("person chatting on laptop support.jpg", (0.5, 0.3), "Remote seats", "A shared or home machine only stays open for the account that was enrolled on it."),
]
for i, (file, focus, head, body) in enumerate(places):
    x = 0.45 + i * 4.25
    rect(s, x, 1.55, 4.05, 5.15, WHITE, radius=0.08)
    pic = crop(file, 760, 460, focus)
    s.shapes.add_picture(pic, Inches(x + 0.15), Inches(1.72), Inches(3.75), Inches(2.28))
    add_text(s, x + 0.25, 4.2, 3.55, 0.55, head, 20, NAVY, True)
    add_text(s, x + 0.25, 4.85, 3.55, 1.5, body, 15, MUTED)
footer(s, 8)


# ───────── 9 Stack ─────────
s = prs.slides.add_slide(blank)
bg(s, WHITE)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "08   —   Technology")
title(s, "The stack behind the check")
cols = [
    (NAVY, "Frontend", ["React 18 and Vite", "Tailwind CSS", "Axios and Socket.io client", "Chrome extension, Manifest V3", "Deployed on biomonitor.site"]),
    (BLUE, "Backend", ["Node.js and Express 5", "MongoDB Atlas", "JWT sessions", "Socket.io for live events", "Hosted on the same cPanel"]),
    (RGBColor(14, 116, 144), "AI engine", ["Python and Flask", "OpenCV", "dlib and face_recognition", "HOG model, CPU only", "Own service, not shared hosting"]),
]
for i, (col, head, items) in enumerate(cols):
    x = 0.5 + i * 4.25
    rect(s, x, 1.6, 4.02, 4.0, col, radius=0.08)
    add_text(s, x + 0.3, 1.82, 3.4, 0.5, head, 24, WHITE, True)
    body = "\n".join(items)
    # manual lines for spacing
    yy = 2.55
    for item in items:
        add_text(s, x + 0.3, yy, 3.4, 0.48, "·   " + item, 16, RGBColor(226, 232, 240))
        yy += 0.52
rect(s, 0.5, 5.85, 12.3, 0.95, SOFT, radius=0.08)
add_text(s, 0.75, 6.05, 11.8, 0.58, "Also in the product: a Groq-backed assistant on the home page, for setup and exam questions. It does not perform the face match.", 16, INK, False, anchor=MSO_ANCHOR.MIDDLE)
footer(s, 9)


# ───────── 10 Flow ─────────
s = prs.slides.add_slide(blank)
bg(s, SOFT)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "09   —   Walkthrough")
title(s, "From sign-up to a locked screen")
flow = [
    ("1", "Create account", "Name, email, password. Organization code is optional."),
    ("2", "Enroll the face", "One webcam frame. The engine returns the 128-D encoding."),
    ("3", "Open the extension", "Chrome asks for the camera once, then watches in the background."),
    ("4", "Work normally", "A match leaves the screen clear. The log records the pass."),
    ("5", "Step away", "No face, or another face, blurs the screen and raises an event."),
    ("6", "Admin reviews", "The dashboard shows the live session and the audit trail."),
]
for i, (n, head, body) in enumerate(flow):
    col = i % 3
    row = i // 3
    x = 0.5 + col * 4.25
    y = 1.6 + row * 2.55
    rect(s, x, y, 4.02, 2.35, WHITE, radius=0.08)
    circ = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x + 0.25), Inches(y + 0.28), Inches(0.52), Inches(0.52))
    circ.fill.solid()
    circ.fill.fore_color.rgb = NAVY
    circ.line.fill.background()
    add_text(s, x + 0.25, y + 0.38, 0.52, 0.36, n, 16, WHITE, True, PP_ALIGN.CENTER)
    add_text(s, x + 0.95, y + 0.34, 2.8, 0.45, head, 18, NAVY, True)
    add_text(s, x + 0.28, y + 1.1, 3.45, 0.95, body, 15, MUTED)
footer(s, 10)


# ───────── 11 Built ─────────
s = prs.slides.add_slide(blank)
bg(s, WHITE)
rect(s, 0, 0, 13.333, 0.12, NAVY)
kicker(s, "10   —   What is ready")
title(s, "What is ready to demonstrate")
ready = [
    ("Live site", "biomonitor.site serves the React app. The API is on api.biomonitor.site."),
    ("Accounts", "Sign up, sign in, and JWT-protected routes against MongoDB Atlas."),
    ("Face API", "Encode and verify endpoints. The Node API calls them. The browser does not."),
    ("Extension", "Manifest V3 worker, one-time camera permission, then a repeating check."),
    ("Admin view", "Socket.io pushes session and event updates to the dashboard."),
    ("Assistant", "Home-page chat for how the system works. Separate from the face match."),
]
for i, (head, body) in enumerate(ready):
    col = i % 2
    row = i // 2
    x = 0.5 + col * 6.4
    y = 1.55 + row * 1.7
    rect(s, x, y, 6.15, 1.52, SOFT, radius=0.08)
    rect(s, x, y, 0.1, 1.52, TEAL)
    add_text(s, x + 0.35, y + 0.22, 5.5, 0.4, head, 18, NAVY, True)
    add_text(s, x + 0.35, y + 0.7, 5.5, 0.65, body, 14, MUTED)
footer(s, 11)


# ───────── 12 Close ─────────
s = prs.slides.add_slide(blank)
bg(s, NAVY)
rect(s, 0, 0, 0.18, 7.5, TEAL)
add_text(s, 0.7, 0.4, 8, 0.3, "11   —   CLOSE", 13, TEAL, True)
add_text(s, 0.7, 0.85, 7.5, 0.7, "Conclusion", 32, WHITE, True)
add_text(s, 0.7, 1.65, 7.2, 1.3, "BioMonitor keeps checking the person at the screen, instead of trusting a password that was typed once. The record is a small encoding and an event log, not a stored video.", 16, RGBColor(226, 232, 240))

add_text(s, 0.7, 3.15, 6, 0.35, "Limitations", 16, TEAL, True)
limits = [
    "Very low light and side faces weaken HOG detection.",
    "A printed photo is not yet rejected. Liveness is future work.",
    "The AI engine cannot run on shared hosting, so it is a separate service.",
]
for i, line in enumerate(limits):
    add_text(s, 0.7, 3.6 + i * 0.42, 7.2, 0.4, "·   " + line, 15, RGBColor(203, 213, 225))

add_text(s, 0.7, 5.05, 6, 0.35, "Next", 16, TEAL, True)
add_text(s, 0.7, 5.45, 7.2, 0.8, "Blink or challenge-response liveness, a mobile client, and an always-on engine host.", 15, RGBColor(203, 213, 225))

pic = crop("university student exam laptop.jpg", 780, 1120, (0.45, 0.35))
s.shapes.add_picture(pic, Inches(8.7), Inches(0.45), Inches(4.15), Inches(5.95))
add_text(s, 0.7, 6.55, 7, 0.45, "Thank you. Questions.", 26, WHITE, True)
add_text(s, 8.7, 6.6, 4.15, 0.4, "biomonitor.site", 16, TEAL, True, PP_ALIGN.RIGHT)

prs.save(OUT)
print(OUT)
print("slides", len(prs.slides))
