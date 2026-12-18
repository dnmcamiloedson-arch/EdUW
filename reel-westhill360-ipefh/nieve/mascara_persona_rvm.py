# RVM: lee frames 1280x720 rgb24 de stdin, escribe alfa uint8 a stdout
import sys, numpy as np, onnxruntime as ort
import os
W, H = int(os.environ.get("MW", 1280)), int(os.environ.get("MH", 720))
so = ort.SessionOptions(); so.intra_op_num_threads = 4
s = ort.InferenceSession(sys.argv[1], so, providers=['CPUExecutionProvider'])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
dr = np.array([float(sys.argv[2]) if len(sys.argv) > 2 else 0.4], np.float32)
inp, out = sys.stdin.buffer, sys.stdout.buffer
n = 0
while True:
    b = inp.read(W * H * 3)
    if len(b) < W * H * 3: break
    src = np.frombuffer(b, np.uint8).reshape(H, W, 3).transpose(2, 0, 1)[None].astype(np.float32) / 255
    fgr, pha, *rec = s.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
    out.write((np.clip(pha[0, 0], 0, 1) * 255).astype(np.uint8).tobytes())
    n += 1
    if n % 100 == 0: print(n, file=sys.stderr, flush=True)
