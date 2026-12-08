"""graph_builder_core — OSINTGraph class, node/edge types, and demo graph."""

from __future__ import annotations

from collections import defaultdict
from datetime import datetime

NODE_TYPES = {
    "ip": {"color": "#e74c3c", "shape": "circle", "weight": 3},
    "domain": {"color": "#3498db", "shape": "square", "weight": 2},
    "asn": {"color": "#f39c12", "shape": "diamond", "weight": 4},
    "org": {"color": "#9b59b6", "shape": "triangle", "weight": 3},
    "email": {"color": "#1abc9c", "shape": "circle", "weight": 2},
    "url": {"color": "#95a5a6", "shape": "circle", "weight": 1},
    "ioc": {"color": "#c0392b", "shape": "star", "weight": 5},
    "geo": {"color": "#27ae60", "shape": "circle", "weight": 1},
    "cert": {"color": "#2980b9", "shape": "circle", "weight": 2},
    "malware": {"color": "#8e44ad", "shape": "star", "weight": 5},
    "unknown": {"color": "#bdc3c7", "shape": "circle", "weight": 1},
}
EDGE_TYPES = {
    "resolves_to": {"color": "#3498db", "weight": 2},
    "hosted_on": {"color": "#e74c3c", "weight": 3},
    "belongs_to": {"color": "#f39c12", "weight": 2},
    "associated": {"color": "#95a5a6", "weight": 1},
    "passive_dns": {"color": "#1abc9c", "weight": 2},
    "ioc_relation": {"color": "#c0392b", "weight": 4},
    "cert_san": {"color": "#2980b9", "weight": 2},
    "same_org": {"color": "#9b59b6", "weight": 2},
}


class OSINTGraph:
    def __init__(self):
        self.nodes = {}
        self.edges = []

    def add_node(self, node_id, node_type, label=None, **attrs):
        if not node_id:
            return None
        nid = str(node_id).strip()
        if nid not in self.nodes:
            self.nodes[nid] = {"id": nid, "type": node_type, "label": label or nid, "attrs": attrs, **NODE_TYPES.get(node_type, NODE_TYPES["unknown"])}
        return nid

    def add_edge(self, src, dst, edge_type="associated", weight=1):
        if not src or not dst or src == dst:
            return
        self.edges.append(
            {"source": str(src).strip(), "target": str(dst).strip(), "type": edge_type, "weight": weight, **EDGE_TYPES.get(edge_type, EDGE_TYPES["associated"])}
        )

    def degree(self):
        deg = defaultdict(int)
        for e in self.edges:
            deg[e["source"]] += 1
            deg[e["target"]] += 1
        return dict(deg)

    def betweenness_approximation(self):
        adj = defaultdict(set)
        for e in self.edges:
            adj[e["source"]].add(e["target"])
            adj[e["target"]].add(e["source"])
        nodes = list(self.nodes.keys())
        betweenness = dict.fromkeys(nodes, 0.0)
        for source in nodes:
            visited, queue, pred = {source}, [source], {n: [] for n in nodes}
            dist, sigma, order = {source: 0}, defaultdict(int), []
            sigma[source] = 1
            while queue:
                v = queue.pop(0)
                order.append(v)
                for w in adj[v]:
                    if w not in visited:
                        visited.add(w)
                        queue.append(w)
                        dist[w] = dist[v] + 1
                    if dist.get(w) == dist.get(v, 0) + 1:
                        sigma[w] += sigma[v]
                        pred[w].append(v)
            delta = defaultdict(float)
            while order:
                w = order.pop()
                for v in pred[w]:
                    if sigma[w] > 0:
                        delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w])
                if w != source:
                    betweenness[w] += delta[w]
        n = len(nodes)
        if n > 2:
            scale = 1.0 / ((n - 1) * (n - 2))
            betweenness = {k: v * scale for k, v in betweenness.items()}
        return betweenness

    def identify_pivots(self, top_n=5):
        degree, betweenness = self.degree(), self.betweenness_approximation()
        scored = []
        for nid, node in self.nodes.items():
            score = degree.get(nid, 0) * NODE_TYPES.get(node["type"], {}).get("weight", 1) + betweenness.get(nid, 0) * 10
            scored.append(
                {
                    "id": nid,
                    "type": node["type"],
                    "label": node["label"],
                    "degree": degree.get(nid, 0),
                    "betweenness": round(betweenness.get(nid, 0), 4),
                    "pivot_score": round(score, 3),
                }
            )
        return sorted(scored, key=lambda x: x["pivot_score"], reverse=True)[:top_n]

    def to_gexf(self):
        ts = datetime.now(datetime.UTC).isoformat()
        lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<gexf xmlns="http://gexf.net/1.3" version="1.3">',
            f'  <meta lastmodifieddate="{ts[:10]}">',
            "    <creator>osint-toolkit graph_osint</creator>",
            "  </meta>",
            '  <graph mode="static" defaultedgetype="directed">',
            "    <nodes>",
        ]
        for nid, n in self.nodes.items():
            c = n.get("color", "#bdc3c7").lstrip("#")
            r, g, b = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
            lbl = n["label"].replace('"', "'").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            lines.append(
                f'      <node id="{nid}" label="{lbl}"><viz:color r="{r}" g="{g}" b="{b}"/>'
                f'<attvalues><attvalue for="type" value="{n["type"]}"/></attvalues></node>'
            )
        lines += ["    </nodes>", "    <edges>"]
        for i, e in enumerate(self.edges):
            lines.append(f'      <edge id="{i}" source="{e["source"]}" target="{e["target"]}" label="{e["type"]}" weight="{e["weight"]}"/>')
        lines += ["    </edges>", "  </graph>", "</gexf>"]
        return "\n".join(lines)

    def to_d3_json(self):
        degree = self.degree()
        return {
            "nodes": [
                {
                    "id": nid,
                    "label": n["label"],
                    "type": n["type"],
                    "color": n["color"],
                    "size": max(5, degree.get(nid, 1) * 3),
                    **{k: v for k, v in n["attrs"].items() if isinstance(v, (str, int, float, bool))},
                }
                for nid, n in self.nodes.items()
            ],
            "links": [{"source": e["source"], "target": e["target"], "type": e["type"], "value": e["weight"]} for e in self.edges],
        }
