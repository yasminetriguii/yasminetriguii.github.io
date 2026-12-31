---
title: "Pack it and still find things"
deck: "Sixteen thousand lines from a computer’s diary. Decide how to pack them, and then look for a needle."
order: 7
about: [compression, search]
essay: a-search-engine-that-says-no
project: compressed-log-search
problem: false-alarms
tries:
  - "Take the lines apart into columns, and see how much smaller the same archive becomes with the same compressor."
  - "Search for something that isn’t there. Then set the note to nothing and search again."
  - "Make the blocks as small as they go. Searching becomes nearly free, and the archive grows."
  - "Search for the word PacketResponder. No filter can help with a word that is everywhere."
model: "The log is invented in the style of a Hadoop file system. The compression is real. It is the browser’s own, run on every block, and the sizes shown are what it produced."
real: "On 104,815 lines of a real Hadoop log, the project’s own compressor went from 11.6 times smaller to 31.9 when the lines were taken apart, and found one identifier in a 111 MB log in 9.4 milliseconds."
---
Each square is a block of lines, compressed separately. When you search, a pale square has been ruled out without being opened. A blue one was opened and contained what you wanted. A rust one was opened for nothing.

There are two things to keep small, what you store and what you have to unpack for each question, and they pull against each other. Try to get both bars short.

<details class="working"><summary>How a block can say no</summary>
<p>For each word in the block, the filter keeps a short fingerprint of a few bits. A word that isn't there still matches by accident with a probability of one in 2 to the power of the number of bits, so each extra bit halves the wasted work and costs about 1.23 bits of storage for every different word.</p>
{% include math/logs-filter.html %}
</details>
