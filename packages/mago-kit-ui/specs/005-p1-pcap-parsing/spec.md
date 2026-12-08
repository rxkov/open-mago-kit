# P1-04 PCAP/Protocol Parsing
- Native minimal PCAP parser + DNS/HTTP/TLS metadata extractors using stdlib (no GPL runtime copy).
- Scope: pcap/pcapng? minimal pcap; parse ethernet/ip/tcp/udp; DNS query metadata; HTTP request line/host; TLS ClientHello SNI/version metadata.
- Out: full dissection parity, scapy runtime dependency.
