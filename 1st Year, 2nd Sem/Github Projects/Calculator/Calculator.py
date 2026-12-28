import tkinter

button_values = [
    ["AC", "+/-", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
]

first = None       # the first number
operator = None    # the chosen operator
new_number = True  # should the next digit start a new number?


def show(number):
    # show 4.0 as 4, and hide tiny decimal errors
    display["text"] = f"{number:.12g}"


def calculate(a, op, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "×":
        return a * b
    return a / b


def click(value):
    global first, operator, new_number

    if value == "AC":
        first, operator, new_number = None, None, True
        display["text"] = "0"
    elif display["text"] == "Error":
        return  # press AC first
    elif value in "0123456789":
        if new_number or display["text"] == "0":
            display["text"] = value
        else:
            display["text"] += value
        new_number = False
    elif value == ".":
        if new_number:
            display["text"] = "0."
            new_number = False
        elif "." not in display["text"]:
            display["text"] += "."
    elif value == "+/-":
        show(float(display["text"]) * -1)
    elif value == "%":
        show(float(display["text"]) / 100)
    else:  # + - × ÷ =
        current = float(display["text"])
        if operator and (not new_number or value == "="):
            if operator == "÷" and current == 0:
                display["text"] = "Error"
                first, operator, new_number = None, None, True
                return
            current = calculate(first, operator, current)
            show(current)
        first = current
        operator = None if value == "=" else value
        new_number = True


window = tkinter.Tk()
window.title("Calculator")
window.resizable(False, False)

display = tkinter.Label(window, text="0", font=("Arial", 32), anchor="e", width=12)
display.grid(row=0, column=0, columnspan=4, sticky="we")

# create one button for each value in the list
for r, row in enumerate(button_values):
    for c, value in enumerate(row):
        button = tkinter.Button(window, text=value, font=("Arial", 20), width=4,
                                command=lambda v=value: click(v))
        # the "=" button is last, so let it fill two columns
        button.grid(row=r + 1, column=c, columnspan=2 if value == "=" else 1, sticky="we")

window.mainloop()