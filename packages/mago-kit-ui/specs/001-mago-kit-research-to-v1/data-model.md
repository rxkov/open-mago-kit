# Data Model: MAGO-Kit P0 Foundation

All entities are implementation contracts for P0 modules. Fields are logical; Python dataclasses/
TypedDicts/pydantic are implementation choices to be decided per module (prefer stdlib dataclasses
+ TypedDict unless validation complexity requires more).

## 1. Dependency/Import Health (US1)

### ModuleImportCheck
| Field | Type | Notes |
|---|---|---|
| module | str | importable module path |
| status | enum(`ok`,`missing_optional`,`missing_required`,`error`) | |
| missing_dep | str? | package name |
| extra | str? | suggested extra |
| message | str | actionable error |

## 2. DNS Core (US2)

### DNSQuery
| Field | Type | Notes |
|---|---|---|
| name | str | FQDN or IP for reverse |
| rdtype | str | A, AAAA, CNAME, MX, TXT, NS, SOA, CAA, PTR |
| resolver | str? | resolver id/config |
| timeout_s | float | default from config |
| transport | enum(`udp`,`tcp`,`doh`,`dot`,`system`) | P0 supports udp/tcp/system as available |

### DNSRecord
| Field | Type | Notes |
|---|---|---|
| name | str | queried name |
| rdtype | str | record type |
| value | str | normalized string value |
| ttl | int? | if available |
| source | str | resolver/backend |

### DNSResult
| Field | Type | Notes |
|---|---|---|
| query | DNSQuery | |
| records | list[DNSRecord] | |
| answers | int | count |
| error | str? | typed/normalized error |
| elapsed_ms | int? | |

## 3. IOC Identifier (US3)

### IOCMatch
| Field | Type | Notes |
|---|---|---|
| type | enum(`ipv4`,`ipv6`,`domain`,`url`,`email`,`md5`,`sha1`,`sha256`,`jwt`,`aws_access_key`,`gcp_api_key`,`private_key`,`cve`,`other`) | curated P0 set |
| value | str | raw matched value |
| normalized | str | canonical form |
| start | int | span start |
| end | int | span end |
| confidence | float | 0.0-1.0 |
| rarity | float/int? | pyWhat-inspired ranking input |
| fragment | bool | inside larger word/match |
| rule | str | rule/regex id |
| tags | list[str] | optional |

### IOCScanResult
| Field | Type | Notes |
|---|---|---|
| input_kind | enum(`text`,`file`,`path`) | |
| matches | list[IOCMatch] | deduped, ranked |
| stats | dict | counts by type, elapsed |

## 4. Domain Permutations (US4)

### PermutationRequest
| Field | Type | Notes |
|---|---|---|
| domain | str | base domain |
| algorithms | list[str] | selected algorithms; default all safe P0 set |
| dictionary | list[str]? | optional words |
| tlds | list[str]? | optional TLD swaps |
| limit | int | hard cap |
| idna | bool | allow punycode/IDN output |

### DomainCandidate
| Field | Type | Notes |
|---|---|---|
| domain | str | generated candidate |
| ascii_domain | str | punycode/ASCII form |
| algorithm | str | generating algorithm |
| base_domain | str | original |
| fuzzer | str | alias of algorithm for compatibility |
| risk_hints | list[str] | optional (e.g., idn, bitsquat) |

## 5. Username Hunt v2 (US5)

### SiteManifestEntry
| Field | Type | Notes |
|---|---|---|
| name | str | site key |
| url | str | template with `{}` |
| url_main | str | home |
| error_type | enum(`status_code`,`message`,`response_url`) | sherlock-inspired |
| error_msg | str/list[str]? | for message type |
| regex_check | str? | username validation |
| headers | dict[str,str]? | optional |
| request_method | enum(`GET`,`HEAD`,`POST`) | default GET/HEAD as configured |
| nsfw | bool | default false |

### UsernameProbe
| Field | Type | Notes |
|---|---|---|
| site | str | |
| username | str | normalized input |
| url | str | interpolated |
| status | enum(`claimed`,`available`,`unknown`,`illegal`,`error`) | normalized |
| http_status | int? | |
| elapsed_ms | int? | |
| evidence | str? | short reason/snippet id |

## 6. JS Extraction (US6)

### JSFinding
| Field | Type | Notes |
|---|---|---|
| kind | enum(`endpoint`,`secret`,`url`,`cloud_url`,`sourcemap`) | P0 at least endpoint+secret |
| value | str | extracted value |
| source | str | file path or URL |
| context | str? | surrounding text, redacted/sanitized |
| line | int? | if available |
| confidence | float | 0.0-1.0 |
| rule | str | regex/rule id |
| tags | list[str] | |

## 7. Wayback Param Mining (US7)

### WaybackRecord
| Field | Type | Notes |
|---|---|---|
| original | str | URL from CDX |
| normalized | str | canonicalized URL |
| host | str | |
| path | str | |
| params | dict[str,list[str]] | placeholdered or original per mode |
| has_params | bool | |
| source | str | `wayback` |
| timestamp | str? | CDX timestamp |

## 8. Python SAST (US8)

### SASTFinding
| Field | Type | Notes |
|---|---|---|
| rule_id | str | e.g. `PY001` |
| severity | enum(`low`,`medium`,`high`,`critical`) | |
| confidence | enum(`low`,`medium`,`high`) | |
| file | str | path |
| line | int | |
| col | int? | |
| message | str | |
| snippet | str? | sanitized/redacted short snippet |
| cwe | str? | optional |

### SASTReport
| Field | Type | Notes |
|---|---|---|
| target | str | file/dir |
| findings | list[SASTFinding] | |
| scanned_files | int | |
| errors | list[str] | parse/read errors |

## 9. HTTP Protocol (US9)

### HTTPMessage
| Field | Type | Notes |
|---|---|---|
| kind | enum(`request`,`response`,`data`,`end_of_message`,`informational`,`connection_closed`) | h11-inspired |
| method | str? | request |
| target | str? | request target |
| status_code | int? | response |
| headers | list[tuple[str,str]] | normalized raw-ish |
| http_version | str | `1.0`/`1.1` |
| body | bytes? | optional chunk/data |

### HTTPProtocolError
| Field | Type | Notes |
|---|---|---|
| type | enum(`local_protocol`,`remote_protocol`,`incomplete`,`timeout`) | |
| message | str | |
| state | str? | connection state |
