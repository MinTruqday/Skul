import numpy as np

w = np.array([0.53, -1.20, 0.07, 0.88, -0.31, 1.40, -0.95, 0.20])

scale = np.max(np.abs(w)) / 7

q = np.round(w / scale).astype(int)

w2 = q * scale

print("scale:", scale)
print("q    :", q)
print("w    :", w)
print("w2   :", w2)
print("lệch :", np.abs(w - w2))