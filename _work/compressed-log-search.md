---
title: "Compressed log search"
order: 6
description: "A C++17 storage engine that compresses system logs and answers exact searches without unpacking the archive."
lead: "Logs are expensive to keep and slow to search. Can one file format fix both?"
tools: "C++17 with no third-party libraries, Code::Blocks."
repo: "https://github.com/yasminetriguii/compressed-log-search"
figure: "archive"
caption: "Areas to scale. The large square is the original log, the outline is the strongest xz setting, and yellow is this archive with its index."
report: "https://github.com/yasminetriguii/compressed-log-search/blob/main/docs/technical-report.pdf"
---

## Problem

Teams keep logs so they can investigate incidents. A full-text index answers quickly but can be about as large as the logs. Ordinary compression is cheap to store, but every search unpacks everything.

## Approach

Log lines come from a small number of print statements. The engine splits each line into its fixed wording and its variables, stores each variable position as a typed column, and compresses the columns with its own LZ77 and Huffman coder.

A search asks which templates could contain the text, then which blocks could contain the identifier. Only then does it decompress anything.

## Architecture

The library covers parsing, column encoding, compression, four kinds of block index behind one interface, and a query planner. Every segment carries a checksum. The default index is an xor filter, which rules out blocks that cannot hold the word.

## What went wrong

Searching for one ordinary word rebuilt more than half of the log. The planner assumed any variable could contain any character, so even a field that only ever held digits might have held the word. The file now records which characters each field has seen. The same query is answered without reading any log data.

## Outcome

| Measure | Result |
|---|---|
| 14.6 MB Hadoop log, index included | 28.5 times smaller |
| Same log with xz at its strongest | 18.2 times smaller, no index |
| Finding an identifier in 111 MB | 9.4 ms |
| Unpacking and scanning the same archive | 442 ms |
| 2,000 random searches against grep | Identical results |

## Limits

Very small files do not repeat enough. xz did better on five of eight samples of 2,000 lines. The default index cannot skip blocks for partial words, archives are written once, and ingestion uses one thread.
