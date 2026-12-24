#!/usr/bin/env python3
"""Builds the seven CVs in public/resumes from one set of facts.

Edit the facts below, then run:  python cv/build.py
Needs Google Chrome or Microsoft Edge for the PDF step.
"""
import html
import os
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "resumes"

CONTACT = [
    ("Lagos, Nigeria", None),
    ("apexheightgames.valor@gmail.com", "mailto:apexheightgames.valor@gmail.com"),
    ("davidowu.tech", "https://www.davidowu.tech"),
    ("github.com/manofval0r", "https://github.com/manofval0r"),
    ("linkedin.com/in/david-idowu", "https://www.linkedin.com/in/david-idowu"),
]

# ---------------------------------------------------------------- experience
JOBS = {
    "coit": ("Software Engineer", "Coit", "2026 to present", [
        "Main engineer on a booking marketplace for barbers, nail techs and trainers: Expo app, Next.js admin and booking page, Supabase database.",
        "Wrote the Stripe Connect payment logic (charges, refunds, payouts) with a ledger kept in whole cents.",
        "Set up a release check that compares the live database with the code and runs the money tests.",
    ]),
    "axa": ("AI Transformation Intern", "AXA Mansard Nigeria", "Jul 2026 to Sep 2026", [
        "Built the AI Literacy and Readiness Index in Power BI, with the Power Query dataset that feeds it.",
        "Automated vendor reminders in Power Automate and recovered a failed weekend run. Progress on vendor automation was reported to the CEO.",
        "Ran the emails for a company data hackathon and wrote the team's research report on adopting AI.",
    ]),
    "hashebi": ("Contract Web Developer", "Hashebi Global Services", "Jan 2026 to Feb 2026", [
        "Took a construction firm's website from first call to launch in Next.js, alone, on a fixed contract.",
        "Handled scope, design, every revision and the handover directly with the client.",
    ]),
    "klos": ("Front-end Developer", "Klo's House of Fashion", "Aug 2025 to present", [
        "Built the online shop in HTML, CSS and JavaScript with GSAP, with no build step to maintain.",
        "Rebuilt its look when the client wanted something quieter, and fixed mobile layout problems on product pages.",
    ]),
    "sidedish": ("Full-stack Developer", "Sidedish Foods", "Apr 2025 to present", [
        "Built online ordering on Node.js and Express: menu, basket, checkout, accounts and order management.",
        "Secured sign-in with hashed passwords, server-checked Google sign-in and limits on repeated attempts.",
    ]),
    "wp": ("Contract WordPress Developer", "Susan Gilleran, Calculus Learning Center", "2026", [
        "Built a course website in WordPress and Elementor with a password-protected student area, tuition payment through MemberPress and Stripe, and a wpForo forum.",
        "Set up email delivery, scheduled backups and security monitoring, and moved more than 320 documents into the media library.",
        "Handed over with written documentation and training so the client can run the site.",
    ]),
    "wisdom": ("WordPress Developer (team project)", "Wisdom Trust, charity", "Jan 2026 to present", [
        "Contribute page layouts, theme changes, the contact form and mobile styling in a small developer team.",
    ]),
    "lead": ("Hackathon Team Lead", "Undefined Variables, NUTM", "2024 to present", [
        "Led a student team through two university hackathons, building EMIA, a microinsurance platform with a chatbot and dynamic pricing.",
    ]),
}

