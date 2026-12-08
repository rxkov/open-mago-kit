#!/usr/bin/env python3
"""Graph builder — OSINTGraph class, node/edge types, and demo graph."""

from web.graph_builder_core import OSINTGraph


def build_demo_graph():
    g = OSINTGraph()
    g.add_node("189.123.58.38", "ip", label="189.123.58.38", role="target")
    g.add_node("AS28573", "asn", label="AS28573 Claro")
    g.add_node("Claro NXT", "org", label="Claro NXT")
    g.add_node("dns-claro.com.br", "domain", label="dns-claro.com.br")
    g.add_node("189.123.0.0/16", "ip", label="189.123.0.0/16")
    g.add_node("TrojanHorse.X", "malware", label="TrojanHorse.X")
    g.add_node("Sao Paulo, Brazil", "geo", label="São Paulo, BR")
    g.add_edge("189.123.58.38", "AS28573", "belongs_to", 3)
    g.add_edge("189.123.58.38", "Claro NXT", "belongs_to", 2)
    g.add_edge("189.123.58.38", "dns-claro.com.br", "resolves_to", 2)
    g.add_edge("189.123.58.38", "189.123.0.0/16", "belongs_to", 1)
    g.add_edge("189.123.58.38", "TrojanHorse.X", "ioc_relation", 4)
    g.add_edge("189.123.58.38", "Sao Paulo, Brazil", "associated", 1)
    g.add_edge("AS28573", "Claro NXT", "same_org", 2)
    return g
