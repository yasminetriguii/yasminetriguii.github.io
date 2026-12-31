---
title: "A third of a second"
date: 2026-12-31
about: [computer-arithmetic, verification]
source: "United States General Accounting Office, *Patriot missile defense: software problem led to system failure at Dhahran, Saudi Arabia*, IMTEC-92-26, 1992."
link: https://www.gao.gov/products/imtec-92-26
---
A tenth can't be written exactly in binary, just as a third can't be written exactly in decimal. The computer in a Patriot battery counted time in tenths of a second and stored each one with 24 bits, which made every tenth very slightly too short.

It hardly mattered when the system was switched off and on every few hours. On 25 February 1991, one battery had been running for more than a hundred. Its clock was wrong by 0.3433 seconds, and in that time a Scud missile travels over half a kilometre. The system looked for it in the wrong part of the sky, saw nothing there, and dropped the track. Twenty-eight soldiers were killed.

The investigators' report is short and calm. One detail in it is hard to forget. The error had already been found, and corrected software was on its way. It arrived the next day.
