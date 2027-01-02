#!/bin/bash
# Builds site/bundle.js: app5..app21 in order, minified. app10's own loader is skipped by setting window.__twMore first.
set -e
R=/home/claude/tickerwise-data/site
T=$(mktemp)
for n in 5 6 7 8 9; do cat $R/app$n.js; echo ';'; done > $T
echo 'window.__twMore=1;' >> $T
for n in 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 67 64 65 68 73 70 71 72 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 95 90 91 92 93 94 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 118 120 122 123 119 121 124 66; do cat $R/app$n.js; echo ';'; done >> $T
/home/claude/tools/node_modules/.bin/terser $T -c passes=1 -m --ecma 2020 -o $R/bundle.js
rm $T; ls -la $R/bundle.js
