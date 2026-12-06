from functools import partialmethod
import daft

class dag(daft.PGM):
    def __init__(self, *args, **kwargs):
        daft.PGM.__init__(self, *args, **kwargs)

    latNode = partialmethod(daft.PGM.add_node, scale=1.3, aspect=2.4,
                            fontsize=10, plot_params={"facecolor": "aliceblue"})
    detNode = partialmethod(daft.PGM.add_node, aspect=5.4, fontsize=9.25,
                            alternate=True, plot_params={"facecolor": "aliceblue"})
    decNode = partialmethod(daft.PGM.add_node, scale=1.3, aspect=2.4,
                            fontsize=10, shape="rectangle",
                            plot_params={"facecolor": "lightyellow"})

pgm = dag(dpi=300, alternate_style="outer")
pgm.decNode("stake", "Stake Fraction f\n(a decision I set)", 1, 2.4, scale=1.5, aspect=3)
pgm.latNode("flips", "Yearly Coin Flips\n" + r"$H_t \sim Bernoulli(0.5)$", 4, 2.4, scale=1.5, aspect=3)
pgm.detNode("final", "Final Balance\n" + r"$B = buyIn \cdot \prod (1 \pm f \cdot pct)$", 2.5, 1, scale=1.5, aspect=3.8)
pgm.add_edge("stake", "final")
pgm.add_edge("flips", "final")
pgm.render()
pgm.savefig("public/images/dag.png", dpi=300)
print("saved")