# ---------------------------------------------------------------- projects
PROJECTS = {
    "coit": ("Coit", "Expo, Next.js, Supabase, Stripe Connect", [
        "Booking and payments marketplace, in staging with Stripe in test mode.",
    ]),
    "jadaraya": ("Jadaraya", "TypeScript, Next.js, Expo, Firebase, Python", [
        "Language app teaching Hausa and Yoruba. My own product, before release.",
        "Web and phone share one package for lessons, marking and review scheduling. Lessons finished offline sync later, once and in order.",
    ]),
    "annie": ("Annie", "TypeScript, React, Hono, Cloudflare Workers, D1", [
        "Personal agent on the web and Telegram. Irreversible actions need a one-time approval the server checks, and the model never sees tokens.",
        "All 30 cases in its attack test pack pass, including 20 official hackathon files. 166 automated tests.",
    ]),
    "waywarrd": ("Waywarrd", "Expo, React Native, Cloudflare Durable Objects", [
        "Word and trivia game for two to ten players, playable in the browser. The server keeps the turn clock for every phone.",
    ]),
    "koji": ("Koji", "Expo, React Native, Express, Supabase, OpenRouter", [
        "Student planner that turns a chat message into a proposed change and writes nothing until you agree. Preview builds.",
    ]),
    "supplai": ("Supplai", "Expo, Next.js, Fastify, Supabase", [
        "Team lead. Prototype that lets clinics share essential medicines by app or text message, with a minimum stock floor and a handover code.",
    ]),
    "ontrack": ("OnTrack", "Expo, React, Django, Supabase", [
        "Mobile lead on a team build. Goals spoken aloud become trackers; plain Python works out the score.",
    ]),
    "doclens": ("DocLens", "Python, FastAPI, YOLO11, Next.js", [
        "Reads documents from photos. Widening the training data took accuracy on unfamiliar photos from 66.7% to 93.9% in my own test.",
    ]),
    "whatsnext": ("What's Next", "React, Django, PostgreSQL, Celery, Redis, Gemini API", [
        "Live app that builds a learning roadmap for people starting in tech. Slow AI requests run in the background so pages do not time out.",
    ]),
    "hashebi": ("Hashebi Global Services", "Next.js, TypeScript, Tailwind CSS", [
        "Company website with a filterable project gallery and a validated contact form. hashebiglobal.com",
    ]),
    "klos": ("Klo's House of Fashion", "HTML, CSS, JavaScript, GSAP", [
        "Online shop for a fashion house. kloshouse.vercel.app",
    ]),
    "sidedish": ("Sidedish Foods", "Node.js, Express, JavaScript", [
        "Menu, ordering and accounts for a food business in Kano. sidedishfoodsweb.vercel.app",
    ]),
    "voice": ("VoicePatches Consulting", "HTML, CSS, JavaScript", [
        "Website for a speech therapy practice. voicepatches.vercel.app",
    ]),
}

EDUCATION = (
    "B.Sc. Cybersecurity Science", "Nigerian University of Technology and Management (NUTM), Lagos", "2024 to present",
    "Network and application security, cryptography, secure design and threat modelling.",
)

CERTS = {
    "agent": "Claude Code 4: Agentic Coding for Professional Developers, LinkedIn Learning, 2026",
    "aisw": "AI-Powered Software Development: Coding, Testing, and System Design, LinkedIn Learning, 2026",
    "copilot": "Advanced Prompting with GitHub Copilot, LinkedIn Learning, 2026",
    "fluency": "AI Fluency for Students, LinkedIn Learning, 2026",
    "rwd": "Responsive Web Design, freeCodeCamp, 2025",
    "git": "Learning Git and GitHub, LinkedIn Learning, 2025",
}

AGENTS = ("Agent tooling", "Claude Code, Antigravity, OpenCode, GitHub Copilot")

