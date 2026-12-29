"""Money Tracker: a small sticky-style savings widget."""
import json
import os
import tkinter as tk
from tkinter import messagebox, simpledialog

# Saved in your user folder, so it never gets pushed to GitHub by accident
DATA_FILE = os.path.join(os.path.expanduser("~"), "money_tracker.json")
BG, CARD, TEXT, MUTED, RED, GREEN = "#111111", "#1d1d1d", "#f2f2f2", "#999999", "#e0202c", "#3ecf6a"

DEFAULT_GOALS = [
    {"name": "Money made 2027", "saved": 0, "target": 150000},
    {"name": "Acer Nitro V15", "saved": 29000, "target": 67000},
    {"name": "Click 125 Grey", "saved": 0, "target": 85000},
]


def load():
    if not os.path.exists(DATA_FILE):
        return DEFAULT_GOALS
    try:
        with open(DATA_FILE, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        # keep the unreadable file as a backup instead of overwriting it
        os.replace(DATA_FILE, DATA_FILE + ".bak")
        return DEFAULT_GOALS


def save():
    with open(DATA_FILE + ".tmp", "w", encoding="utf-8") as f:
        json.dump(goals, f, indent=2)
    os.replace(DATA_FILE + ".tmp", DATA_FILE)


def ask_amount(title, prompt, start=None):
    return simpledialog.askinteger(title, prompt, parent=window, initialvalue=start)


def add_money(goal):
    amount = ask_amount(goal["name"], "Amount to add (use - to subtract):")
    if amount is not None:
        goal["saved"] = max(goal["saved"] + amount, 0)
        save()
        draw()


def new_goal():
    name = simpledialog.askstring("New goal", "Goal name:", parent=window)
    if not name:
        return
    target = ask_amount("New goal", "Target amount (₱):")
    if target and target > 0:
        goals.append({"name": name, "saved": 0, "target": target})
        save()
        draw()


def edit_goal(goal):
    target = ask_amount(goal["name"], "New target (0 deletes this goal):", goal["target"])
    if target is None or target < 0:
        return
    if target == 0:
        if not messagebox.askyesno("Delete", f"Delete {goal['name']}?", parent=window):
            return
        goals.remove(goal)
    else:
        goal["target"] = target
    save()
    draw()


def toggle_top():
    window.attributes("-topmost", on_top.get())


def toggle_mini():
    global full_size
    if mini.get():
        full_size = window.geometry()
        window.geometry(f"{window.winfo_width()}x{70 + 34 * len(goals)}")
    else:
        window.geometry(full_size)
    draw()


def draw(event=None):
    canvas.delete("all")
    width = canvas.winfo_width()
    y = 6
    for i, goal in enumerate(goals):
        ratio = min(goal["saved"] / goal["target"], 1)
        color = GREEN if ratio >= 1 else RED
        tag = f"goal{i}"
        height = 30 if mini.get() else 78
        canvas.create_rectangle(8, y, width - 8, y + height, fill=CARD, outline="", tags=tag)
        canvas.create_text(18, y + 13, text=goal["name"], anchor="w", fill=TEXT,
                           font=("Segoe UI", 10, "bold"), tags=tag)
        canvas.create_text(width - 18, y + 13, text=f"{ratio:.0%}", anchor="e",
                           fill=color, font=("Segoe UI", 10, "bold"), tags=tag)
        bar_y = y + (23 if mini.get() else 30)
        thick = 4 if mini.get() else 12
        canvas.create_rectangle(18, bar_y, width - 18, bar_y + thick,
                                fill="#333333", outline="", tags=tag)
        if ratio > 0:
            canvas.create_rectangle(18, bar_y, 18 + (width - 36) * ratio, bar_y + thick,
                                    fill=color, outline="", tags=tag)
        if not mini.get():
            left = max(goal["target"] - goal["saved"], 0)
            canvas.create_text(18, y + 60, anchor="w", fill=MUTED, font=("Segoe UI", 9), tags=tag,
                               text=f"₱{goal['saved']:,} of ₱{goal['target']:,}  •  ₱{left:,} left")
        # left click adds money, right click edits
        canvas.tag_bind(tag, "<Button-1>", lambda e, g=goal: add_money(g))
        canvas.tag_bind(tag, "<Button-3>", lambda e, g=goal: edit_goal(g))
        y += height + (4 if mini.get() else 8)
    canvas.configure(scrollregion=(0, 0, width, y))


try:  # sharper text on Windows
    import ctypes
    ctypes.windll.shcore.SetProcessDpiAwareness(1)
except (AttributeError, OSError):
    pass

goals = load()
window = tk.Tk()
window.title("Money Tracker")
window.geometry(f"{int(window.winfo_fpixels('3.6i'))}x{int(window.winfo_fpixels('3.6i'))}")
window.minsize(260, 110)
window.configure(bg=BG)
full_size = ""
on_top, mini = tk.BooleanVar(value=False), tk.BooleanVar(value=False)

bar = tk.Frame(window, bg=BG)
bar.pack(fill="x", padx=6, pady=4)
style = {"bg": BG, "fg": TEXT, "activebackground": CARD, "activeforeground": TEXT,
         "relief": "flat", "font": ("Segoe UI", 9)}
tk.Button(bar, text="+ Goal", command=new_goal, **style).pack(side="left")
for label, var, command in (("Pin on top", on_top, toggle_top), ("Mini", mini, toggle_mini)):
    tk.Checkbutton(bar, text=label, variable=var, command=command,
                   selectcolor=CARD, **style).pack(side="right")

canvas = tk.Canvas(window, bg=BG, highlightthickness=0)
canvas.pack(fill="both", expand=True)
canvas.bind("<Configure>", draw)
canvas.bind_all("<MouseWheel>", lambda e: canvas.yview_scroll(-e.delta // 120, "units"))

window.mainloop()