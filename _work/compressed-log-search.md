---
key: "compressed-log-search"
title: "Searching a log without unpacking it"
name: "Compressed log search"
order: 5
field: "night"
essay: "a-search-engine-that-says-no"
description: "A C++17 storage engine that compresses system logs and answers exact searches without unpacking the archive."
lead: "Logs are expensive to keep searchable and tedious to search once compressed. The way out begins with noticing that they were never really text."
finding: "9.4 milliseconds to find one identifier in a 111 MB log, with the archive still compressed."
significance: "Keeping logs searchable usually means paying for an index about as large as the logs. Compressing them is cheap until somebody has a question, and then everything has to be unpacked. Log lines behave more like rows of a table than like prose, though, and that structure can serve both purposes. This C++17 engine uses it to shrink the text and to decide which blocks are worth opening."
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

Teams keep logs for the day something breaks. A full-text index answers questions quickly but can take up about as much room as the logs, while ordinary compression is cheap to store and has to be undone for every search. At scale the bill becomes serious. [Uber reported](https://www.uber.com/blog/reducing-logging-cost-by-two-orders-of-magnitude-using-clp) that a month of uncompressed logs from its data platform would have cost 1.8 million dollars a year to keep.

## Lines that behave like rows

A log looks like text and is written by a small number of print statements, so most of each line is fixed wording with a few values dropped in. The engine separates the two. It learns the templates and stores each variable position as a typed column, where similar values sit next to each other and compress well.

What helped the storage turned out to help the search. A query first asks which templates could contain the text, then which blocks could contain the identifier, and decompression happens only for whatever is left.

## A filter that never misses

Each block carries an xor filter, a compact structure that answers either “definitely not here” or “possibly here” and never overlooks a real match. It stores an 8-bit fingerprint in about 1.23 slots per key:

{% include math/logs-filter.html %}

A Bloom filter of similar size has a false positive rate of about 0.82%, roughly twice as high. Underneath, the coder combines LZ77 matching with length-limited canonical Huffman codes, and it is instructive to see where the gains come from. On the Hadoop log, compressing the plain text gives a ratio of 11.6. Splitting it into columns raises that to 19.3, and typed columns with a shared dictionary reach 31.9 before the search index is added. Most of the improvement comes from understanding the data, and the compression algorithm hardly changes along the way.

## Measured against grep

The library has no third-party dependencies. Its tests centre on one property, that for any text, any query and any index, a search must return what a line-by-line scan returns. All 19 release tests pass, with 99,779 individual checks, and 2,000 random searches gave the same results as grep. Every segment carries a CRC-32 checksum and decoding is bounds-checked.

| Measure | Result |
|---|---|
| 14.6 MB Hadoop log, index included | 28.5 times smaller |
| Same log with xz at its strongest | 18.2 times smaller, no index |
| Finding an identifier in 111 MB | 9.4 ms |
| Unpacking and scanning the same archive | 442 ms |
| Search time from 6.9 MB to 111 MB | Between 9.2 and 9.4 ms throughout |

The last row is the one I find most satisfying. The log grew sixteenfold and the search time stayed where it was.

## The word that opened half the archive

An early version handled identifiers well and then rebuilt more than half of the log to count one ordinary word. The planner had assumed that any variable might contain any character, so even a field that only ever held digits was treated as a possible hiding place. The file now records which characters each field has actually seen, and the same query is answered without reading any log data.

I also caught myself running an unfair comparison. The filters were being read from disk for every query while the competing index stayed in memory after its first use, so I changed the benchmark to load both before timing starts.

## Where it loses

Very small files do not repeat enough for the structure to pay off, and xz did better on five of eight samples of 2,000 lines. The default index cannot skip blocks for partial words, archives are written once, and ingestion uses a single thread. The 111 MB log is synthetic.
