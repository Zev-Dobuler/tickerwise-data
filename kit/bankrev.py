"""Banks and brokers: reported revenue in the history is BEFORE interest costs, estimates are AFTER (Dec 24, 2026, JPM).
bad(rg, revs): True when a year-over-year growth number mixes the two, i.e. it is more than 25 points away from the growth in the history itself.
revs = [(year, quarter, revenue), ...] newest first. Same rule as the first block of site/app5.js."""
def bad(rg, revs):
    try:
        y, q, r = revs[0]; old = next(x[2] for x in revs if x[0] == y - 1 and x[1] == q)
        return rg is not None and old > 0 and abs(float(rg) - (r / old - 1) * 100) > 25
    except Exception: return False
