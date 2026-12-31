---
title: "Guessing the next letter"
date: 2026-12-31
about: [compression, uncertainty]
source: "C. E. Shannon, “Prediction and entropy of printed English”, *Bell System Technical Journal* 30(1), 50–64, 1951."
link: https://doi.org/10.1002/j.1538-7305.1951.tb01366.x
---
In 1951 Claude Shannon measured how much of English is unnecessary by asking people to guess it. They were shown a passage up to some point and had to name the next letter, trying again until they were right. Most of the time they were right at once.

Written with no assumptions, a letter or space needs nearly five bits. From the number of guesses, Shannon estimated that ordinary English carries about one bit for each. The rest is habit, spelling and grammar, which a reader could have filled in.

This is also a definition of compression. A program that makes a file smaller is a program that guesses what comes next and writes down only its mistakes. The better it understands what it is reading, the less it has to write, so the size of a compressed file measures how surprised something was.
