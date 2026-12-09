"""Génère des positions (parties aléatoires) étiquetées par Stockfish (prof. 6).
Stockfish ne sert QUE de professeur pour l'expérience, pas dans le futur moteur."""
import sys, random, multiprocessing as mp
import chess, chess.engine, numpy as np

SF = "/usr/games/stockfish"

def work(args):
    seed, n = args
    rnd = random.Random(seed)
    eng = chess.engine.SimpleEngine.popen_uci(SF)
    eng.configure({"Threads": 1})
    out = []
    while len(out) < n:
        b = chess.Board()
        L = rnd.randint(8, 70)
        for _ in range(L):
            if b.is_game_over(): break
            b.push(rnd.choice(list(b.legal_moves)))
        if b.is_game_over() or b.is_check(): continue
        info = eng.analyse(b, chess.engine.Limit(depth=6))
        s = info["score"].white()
        cp = s.score(mate_score=3000)
        out.append((b.fen(), cp))
    eng.quit()
    return out

if __name__ == "__main__":
    total = int(sys.argv[1]); procs = 4
    with mp.Pool(procs) as p:
        res = p.map(work, [(1000 + i, total // procs) for i in range(procs)])
    rows = [r for sub in res for r in sub]
    np.savez(sys.argv[2], fen=np.array([r[0] for r in rows]), cp=np.array([r[1] for r in rows], dtype=np.float32))
    print(len(rows), "positions")
