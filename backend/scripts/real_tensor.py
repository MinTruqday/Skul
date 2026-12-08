from safetensors import safe_open
import numpy as np

PATH = "backend/models/hf/gemma-4-E2B-it/model.safetensors"
NAME = "model.language_model.layers.12.mlp.gate_proj.weight"

with safe_open(PATH, "pt") as f:
    w = f.get_tensor(NAME).float().numpy()

print("shape:", w.shape)
print("max:", w.max())
print("min:", w.min())
print("mean:", w.mean())
print("8-fisrt elements:", w[0, :8])

block = w[0, :32]

scale = np.max(np.abs(block)) / 7

q = np.round(block / scale).astype(int)

w2 = q * scale

ss = np.abs(block - w2).mean()

dl = np.abs(block).mean()

print("scale:", scale)
print("q    :", q)
print("w    :", block)
print("w2   :", w2)
print("lệch :", np.abs(block - w2))
print("ss   :", ss)
print("dl   :", dl)