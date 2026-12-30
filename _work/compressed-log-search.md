---
key: "compressed-log-search"
title: "Compressed log search"
order: 5
description: "A C++17 storage engine that compresses system logs and answers exact searches without unpacking the archive."
lead: "A storage engine that keeps system logs compressed and still answers exact searches in milliseconds."
finding: "Finds one identifier in a 111 MB log in 9.4 milliseconds without unpacking the archive."
significance: "Logs are either indexed and expensive to keep or compressed and slow to search. This C++17 engine learns the structure of each line, compresses it with its own coder and opens only the blocks that could contain a match."
tools: "C++17 with no third-party libraries, Code::Blocks"
repo: "https://github.com/yasminetriguii/compressed-log-search"
figure: "archive"
plate: "/assets/img/plates/archive.svg"
caption: "Areas to scale. The large square is the original log, the dashed outline is the strongest xz setting, and burgundy is this archive with its index."
report: "https://github.com/yasminetriguii/compressed-log-search/blob/main/docs/technical-report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/compressed-log-search/blob/main/docs/technical-report.pdf"}
  - {name: "Architecture", url: "https://github.com/yasminetriguii/compressed-log-search/blob/main/docs/ARCHITECTURE.md"}
  - {name: "Full results", url: "https://github.com/yasminetriguii/compressed-log-search/blob/main/docs/RESULTS.md"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/compressed-log-search/blob/main/DEVELOPMENT_LOG.md"}
---

## Problem

Teams keep logs so they can investigate incidents. A full-text index answers quickly but can be about as large as the logs themselves. Ordinary compression is cheap to store, but every search unpacks everything. The cost is real at scale. [Uber reported](https://www.uber.com/blog/reducing-logging-cost-by-two-orders-of-magnitude-using-clp) that a month of uncompressed logs from its data platform would have cost 1.8 million dollars a year to keep.

## Approach

Log lines look like text and behave like a table. They come from a small number of print statements, so each line can be split into fixed wording and a few variables. The engine stores each variable position as a typed column, where similar values sit together and compress well.

The same structure makes searching fast. A query first asks which templates could contain the text, then which blocks could contain the identifier. Only then is anything decompressed.

## Mathematics

Each block carries an xor filter, a compact structure that can say “definitely not here” or “possibly here” and never misses a real match. It stores an 8-bit fingerprint in about 1.23 slots per key:

{% include math/logs-filter.html %}

A Bloom filter of similar size has a false positive rate of about 0.82%. The coder underneath combines LZ77 matching with length-limited canonical Huffman codes. The gains add up. On the Hadoop log, LZ77 and Huffman coding of the plain text gives a ratio of 11.6, splitting into columns raises it to 19.3, and typed columns with a shared dictionary reach 31.9 before the search index is added.

## Implementation

The library covers parsing, column encoding, compression, four kinds of block index behind one interface, and a query planner. Every segment carries a CRC-32 checksum, and decoding is bounds-checked.

## Validation

All 19 release tests pass, with 99,779 individual checks. On 2,000 random searches the results were identical to grep.

| Measure | Result |
|---|---|
| 14.6 MB Hadoop log, index included | 28.5 times smaller |
| Same log with xz at its strongest | 18.2 times smaller, no index |
| Finding an identifier in 111 MB | 9.4 ms |
| Unpacking and scanning the same archive | 442 ms |
| Search time from 6.9 MB to 111 MB | Between 9.2 and 9.4 ms throughout |

## What went wrong

Searching for one ordinary word rebuilt more than half of the log. The planner assumed any variable could contain any character, so even a field that only ever held digits might have held the word. The file now records which characters each field has seen, and the same query is answered without reading any log data.

## Limits

Very small files do not repeat enough, and xz did better on five of eight samples of 2,000 lines. The default index cannot skip blocks for partial words, archives are written once, and ingestion uses one thread. The 111 MB log is synthetic.
