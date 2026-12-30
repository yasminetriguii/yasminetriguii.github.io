---
title: "A search engine that mostly says no"
deck: "Finding one identifier among 104,815 log lines took five steps. Four of them were spent establishing where it could not be."
summary: "It is possible to search a compressed archive without unpacking it, as long as you are willing to spend most of your effort on ruling things out."
date: 2026-12-30
order: 5
project: compressed-log-search
thumb: /assets/img/plates/archive.svg
topics: "Data structures, compression"
---

Here is a line from the sort of file that nobody reads until something has gone wrong:

```
081109 203615 148 INFO dfs.DataNode$PacketResponder: PacketResponder 1 for block blk_38865049064139660 terminating
```

A busy system writes millions of these. They are kept because one of them may matter some day, and keeping them is expensive in one of two ways. You can index them, in which case searching is quick and the index may be about as large as the logs. Or you can compress them, in which case storage is cheap and every question begins by unpacking everything.

I wanted to see how much of that choice was real.

## Not text, really

Read a few thousand log lines in a row and they stop looking like language. The line above was produced by a print statement that some programmer wrote once. The words are always the same, and only the time, the thread and the block number change. In 104,815 lines from a Hadoop file system there turned out to be 31 different templates.

So the first thing the engine does is take the lines apart. The fixed wording is stored once. Each changing position becomes a column, with dates beside dates and block numbers beside block numbers, and columns of similar things compress extremely well.

{% include fig/template.html %}

How much of the benefit comes from that rearrangement can be measured, because the compression algorithm underneath stays the same throughout. Given the plain text, my coder shrinks it 11.6 times, exactly level with gzip at its strongest setting. Given the columns, it reaches 24. If identifiers that appear in several kinds of message are also stored only once, it reaches 31.9.

Nothing about the compressor improved along the way. It was handed a better description of the same data, and that was worth nearly three times as much as the algorithm on its own.

## Asking what is impossible

The same structure helps with searching, though the engine goes about it backwards. It doesn't look for the thing you asked for. It works through a series of increasingly specific reasons why the thing cannot be somewhere.

{% include fig/funnel.html %}

First come the templates. If neither the fixed wording nor the fields of some message type could ever have produced the query, that message type is finished with. Then come the blocks, each holding 16,384 lines. A block that contains none of the surviving templates can be dropped.

The third step does most of the work. Every block carries a small structure called an xor filter,[^xor] which has seen all the identifiers in the block and can answer one question about any other. Its two possible replies are *definitely not here* and *possibly here*. It keeps an 8-bit fingerprint for each identifier, arranged so that three table lookups combined with exclusive-or reproduce it:

{% include math/logs-filter.html %}

If the fingerprint doesn't match, the identifier was never in the block. If it does match, then either it is there or a coincidence has occurred, and coincidences happen about once in 256 tries. For fewer than ten bits per identifier, that is a remarkable amount of certainty about absence.

Only then is anything decompressed. One block of seven is opened, 16,384 lines are rebuilt, and 13 are returned. On a 111 MB log the whole process takes 9.4 milliseconds, against 442 to unpack and scan everything. The time hardly changes as the log grows, because a bigger log mostly means more places to rule out, and ruling one out costs almost nothing.

The oddest measurement concerns failure. Searching for an identifier that exists takes about 4 milliseconds in the comparison I ran. Searching for one that doesn't exist takes 0.07. The engine is more than fifty times faster at telling you that you are wrong.

## The word PacketResponder

An early version was excellent with identifiers. Asked to count an ordinary word, one that belongs to the fixed wording of several templates, it rebuilt more than half of the log to give an answer.

The reasoning was impeccable and useless. The word might appear in the fixed text of a template, which can be checked instantly. But it might also appear inside a variable, and since the engine knew nothing about what the variables contained, it had to treat every one of them as a suspect. That included the fields that had only ever held numbers.

The repair was to keep a little gossip. For each field, the file now records the set of characters that have ever appeared in it and the longest value it has held. That takes 128 bits and a length. A field that has only seen digits cannot be hiding `PacketResponder`. The same query is now answered without reading any log data at all. The share of lines rebuilt went from 55% to zero.

## An improvement that made things worse

I should report the other direction too. The shared dictionary did nothing for one kind of synthetic log, because identifiers like `req-ab3f` and `req-7c01` were being sorted into different groups by whatever came before their first digit. Grouping them more sensibly raised the compression ratio on that log from 5.5 to 9.4.

It also lowered the ratio on the Hadoop log, very slightly at the default block size and by about 7% with smaller blocks. I did not find out why. The change stayed because identifiers of that form are common in real services, and the development log says plainly that the cause was not isolated. It is still open.

## Where you should not use it

For anything under about 11 MB, scanning the raw text is faster, and you should do that. On very small files the structure has no time to repay its overhead, and a strong general-purpose compressor beat mine on five of eight samples of 2,000 lines. If you search for fragments of words instead of whole ones, the default filter cannot help, and the index that can costs about a third of the compression.

The filters are also never allowed to decide anything. All they can do is excuse a block from being searched. Every line that survives is rebuilt and compared with the query as text, and across 2,000 random searches the results were identical to grep. It is quite a comfortable arrangement. The clever part of the program can only ever save time, and the part that decides whether you get the right answer is a string comparison.

[^xor]: T. M. Graf and D. Lemire, [Xor filters: faster and smaller than Bloom and cuckoo filters](https://doi.org/10.1145/3376122), *ACM Journal of Experimental Algorithmics* 25, 2020. The Hadoop log is from [Loghub](https://arxiv.org/abs/2008.06448).