# ---------------------------------------------------------------- the seven
CVS = {
    "SWE_David_Idowu.pdf": dict(
        headline="Agentic Software Engineer",
        summary="I build mobile apps, websites and whole products with coding agents. They write quickly. I decide what gets built, read what comes back and test it before it ships. Studying Cybersecurity Science, which shows in how I handle money, access rules and secrets.",
        skills=[("Languages", "TypeScript, JavaScript, Python, SQL"),
                ("Web and mobile", "React, Next.js, React Native, Expo, Tailwind CSS"),
                ("Backend and data", "Node.js, Django, PostgreSQL, Supabase, Cloudflare Workers, Firebase"),
                ("Security", "Row-level security, OAuth, password hashing, rate limiting, secret handling"),
                AGENTS],
        jobs=["coit", "axa", "hashebi", "klos", "sidedish", "lead"],
        projects=["jadaraya", "annie", "waywarrd", "supplai"],
        certs=["agent", "aisw", "rwd", "git"],
    ),
    "Full Stack Developer.pdf": dict(
        headline="Full-stack Developer",
        summary="I take web and mobile products from the database to the screen: a booking marketplace with real payment rules, online ordering for a food business, and client websites from first call to launch. I work with coding agents and test what they write.",
        skills=[("Languages", "TypeScript, JavaScript, Python, SQL, HTML, CSS"),
                ("Front end", "React, Next.js, React Native, Tailwind CSS, Framer Motion, GSAP"),
                ("Back end", "Node.js, Express, Django, Django REST Framework, Hono"),
                ("Data", "PostgreSQL, Supabase, Firebase, Cloudflare D1, MongoDB, Redis"),
                ("Delivery", "Git, GitHub, Vercel, Render, Cloudflare"),
                AGENTS],
        jobs=["coit", "hashebi", "klos", "sidedish", "axa", "lead"],
        projects=["jadaraya", "annie", "whatsnext", "supplai"],
        certs=["agent", "aisw", "rwd", "git"],
    ),
    "AI Product Engineer.pdf": dict(
        headline="AI Product Engineer",
        summary="I build products around language models and agents, with the limits written in code: structured proposals a person approves, server-checked permissions, and scores the model cannot change.",
        skills=[("Model work", "Structured output, output validation, tool use, approval gates, prompt-injection filtering"),
                ("Models and APIs", "Claude, Gemini API, OpenRouter"),
                ("Product stack", "TypeScript, Python, React, Next.js, Expo, Node.js, Django"),
                ("Data and hosting", "PostgreSQL, Supabase, Cloudflare Workers and D1, Vercel, Render"),
                AGENTS],
        jobs=["axa", "coit", "hashebi", "sidedish", "lead"],
        projects=["annie", "koji", "jadaraya", "doclens", "whatsnext"],
        certs=["agent", "aisw", "copilot", "fluency"],
    ),
    "Mobile Developer.pdf": dict(
        headline="Mobile Developer",
        summary="I build React Native and Expo apps: booking and payments, language lessons that work offline, a party game and a student planner. I test gestures and layouts on real phones.",
        skills=[("Mobile", "React Native, Expo, Expo Router, Reanimated, offline queues, over-the-air updates"),
                ("Auth and payments", "Supabase Auth and row-level security, Firebase, Stripe Connect"),
                ("Web and back end", "TypeScript, Next.js, Node.js, Django, PostgreSQL"),
                AGENTS],
        jobs=["coit", "sidedish", "hashebi", "lead"],
        projects=["jadaraya", "waywarrd", "koji", "ontrack", "supplai"],
        certs=["agent", "aisw", "git"],
    ),
    "Web Developer.pdf": dict(
        headline="Web Developer",
        summary="I design and build websites for businesses and keep them running: a construction firm, a fashion shop, a food business and a therapy practice. I use TypeScript and Next.js, or plain HTML, CSS and JavaScript when that is easier to maintain.",
        skills=[("Languages", "HTML, CSS, JavaScript, TypeScript, Python"),
                ("Front end", "Next.js, React, Tailwind CSS, GSAP, Framer Motion, responsive design"),
                ("Back end", "Node.js, Express, Django, PostgreSQL, Supabase"),
                ("Delivery", "Git, GitHub, Vercel, Render"),
                AGENTS],
        jobs=["hashebi", "klos", "sidedish", "coit", "lead"],
        projects=["hashebi", "klos", "sidedish", "voice", "whatsnext"],
        certs=["rwd", "git", "agent", "aisw"],
    ),
    "Vibe Coder and AI Developer Resume.pdf": dict(
        headline="AI Developer",
        summary="I build prototypes and products quickly with coding agents, then slow down where it matters: reading the changes, testing them and keeping the model away from secrets.",
        skills=[AGENTS,
                ("Working method", "Branch and pull request per change, automated tests, merge approval, written notes on what was not tested"),
                ("Model work", "Claude, Gemini API, OpenRouter, structured output validation"),
                ("Stack", "TypeScript, Python, Next.js, Expo, Node.js, Django, PostgreSQL, Cloudflare Workers")],
        jobs=["coit", "axa", "hashebi", "sidedish", "lead"],
        projects=["jadaraya", "annie", "waywarrd", "doclens", "koji"],
        certs=["agent", "aisw", "copilot", "fluency"],
    ),
    "Wordpress oriented Web Developer.pdf": dict(
        headline="WordPress and Web Developer",
        summary="I build client websites in WordPress and Elementor, and custom sites in HTML, CSS, JavaScript and Next.js. I hand over with documentation so the owner can run the site.",
        skills=[("WordPress", "Theme customisation, Elementor, MemberPress, wpForo, WP Mail SMTP, UpdraftPlus, Wordfence"),
                ("Front end", "HTML, CSS, JavaScript, PHP, responsive design"),
                ("Hosting", "DreamHost, cPanel, FTP, backups, security setup"),
                ("Also", "Next.js, React, Tailwind CSS, Node.js, Git")],
        jobs=["wp", "wisdom", "hashebi", "klos", "sidedish"],
        projects=["hashebi", "klos", "sidedish", "voice"],
        certs=["rwd", "git", "aisw"],
    ),
}

