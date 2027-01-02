# Landmark product walkthrough

The finished cut runs 2 minutes 53.5 seconds at 30 fps. The master is 1920 × 1080. The smaller share copy is 1280 × 720. Both include the Malayalam captions. The UTF-8 SRT is for reuse in another edit. Enabling it over the burned-in copy will duplicate the captions.

The recording uses Landmark’s local Next.js production build in an isolated Playwright context with fictional data. All business actions use the existing UI. The local transport passes requests to the Next.js handler in process and reads original photos from public. No account, backend or external message delivery is involved. The mock enquiry, note, email draft, scheduled visit, approval, publication and price change are confined to the temporary browser profile. The exported film uses edited sequences of real browser frames with timed holds, cursor callouts, animated crops and transitions. The cursor is an editorial overlay. The original page animation and scroll sequence are sampled in entrance.mjs and motion.mjs.

## Rebuild from the Landmark repository root

Use the existing production build, Playwright Chromium, Node 24, Python 3 with Pillow, FFmpeg, FFprobe and FFplay on PATH. The caption compositor uses Windows Nirmala UI and the project’s bundled Outfit and Instrument Serif fonts. The title uses the existing Landmark mark. CodeCrest Studio appears as text. The closing number comes from the previously supplied studio contact.

```powershell
$env:LOCAL = "1"
node landmark-demo-video/app.mjs
node landmark-demo-video/record.mjs
node landmark-demo-video/motion.mjs
node landmark-demo-video/entrance.mjs
node landmark-demo-video/design.mjs
python landmark-demo-video/edit.py
python landmark-demo-video/verify.py
```

For a connected recording of the same frontend demo, leave LOCAL unset. app.mjs defaults to https://realestatecrmdemo.vercel.app. Confirm that it still uses simulated client-side submissions before running. Never run the submission sequence on a production CRM. The local capture uses the same site and dashboard in one session. The extra motion and entrance passes use separate temporary contexts. Date-sensitive fixtures and data can change the recorded results.

## Editing

timeline.txt pairs shot names and durations in seconds with captions. design.mjs creates the title plates, caption strips, timing data and SRT. edit.py makes both MP4s in the same FFmpeg run. Keep raw/ for re-editing. An optional authorized 164-second instrumental WAV named score.wav in this directory enables AAC with fades. No music or narration is embedded in this delivery. Verify playback separately if adding audio. verify.py checks the original cut length, number of caption cues, timing, stream metadata, full decode and rendered subtitle region. Update its expected duration and cue count if changing the cut.

Use the WhatsApp copy for convenient sharing. Sending as a document preserves the encoded file. In-app video compression can reduce small text clarity.

