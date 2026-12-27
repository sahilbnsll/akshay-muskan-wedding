# The whole round on the finished build:  bash scripts/checks/round.sh   (about 30 minutes, phones and tablets first; keep the computer free)
S="$(mktemp -d)"; export BASE=http://localhost:3055
(node node_modules/next/dist/bin/next build > $S/build.log 2>&1) || { tail -20 $S/build.log; echo BUILD_FAILED; exit 1; }; tail -4 $S/build.log
node scripts/checks/hook.mjs & H=$!
WISHES_WEBHOOK_URL=http://127.0.0.1:3056/exec WISHES_WEBHOOK_SECRET=test-phrase node node_modules/next/dist/bin/next start -p 3055 > $S/site.log 2>&1 & N=$!
for i in $(seq 40); do curl -s -o /dev/null http://localhost:3055/api/wishes && break; sleep .5; done; curl -s "http://127.0.0.1:3056/fill?n=23" > /dev/null
f(){ grep -E "FAIL|CRASH|pass|EDGE|SMALL|COVERED|CUT|BUSY|errors: [^n]|frames below|longest" | grep -v "cb-name" | cut -c1-260 | sed "s/^/$1 $2: /"; }
r(){ p=$1; shift; timeout 150 node scripts/checks/$1.mjs $p $2 $3 2>&1 | f $1 $2; }
( for z in 360x560 375x553 390x664 412x732 430x740 768x1024 820x1180 1024x768 1180x820; do r 9843 phone $z; done; for z in 360x560 390x844 820x1180 1366x700; do r 9843 switch $z; done; for z in 390x844 820x1180; do r 9843 knot $z; r 9843 turn $z; r 9843 boards $z; r 9843 guests $z; r 9843 audit $z; done; for z in 390x664 1366x700; do r 9843 calm2 $z; r 9843 sweep $z; done; r 9843 anchors 390x664; timeout 110 node scripts/checks/cards.mjs 9843 360x560 375x553 390x664 412x732 430x740 768x1024 820x1180 | tail -10 ) &
A=$!
( for z in 360x560 390x664 430x740 820x1180; do for t in names gate menu gal; do r 9853 $t $z; done; done; for z in 390x664 820x1180 1180x820 1366x700; do r 9853 act $z lagan,bhaat,haldi; r 9853 act $z mehendi,phera; r 9853 act $z baraat,reception; done ) &
B=$!
wait $A $B
for z in 360x560 390x664 1366x700; do r 9843 wall $z; r 9843 wishes1 $z; curl -s "http://127.0.0.1:3056/fill?n=23" > /dev/null; done
LIMIT=150 timeout 190 node scripts/checks/smooth.mjs 9843 390x844 2>&1 | cut -c1-180; timeout 100 node scripts/checks/recipes.mjs 9843 390x844 2>&1 | tail -8 | cut -c1-300
kill $N $H; echo ROUND_DONE
