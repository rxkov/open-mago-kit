# Contract: HTTP/1.1 Protocol Layer

## Purpose
Provide a small, testable HTTP/1.1 parsing/building layer for future native client work.

## Module
- Target: `src/core/http/` package.
- Public API (draft):
  - `HTTPConnection(role: Literal["client","server"])`
  - `feed(data: bytes) -> list[HTTPMessage]`
  - `send(message: HTTPMessage) -> bytes`

## Behavior
- Sans-IO where possible (h11-inspired/adapted).
- Support request/response headers, Content-Length, chunked transfer, keep-alive metadata,
  connection close, basic 1xx handling as applicable.
- Malformed framing raises typed `HTTPProtocolError`.
- No socket/network in protocol tests.

## TDD
- >=6 framing scenarios: simple request, response content-length, chunked, keep-alive sequence,
  malformed header/framing, incomplete body/error.
- Property-like fuzz optional later; P0 deterministic fixtures.
