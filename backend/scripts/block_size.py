from real_tensor import w
import numpy as np

def nen(w, k):
    khoi = w.reshape(-1, k)

    scale = np.abs(khoi).max(axis = 1, keepdims = True) / 7

    q = np.round(khoi / scale).astype(int)

    w2 = q * scale

    ss = np.abs(khoi - w2).mean() / np.abs(khoi).mean()
    
    return ss

for k in [32, 256, 1536, 9437184]:
        print(k, nen(w, k))