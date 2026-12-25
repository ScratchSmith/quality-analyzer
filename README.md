<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.png">
    <img src="assets/logo-light.png" alt="Quality Analyzer logo: the ScratchSmith cat looking through a magnifying glass with a spectrum inside" height="210">
  </picture>
</p>

<h1 align="center">Quality Analyzer</h1>

<p align="center"><b>Is this FLAC really a FLAC?</b></p>

<p align="center">
  <a href="https://github.com/ScratchSmith/quality-analyzer/releases/latest"><b>Download for Windows</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/ScratchSmith">More tools</a> &nbsp;·&nbsp;
  <a href="README.es.md">Léelo en español</a>
</p>

<br>

<p align="center"><img src="assets/analyze-en.png" alt="Quality Analyzer with six tracks analyzed; one that claims to be FLAC shows up as “Looks like an MP3 in disguise”" width="900"></p>

<br>

## ฅ^•ﻌ•^ฅ &nbsp; The name on the file isn't always what you hear

Anyone can take an MP3, save it as FLAC and call it a day. The file gets bigger and the name looks great, but what was lost along the way never comes back. And you find out in the booth, on the big system.

Quality Analyzer looks inside the audio and tells you, in one sentence, **whether a track sounds like it says it does.**

<br>

## ⋆˚✿˖° &nbsp; What you can do with it

- **Check your music in one go.** Drop in tracks, folders or playlists and get straight to the point: good, unsure and bad.
- **See it while you hear it.** Press play and follow the line across the spectrum. Click anywhere to jump there.
- **Know what's playing.** Live waveform, spectrum, levels and LUFS, so you can tell a quiet spot in the track from a problem with your sound.
- **Compare before and after.** Add the original and its converted version and see how much got lost on the way.
- **Take the report with you.** Save the whole list to a file any spreadsheet can open.

It reads MP3, WAV, FLAC, AIFF, M4A, AAC, ALAC, OGG, Opus, WMA, WavPack and APE. **Your files stay untouched.**

<br>

<p align="center"><img src="assets/compare-en.png" alt="An original compared with its MP3: one big number and five bars, from lows to air" width="900"></p>

<br>

## ₍^. .^₎⟆ &nbsp; What each verdict means

| | It says | Your move |
|:-:|---|---|
| 🔵 | **Sounds as it should** | Pack it |
| 🔵 | **Comes from a streaming service** | That's the service's normal cutoff, not a flaw |
| 🟡 | **Hard to say** | Some highs are missing, but it could be the mix. Give it a listen |
| 🟡 | **Could come from a 320 MP3** | It will sound fine, though it may not be the original |
| 🟡 | **Not really high resolution** | You can play it; it just takes up more space than it should |
| 🟡 | **Slightly below what it says** | The difference is small. Give it a listen |
| 🔴 | **Looks like an MP3 in disguise** | Find another copy |
| 🔴 | **Sounds like less than it says** | Someone raised the bitrate. Find another copy |

**It's a very good hint, not a final ruling.** The app measures where the highs end and how they stop, and makes an estimate from that. An old, lo-fi or dark-sounding track can look suspicious when it isn't. When the app is unsure it will tell you, and that's when your ears take over.

<br>

## ⋆˙⟡ &nbsp; Getting started is easy

1. **[Download the installer](https://github.com/ScratchSmith/quality-analyzer/releases/latest)** and open it. No admin rights needed.
2. **Drop your music** into the window.
3. **Check the red ones first.** The rest can wait.

You need 64-bit Windows and about 210 MB of free space. It's tested on Windows 11; it should work on Windows 10, but I haven't been able to check yet. If you run it there, let me know how it goes. It speaks English and Spanish.

<details>
<summary><b>Windows warns me about an "unknown publisher". Is that normal?</b></summary>
<br>

Yes. The installer isn't digitally signed yet, and Windows warns about any new unsigned app. If you downloaded it from this page, click **More info** and then **Run anyway**.

</details>

<details>
<summary><b>How does it know where a track came from?</b></summary>
<br>

When it compresses, an MP3 usually throws away the highs above a certain frequency, and each quality cuts at a different spot: a 128 MP3 at around 16 or 17 kHz, a 320 at around 20 kHz. That cut stays there even if you later save the file as FLAC. Quality Analyzer looks for it, checks whether it's a hard step or a natural fade, and turns it into a sentence.

In **Compare**, it makes a 320 MP3 from your original and uses it as the reference, so the number means the same thing for every track.

</details>

<br>

## (=^･ω･^=) &nbsp; Something doesn't add up?

If a verdict looks wrong to you, I want to know: that's how it gets better. Click **"Doesn't add up?"** in the app and it gets the summary ready for you to paste. You can also tell me in [Issues](https://github.com/ScratchSmith/quality-analyzer/issues), on [Instagram](https://www.instagram.com/scratch.smith/) or on [X](https://x.com/ScratchSmith_). Tell me what it said and where the file came from; no need to send the music.

<br>

## ⋆˚✿˖° &nbsp; Did it save you some time?

Quality Analyzer is free, and so is everything I release here. If it kept a bad file out of your set and you'd like to give something back, you can **[support ScratchSmith on Patreon](https://www.patreon.com/ScratchSmith)**. You'll help me build the next tool, and some tiers get to try new versions early, before they come out here for everyone.

<br>

<p align="center"><b>See you in the booth</b> &nbsp; ฅ^•ﻌ•^ฅ</p>

<p align="center"><sub>Open source under the <a href="LICENSE">GPL v3</a> or later. <a href="BUILDING.md">How to build it</a>.<br>Built with <a href="https://ffmpeg.org">FFmpeg</a> (LGPL v3), Python and NumPy. Their licenses come with the app, in the <code>licenses</code> folder.</sub></p>
