# 3.6o Amendment 1: the coordinate search re-run with the merit fixed (tools/search2.ts), its logs and a summary

```
[tall 12 s] re-evaluated 51; starts today -50.46; re draw 1258 -216.00; re draw 974 -299.00; re draw 2390 -307.00; re draw 98 -308.00; re draw 2933 -320.00
[tall 41 s] start 0 (today): merit -50.457 → -38.923 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[tall 83 s] start 1 (re draw 1258): merit -216.000 → -35.344 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[tall 117 s] start 2 (re draw 974): merit -299.000 → -43.632 (fails 1,4y,4l,4h,5t,5f,5a; least ζ fitted -1.000)
[tall 161 s] start 3 (re draw 2390): merit -307.000 → -45.399 (fails 1,4y,4h,5a,5f,5t; least ζ fitted -1.000)
[tall 209 s] start 4 (re draw 98): merit -308.000 → -35.796 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[tall 254 s] start 5 (re draw 2933): merit -320.000 → -44.822 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[tall 254 s] done: 1186 evaluated, 0 pass checks 1, 3, 4, 5
[Compress 13 s] re-evaluated 51; starts today -48.90; re draw 1722 -120.00; re draw 1743 -142.00; re draw 66 -150.00; re draw 1928 -157.00; re draw 1187 -160.00
[Compress 44 s] start 0 (today): merit -48.904 → -48.286 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[Compress 85 s] start 1 (re draw 1722): merit -120.000 → -61.053 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[Compress 138 s] start 2 (re draw 1743): merit -142.000 → -47.675 (fails 1,4y,4h,5a,5t,5f; least ζ fitted -1.000)
[Compress 162 s] start 3 (re draw 66): merit -150.000 → -58.000 (fails 1,5f,4y,5a,5t,4h,4l; least ζ fitted -1.000)
[Compress 193 s] start 4 (re draw 1928): merit -157.000 → -59.000 (fails 1,5f,4y,5t,5a,4h,4l; least ζ fitted -1.000)
[Compress 217 s] start 5 (re draw 1187): merit -160.000 → -59.000 (fails 1,4y,4h,5t,5f,5a; least ζ fitted -1.000)
[Compress 217 s] done: 985 evaluated, 0 pass checks 1, 3, 4, 5
[tuck 13 s] re-evaluated 51; starts today -37.73; re coord 0 -12.88; re coord 0 -12.88; re coord 0 -12.88; re coord 0 -12.89; re coord 0 -12.89
[tuck 65 s] start 0 (today): merit -37.732 → -34.007 (fails 1,4y,4h,5t,4l,5a,5f; least ζ fitted -1.000)
[tuck 78 s] start 1 (re coord 0): merit -12.885 → -12.825 (fails 1,4l,5f,5a; least ζ fitted -0.491)
[tuck 80 s] start 2 (re coord 0): merit -12.885 → -12.825 (fails 1,4l,5f,5a; least ζ fitted -0.491)
[tuck 80 s] start 3 (re coord 0): merit -12.885 → -12.825 (fails 1,4l,5f,5a; least ζ fitted -0.491)
[tuck 103 s] start 4 (re coord 0): merit -12.888 → -12.840 (fails 1,5f,4l,5a; least ζ fitted -0.492)
[tuck 122 s] start 5 (re coord 0): merit -12.890 → -12.840 (fails 1,5f,4l,5a; least ζ fitted -0.492)
[tuck 122 s] done: 533 evaluated, 0 pass checks 1, 3, 4, 5
```

Summary (per stance: evaluated; passing each check; the fewest real-unstable cases of 8 in any candidate; the least largest |z| a tick over the 8 cases in any candidate):

```
tall: 1186 evaluated; pass 1 0, 3 1186, 4 1 (today only), 5 1; all four 0; fewest real-unstable cases 1; least largest |z| 1.0036
Compress: 985 evaluated; pass 1 0, 3 985, 4 1 (today only), 5 1; all four 0; fewest real-unstable cases 2; least largest |z| 1.0281
tuck: 533 evaluated; pass 1 0, 3 533, 4 1 (today only), 5 5; all four 0; fewest real-unstable cases 0; least largest |z| 1.1332
```
