---
title: "A search engine that mostly says no"
deck: "In 1970 a programmer worked out how to look up fewer words by keeping a list that was allowed to be wrong. The idea is now nearly everywhere."
summary: "Finding one identifier among 104,815 log lines took five steps, and four of them were spent establishing where it could not be."
date: 2026-12-30
revised: 2026-12-31
order: 8
project: compressed-log-search
thumb: /assets/img/plates/archive.svg
topics: "Data structures, compression"
about: [compression, search, uncertainty]
lab: archive
problem: false-alarms
related: the-sum-that-stopped
---

Suppose you are writing a program to hyphenate English, and it is 1970. There are half a million words to deal with. For nine in ten of them a few simple rules will do. The rest are exceptions and have to be looked up on a disk, which is slow, and they can't all be kept in memory, which is small. The maddening part is that you can't tell whether a word is an exception without looking it up.

Burton Bloom, who used this example in a four-page paper that year, proposed keeping something smaller than a list of the exceptions.[^bloom] It would be a smudge of the list, a few bits for each word overlapping with the bits of all the others. You could ask it about any word. If it said no, the word was certainly not an exception, and you could use the rules. If it said yes, it might be mistaken, and you had better check the disk.

What makes this clever is the direction of the mistakes. An unreliable list sounds useless. A list that is unreliable only when it says yes is a different thing entirely, because yes was going to cost you a trip to the disk anyway.

## Two ways to keep a diary

Here is a line from a diary that a computer kept.

```
081109 203615 148 INFO dfs.DataNode$PacketResponder: PacketResponder 1 for block blk_38865049064139660 terminating
```

A large system writes millions of these, and they are kept in case one of them matters. You can index them, which makes searching quick and can take as much room as the diary itself. Or you can compress them, which makes storage cheap and means that every question starts with unpacking everything.

I built an engine to see how far one could go towards having both, and it turned into an exercise in saying no.

Its first discovery is that this isn't really writing. The line above came from a print statement that a programmer wrote once, and only the time, the thread and the block number ever change. Among 104,815 lines from one Hadoop system there were 31 different sentences.

{% include fig/template.html %}

If you store each sentence once and put the changing parts in columns, dates with dates and numbers with numbers, then the same compressor that shrank the text 11.6 times will shrink the columns 24 times. With repeated identifiers stored only once, it reaches 31.9. The compressor hadn't improved. It had been given a better description of what it was looking at, and most of the compression turned out to be in the description.

## Where it cannot be

Now ask for one block number. The engine doesn't look for it. It works down a list of reasons why it needn't.

{% include fig/funnel.html %}

Some sentences could never contain a block number, so every line built from them is out. The remaining lines are stored in seven large blocks, and each carries a descendant of Bloom's smudge, called an xor filter.[^xor] It keeps an eight-bit fingerprint of every identifier in the block. If the fingerprint doesn't match, the identifier was never there. If it does, there is one chance in 256 that it is a coincidence.

Six of the seven say no. The last is opened, 16,384 lines are unpacked, and 13 are handed over. On a log of 111 megabytes this takes 9.4 milliseconds, against 442 for unpacking everything and reading it.

The strangest measurement is a different one. Asking for something that exists took about 4 milliseconds in one comparison. Asking for something that *doesn't* exist took 0.07. The engine is more than fifty times faster at telling you that you're wrong, and in an investigation, being told quickly that you're wrong is often what you need.

<details class="working"><summary>How three lookups make a fingerprint</summary>
<p>Each identifier <i>x</i> picks three places in a table <i>B</i>, and the table is filled in so that combining the three with exclusive-or gives back the identifier's fingerprint:</p>
{% include math/logs-filter.html %}
<p>For an identifier that was never stored, the three places hold numbers that have nothing to do with it, and they agree with its fingerprint by accident once in 256 times. The table costs just under ten bits for each identifier, about 15 per cent less than a Bloom filter of the same accuracy.</p>
</details>

## Gossip about numbers

Saying no depends on knowing a little about everything, and an early version knew too little. It was superb with identifiers. Asked to count the ordinary word `PacketResponder`, it unpacked more than half the archive.

Its reasoning couldn't be faulted. The word appears in the fixed part of several sentences, and those can be counted without unpacking anything. But it might also be hiding in one of the variable parts. The engine had no idea what those contained, so it opened them all and looked, including the ones that had never held anything but digits.

The cure was to let it keep some gossip. For each column, the file now notes which characters have ever been seen there, and how long the longest entry was. That is 128 bits and a number. A column that has only ever contained digits can't be sheltering a PacketResponder. The same question is now answered without opening anything, and the share of the archive unpacked fell from 55 per cent to zero.

## Who gets the last word

It is worth being clear about when all this is a bad idea. Under about 11 megabytes, just read the file. For fragments of words, the filters can't help. On some very small logs an ordinary compressor beat mine outright.

And the filter is never believed when it says yes. Every line that survives is rebuilt and compared with the query, one character at a time, by code so dull that there is nowhere in it for a mistake to live. Across 2,000 random searches the results matched `grep` exactly.

That division of labour is the real inheritance from 1970. Bloom's program had a clever part, which could be wrong, and a dull part, which couldn't. The clever part was allowed to decide only how much work the dull part had to do. It is a good arrangement, and there are newer kinds of clever program that would be easier to trust if somebody had built the dull half too.

[^bloom]: B. H. Bloom, [Space/time trade-offs in hash coding with allowable errors](https://doi.org/10.1145/362686.362692), *Communications of the ACM* 13(7), 422–426, 1970.
[^xor]: T. M. Graf and D. Lemire, [Xor filters: faster and smaller than Bloom and cuckoo filters](https://doi.org/10.1145/3376122), *ACM Journal of Experimental Algorithmics* 25, 2020. The Hadoop log is from [Loghub](https://arxiv.org/abs/2008.06448).