CSS = """
@page { size: A4; margin: 13mm 15mm; }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font: 9.6pt/1.42 "Segoe UI", Calibri, Arial, sans-serif; color: #1a2233; }
a { color: inherit; text-decoration: none; }
h1 { font-size: 21pt; line-height: 1.1; color: #14233f; }
.headline { font-size: 11.5pt; font-weight: 600; color: #2b4a7e; margin-top: 1mm; }
.contact { font-size: 8.8pt; color: #4a5568; margin-top: 1.5mm; }
.contact span + span::before { content: "  |  "; white-space: pre; color: #9aa5b5; }
h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: .08em; color: #2b4a7e;
     border-bottom: 1px solid #c5cedc; padding-bottom: .8mm; margin: 4.2mm 0 2mm; break-after: avoid; }
.item { break-inside: avoid; margin-bottom: 2.4mm; }
.row { display: flex; justify-content: space-between; gap: 6mm; }
.row b { color: #14233f; }
.row i { font-style: normal; color: #5a6579; white-space: nowrap; font-size: 8.8pt; }
ul { padding-left: 4.2mm; margin-top: .6mm; }
li { margin-bottom: .3mm; }
dl { display: grid; grid-template-columns: 31mm 1fr; row-gap: .6mm; }
dt { font-weight: 600; color: #14233f; }
"""

E = html.escape


def item(title, sub, right, bullets):
    head = f"<b>{E(title)}</b>" + (f", {E(sub)}" if sub else "")
    lis = "".join(f"<li>{E(b)}</li>" for b in bullets)
    return f'<div class="item"><div class="row"><span>{head}</span><i>{E(right)}</i></div><ul>{lis}</ul></div>'


def render(cv):
    contact = "".join(
        f'<span><a href="{href}">{E(text)}</a></span>' if href else f"<span>{E(text)}</span>"
        for text, href in CONTACT)
    skills = "".join(f"<dt>{E(k)}</dt><dd>{E(v)}</dd>" for k, v in cv["skills"])
    jobs = "".join(item(*JOBS[j]) for j in cv["jobs"])
    projects = "".join(item(PROJECTS[p][0], "", PROJECTS[p][1], PROJECTS[p][2]) for p in cv["projects"])
    certs = "".join(f"<li>{E(CERTS[c])}</li>" for c in cv["certs"])
    degree, school, dates, focus = EDUCATION
    return (
        f'<!doctype html><html lang="en"><head><meta charset="utf-8">'
        f'<title>David Idowu, {E(cv["headline"])}</title><style>{CSS}</style></head><body>'
        f'<h1>David Idowu</h1><p class="headline">{E(cv["headline"])}</p><p class="contact">{contact}</p>'
        f'<h2>Summary</h2><p>{E(cv["summary"])}</p>'
        f'<h2>Skills</h2><dl>{skills}</dl>'
        f'<h2>Experience</h2>{jobs}'
        f'<h2>Projects</h2>{projects}'
        f'<h2>Education</h2>{item(degree, school, dates, [focus])}'
        f'<h2>Certifications</h2><ul>{certs}</ul></body></html>'
    )


def browser():
    for path in (
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ):
        if os.path.exists(path):
            return path
    sys.exit("Chrome or Edge not found")


def main():
    exe = browser()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for i, (name, cv) in enumerate(CVS.items()):
            page = tmp / f"cv{i}.html"
            page.write_text(render(cv), encoding="utf-8")
            target = OUT / name
            before = target.stat().st_mtime_ns if target.exists() else 0
            subprocess.run(
                [exe, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                 f"--user-data-dir={tmp / 'profile'}", f"--print-to-pdf={target}", page.as_uri()],
                check=True, capture_output=True, timeout=90)
            if not target.exists() or target.stat().st_mtime_ns == before:
                sys.exit(f"PDF was not written: {name}")
            print("wrote", name)


if __name__ == "__main__":
    main()
