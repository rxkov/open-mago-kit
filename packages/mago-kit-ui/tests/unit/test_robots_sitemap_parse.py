"""
Module: packages/mago-kit-ui/tests/unit/test_robots_sitemap_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.robots_sitemap_parse import parse_robots_or_sitemap


def test_parse_robots_txt():
    txt = "User-agent: *\nDisallow: /admin\nAllow: /public\nSitemap: https://example.com/sitemap.xml\n"
    res = parse_robots_or_sitemap(txt)
    assert res['type'] == 'robots'
    assert '/admin' in res['disallow']
    assert res['sitemaps'] == ['https://example.com/sitemap.xml']


def test_parse_sitemap_xml():
    xml = '<?xml version="1.0"?><urlset><url><loc>https://example.com/a</loc></url><url><loc>/b</loc></url></urlset>'
    res = parse_robots_or_sitemap(xml, base_url='https://example.com')
    assert res['type'] == 'sitemap'
    assert 'https://example.com/a' in res['urls']
    assert 'https://example.com/b' in res['urls']
