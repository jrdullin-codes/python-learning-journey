# 1. Display all numbers greater than 10.
# 2. Count how many numbers are even.
# 3. Calculate the sum of all odd numbers.
# 4. Find the largest and smallest numbers without using max() or min().
# 5. Display the average of all numbers.


from f.act.act1.n1 import ans as N1
from f.act.act1.n2 import ans as N2
from f.act.act1.n3 import ans as N3
from f.act.act1.n4 import ans as N4
from f.act.act1.n5 import ans as N5
from f.act.act1.n6 import ans as N6

with open ("ans.txt", "w") as f:
    f.write(f"1. Display all numbers greater than 10: {N1.greater}\n")
    f.write(f"2. Count how many numbers are even: {N2.evenCount}\n")
    f.write(f"3. Calculate the sum of all odd numbers: {N3.oddSum}\n")
    f.write(f"4. Largest numbers: {N4.largest}\n")
    f.write(f"5. Smallest numbers: {N5.smallest}\n")
    f.write(f"6. Average: {N6.average}\n")

with open("ans.txt") as f:
    answer = f.read()

print(answer)
