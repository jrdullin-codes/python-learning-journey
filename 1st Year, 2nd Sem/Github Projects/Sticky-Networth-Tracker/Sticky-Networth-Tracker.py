"""Sticky Networth Tracker: several goals, each with its own picture and records."""
import json
import shutil
import tkinter as tk
from datetime import date
from pathlib import Path
from tkinter import filedialog, messagebox, simpledialog

try:  # optional, for goal pictures
    from PIL import Image, ImageDraw, ImageTk
except ImportError:
    Image = None
try:  # sharp text on Windows
    from ctypes import windll
    windll.shcore.SetProcessDpiAwareness(1)
except (ImportError, AttributeError, OSError):
    pass

FILE = Path(__file__).with_name("networth.json")
OLD_FILE = Path.home() / "money_tracker.json"  # your Money Tracker data
MAIN = "2027 Total Networth"
TOP, BG, CARD, TEXT, GREY = "#1e2022", "#131415", "#1f2022", "#f2f2f2", "#a9b8c0"
GOLD, RED, GREEN, NEON, TRACK = "#e3b84e", "#e0282f", "#28b446", "#55ff00", "#36383a"


def make_goal(name, target, records=None, due="2027-12-31", image=""):
    return {"name": name, "target": target, "records": records or [], "due": due, "image": image}


def load():
    saved = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {}
    if "goals" not in saved:  # upgrade the one-goal version
        if FILE.exists():
            shutil.copy(FILE, FILE.with_name("networth_backup.json"))
        main = make_goal(MAIN, saved.get("goal", 150000), saved.get("records"),
                         saved.get("due", "2027-12-31"))
        saved = {"current": 0, "goals": [main], "imported": False}
    if not saved.get("imported") and OLD_FILE.exists():  # copy old goals once
        for old in json.loads(OLD_FILE.read_text(encoding="utf-8")):
            records = old.get("records", [])
            if not records and old.get("saved"):
                records = [[str(date.today()), old["saved"], "Starting balance"]]
            match = next((g for g in saved["goals"] if g["name"] == old["name"]), None)
            if match is None:
                saved["goals"].append(make_goal(old["name"], old["target"], records,
                                                old.get("due", "2027-12-31"), old.get("image", "")))
            else:
                match["image"] = match["image"] or old.get("image", "")
        saved["imported"] = True
    swap_once(saved)
    return saved


def swap_once(saved):
    """Puts Laptop Full Ownership ahead of Click 125 (Grey), one time only."""
    goals = saved["goals"]
    names = [g["name"] for g in goals]
    click_name, laptop_name = "Click 125 (Grey)", "Laptop Full Ownership"
    if saved.get("swapped") or click_name not in names or laptop_name not in names:
        return
    i, j = names.index(click_name), names.index(laptop_name)
    if i < j:
        goals[i], goals[j] = goals[j], goals[i]
    saved["swapped"] = True


def save():
    temp = FILE.with_suffix(".tmp")
    temp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    temp.replace(FILE)


def goal():
    return data["goals"][data["current"]]


def px(number):
    return int(number * scale)


def money(value):
    return f"{'-' if value < 0 else ''}₱ {abs(value):,.2f}"


def text(x, y, words, size=10, color=TEXT, anchor="center", action=None, bold=False, tag=""):
    item = canvas.create_text(px(x), px(y), text=words, anchor=anchor, fill=color, tags=tag,
                              font=("Segoe UI", size, "bold" if bold else "normal"))
    click(item, action)


def shape(kind, points, action=None, **style):
    item = getattr(canvas, "create_" + kind)(*[px(p) for p in points], **style)
    click(item, action)


def click(item, action):
    if action:
        canvas.tag_bind(item, "<Button-1>", lambda e: window.after_idle(action))


def photo(path, size):
    key = (path, size)
    if Image and path and key not in pictures:
        try:
            img = Image.open(path).convert("RGBA")
            side = min(img.size)
            left, top = (img.width - side) // 2, (img.height - side) // 2
            img = img.crop((left, top, left + side, top + side)).resize((size, size))
            mask = Image.new("L", (size, size), 0)
            ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
            img.putalpha(mask)
            pictures[key] = ImageTk.PhotoImage(img)
        except OSError:
            pass
    return pictures.get(key)


def visual(mid):
    """The goal picture; click it to choose your own."""
    picture = photo(goal()["image"], px(86))
    if picture:
        item = canvas.create_image(px(mid), px(108), image=picture)
        click(item, choose_picture)
        return
    shape("oval", (mid - 43, 65, mid + 43, 151), choose_picture, fill="#000000", outline="")
    if "Networth" not in goal()["name"]:
        text(mid, 106, goal()["name"][:1].upper(), 26, GOLD, action=choose_picture, bold=True)
        return
    for i, height in enumerate((15, 19, 28, 35)):  # green bars
        x = mid - 24 + i * 13
        shape("polygon", (x, 130, x, 136 - height, x + 9, 130 - height, x + 9, 130),
              choose_picture, fill="#0d3300", outline=NEON, width=px(2))
    shape("line", (mid - 33, 124, mid - 13, 106, mid - 6, 112, mid + 12, 96, mid + 17, 101,
                   mid + 33, 84), choose_picture, fill=TEXT, width=px(2), arrow="last",
          arrowshape=(px(8), px(9), px(3)))


