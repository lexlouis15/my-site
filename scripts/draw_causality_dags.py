from functools import partialmethod
import daft

class dag(daft.PGM):
    def __init__(self, *args, **kwargs):
        daft.PGM.__init__(self, *args, **kwargs)

    latNode = partialmethod(daft.PGM.add_node, scale=1.3, aspect=2.4,
                            fontsize=10, plot_params={"facecolor": "aliceblue"})

X = "X: the choice"
Y = "Y: the outcome"
Z = "Z: the third variable"

def save(pgm, name):
    pgm.render()
    pgm.savefig(f"public/images/causality/{name}.png", dpi=300)
    print("saved", name)

# Fork: Z is a common cause of X and Y
g = dag(dpi=300, alternate_style="outer")
g.latNode("z", Z, 2.5, 2.6, scale=1.5, aspect=3.2)
g.latNode("x", X, 1.0, 1.0, scale=1.5, aspect=3)
g.latNode("y", Y, 4.0, 1.0, scale=1.5, aspect=3)
g.add_edge("z", "x"); g.add_edge("z", "y"); g.add_edge("x", "y")
save(g, "fork")

# Pipe: X -> Z -> Y (Z is how X works)
g = dag(dpi=300, alternate_style="outer")
g.latNode("x", X, 1.0, 1.0, scale=1.5, aspect=3)
g.latNode("z", Z, 4.0, 1.0, scale=1.5, aspect=3.2)
g.latNode("y", Y, 7.0, 1.0, scale=1.5, aspect=3)
g.add_edge("x", "z"); g.add_edge("z", "y")
save(g, "pipe")

# Collider: X -> Z <- Y (Z is a common effect)
g = dag(dpi=300, alternate_style="outer")
g.latNode("x", X, 1.0, 2.6, scale=1.5, aspect=3)
g.latNode("y", Y, 4.0, 2.6, scale=1.5, aspect=3)
g.latNode("z", Z, 2.5, 1.0, scale=1.5, aspect=3.2)
g.add_edge("x", "z"); g.add_edge("y", "z")
save(g, "collider")

# Direct: X -> Y, with Z a bystander
g = dag(dpi=300, alternate_style="outer")
g.latNode("x", X, 1.0, 2.6, scale=1.5, aspect=3)
g.latNode("y", Y, 4.0, 2.6, scale=1.5, aspect=3)
g.latNode("z", Z + "\n(a bystander)", 2.5, 1.0, scale=1.5, aspect=3.2)
g.add_edge("x", "y")
save(g, "direct")