def goal_screen(w):
    mid, g = w / 2, goal()
    total = round(sum(r[1] for r in g["records"]), 2)
    due = date.fromisoformat(g["due"])
    ratio = max(0, min(total / g["target"], 1))
    percent = int(ratio * 100)
    left = max(round(g["target"] - total, 2), 0)

    visual(mid)
    ring = (mid - 48, 60, mid + 48, 156)
    shape("arc", ring, start=-50, extent=280, style="arc", outline=TRACK, width=px(5))
    if percent:
        shape("arc", ring, start=230, extent=-2.8 * percent, style="arc", outline=GREEN, width=px(5))
    shape("rectangle", (mid - 18, 147, mid + 18, 164), fill=GREEN if ratio >= 1 else RED, outline="")
    text(mid, 155, f"{percent} %", 9)
    for x, arrow, move in ((w * .14, "◀", -1), (w * .86, "▶", 1)):
        shape("oval", (x - 16, 92, x + 16, 124), lambda m=move: switch(m), fill=CARD, outline=TRACK)
        text(x, 108, arrow, 11, GOLD, action=lambda m=move: switch(m))
    text(w * .86, 146, f"{data['current'] + 1} / {len(data['goals'])}", 8, GREY)

    text(mid, 184, money(total), 15)
    for x, title, value in ((w * .25, "REMAINING", left), (w * .75, "GOAL", g["target"])):
        text(x, 204, title, 8, GREY)
        text(x, 220, money(value), 10)

    shape("oval", (mid - 70, 232, mid - 38, 264), add_saving, fill=CARD, outline=CARD)
    shape("oval", (mid + 38, 232, mid + 70, 264), add_saving, fill=CARD, outline=CARD)
    shape("rectangle", (mid - 54, 232, mid + 54, 264), add_saving, fill=CARD, outline=CARD)
    x, y = mid - 44, 248
    for dx, dy, color in ((0, -8, RED), (8, 0, "#4285f4"), (0, 8, GREEN), (-8, 0, GOLD)):
        shape("line", (x, y, x + dx, y + dy), add_saving, fill=color, width=px(2))
    text(mid + 12, 248, "Add saving", 10, action=add_saving, bold=True)

    today = date.today()
    days = (due - today).days
    note = "goal reached" if not left else f"{days} days to go" if days > 0 else "date reached"
    text(mid, 282, f"Target {due:%d %b %Y}  •  {note}", 9, GOLD, action=edit_due)
    if days > 0 and left:
        months = max((due.year - today.year) * 12 + due.month - today.month, 1)
        daily = left / days
        for x, title, value in ((w * .18, "Daily", daily), (mid, "Weekly", min(daily * 7, left)),
                                (w * .82, "Monthly", left / months)):
            text(x, 306, title, 8, GREY)
            text(x, 324, money(value), 9)


def rows():
    """Newest first: (title, subtitle, amount, record number or None)."""
    ordered = sorted(enumerate(goal()["records"]), key=lambda item: item[1][0])
    if period == "Daily":
        return [(note, f"{date.fromisoformat(day):%b %d, %Y}", amount, number)
                for number, (day, amount, note) in ordered][::-1]
    groups, balance = {}, 0
    for _, (day, amount, _note) in ordered:
        d = date.fromisoformat(day)
        if period == "Weekly":
            title = f"Week {min((d.day - 1) // 7 + 1, 4)}  •  {d:%B %Y}"
        elif period == "Monthly":
            title = f"{d:%B %Y}"
        else:
            title = str(d.year)
        balance += amount
        groups[title] = (groups.get(title, (0, 0))[0] + amount, balance)
    return [(title, f"Total: {money(end)}", change, None)
            for title, (change, end) in groups.items()][::-1]


def records_screen(w):
    for i, name in enumerate(("Daily", "Weekly", "Monthly", "Yearly")):
        text(w * (i + .5) / 4, 72, name, 9, GOLD if period == name else GREY,
             action=lambda n=name: show("RECORDS", n), bold=period == name)
    y = 90
    for title, subtitle, amount, number in rows():
        tag = f"row{number}" if number is not None else ""
        shape("rectangle", (8, y, w - 8, y + 44), fill=CARD, outline="", tags=tag)
        text(18, y + 14, title, 9, anchor="w", tag=tag)
        text(18, y + 31, subtitle, 8, GREY, "w", tag=tag)
        text(w - 18, y + 22, money(amount), 10, GREEN if amount >= 0 else RED, "e",
             bold=True, tag=tag)
        if tag:
            canvas.tag_bind(tag, "<Button-3>",
                            lambda e, n=number: window.after_idle(lambda: delete_record(n)))
        y += 50
    if not goal()["records"]:
        text(w / 2, y + 14, "No records yet", 9, GREY)
    elif period == "Daily":
        text(w / 2, y + 10, "Right-click a record to delete it", 8, GREY)


def draw(event=None):
    canvas.delete("all")
    w = canvas.winfo_width() / scale
    if tab == "GOAL":
        shape("rectangle", (0, 0, w, 248), fill=TOP, outline="")
    text(w / 2, 16, goal()["name"], 11, GOLD, bold=True)
    text(18, 16, "☑" if on_top else "☐", 13, GOLD, action=toggle_top)  # pin on top
    text(w - 18, 16, "✎", 13, GOLD, action=edit_menu)
    for i, name in enumerate(("GOAL", "RECORDS")):
        text(w * (i * 2 + 1) / 4, 40, name, 9, TEXT if tab == name else GREY,
             action=lambda n=name: show(n))
    x = 0 if tab == "GOAL" else w / 2
    shape("rectangle", (x, 52, x + w / 2, 54), fill=GOLD, outline="")
    goal_screen(w) if tab == "GOAL" else records_screen(w)
    bottom = canvas.bbox("all")[3] + px(8)
    canvas.config(scrollregion=(0, 0, canvas.winfo_width(), max(bottom, canvas.winfo_height())))


def show(new_tab, new_period=None):
    global tab, period
    tab, period = new_tab, new_period or period
    canvas.yview_moveto(0)
    draw()


def switch(move):
    data["current"] = (data["current"] + move) % len(data["goals"])
    changed()


def changed():
    save()
    draw()


def ask(title, prompt, start=""):
    return simpledialog.askstring(title, prompt, initialvalue=start, parent=window)


def ask_amount(title, prompt, start=""):
    answer = ask(title, prompt, start)
    if answer is None:
        return None
    try:
        value = round(float(answer.replace(",", "").replace("₱", "")), 2)
        if 0 < abs(value) < 1e12:
            return value
    except ValueError:
        pass
    messagebox.showerror(title, "Please type a number, like 102.49", parent=window)
    return None


def add_saving():
    amount = ask_amount("Add saving", "Amount (use - to subtract):")
    if amount is not None:
        note = ask("Add saving", "Note (optional):") or "Saving"
        goal()["records"].append([str(date.today()), amount, note])
        changed()


def delete_record(number):
    if messagebox.askyesno("Delete", "Delete this record?", parent=window):
        del goal()["records"][number]
        changed()


def edit_name():
    name = ask("Goal", "Goal name:", goal()["name"])
    if name and name.strip():
        goal()["name"] = name.strip()
        changed()


def edit_target():
    value = ask_amount("Goal", "Target amount:", goal()["target"])
    if value and value > 0:
        goal()["target"] = value
        changed()


def edit_due():
    value = ask("Target date", "YYYY-MM-DD:", goal()["due"])
    try:
        goal()["due"] = str(date.fromisoformat(value.strip()))
    except (AttributeError, ValueError):
        return  # cancelled or not a valid date
    changed()


def choose_picture():
    if not Image:
        messagebox.showinfo("Picture", "Install Pillow first to use pictures.", parent=window)
        return
    path = filedialog.askopenfilename(filetypes=[("Pictures", "*.png *.jpg *.jpeg *.webp")])
    if path:
        goal()["image"] = path
        changed()


def new_goal():
    name = ask("New goal", "Goal name:")
    if not name or not name.strip():
        return
    target = ask_amount("New goal", "Target amount:")
    if target and target > 0:
        data["goals"].append(make_goal(name.strip(), target))
        data["current"] = len(data["goals"]) - 1
        changed()


def delete_goal():
    if len(data["goals"]) == 1:
        messagebox.showinfo("Goal", "Keep at least one goal.", parent=window)
    elif messagebox.askyesno("Delete", f"Delete {goal()['name']}?", parent=window):
        del data["goals"][data["current"]]
        data["current"] = 0
        changed()


def edit_menu():
    menu = tk.Menu(window, tearoff=False)
    for label, action in (("Name", edit_name), ("Target amount", edit_target),
                          ("Target date", edit_due), ("Picture", choose_picture),
                          ("New goal", new_goal), ("Delete goal", delete_goal)):
        menu.add_command(label=label, command=action)
    menu.tk_popup(window.winfo_pointerx(), window.winfo_pointery())


def toggle_top():
    global on_top
    on_top = not on_top
    window.attributes("-topmost", on_top)
    draw()


def check_midnight():
    global shown_day
    if date.today() != shown_day:
        shown_day = date.today()
        draw()
    window.after(1000, check_midnight)


window = tk.Tk()
window.title("Networth Tracker")
scale = window.winfo_fpixels("1i") / 96
window.geometry(f"{px(350)}x{px(360)}")
window.minsize(px(320), px(340))
data, pictures = load(), {}
save()
tab, period, on_top, shown_day = "GOAL", "Daily", False, date.today()
canvas = tk.Canvas(window, bg=BG, highlightthickness=0)
canvas.pack(fill="both", expand=True)
canvas.bind("<Configure>", draw)
canvas.bind_all("<MouseWheel>", lambda e: canvas.yview_scroll(-e.delta // 120, "units"))
check_midnight()
window.mainloop()