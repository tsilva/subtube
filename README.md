<p align="center">
  <img src="logo.png" width="80" alt="Subtube" />
  <br />
  <!-- repo-tagline:start -->
  <strong>🎬 Download YouTube subtitles in your browser 💬</strong>
  <!-- repo-tagline:end -->
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT license" /></a>
</p>

Subtube saves the captions on the YouTube video you’re watching. It reads YouTube’s transcript panel when you click the extension. Everything stays in your browser, with no API key or separate service.

## Download subtitles

1. Download and unzip this repository. Keep the folder where you want the extension to live.
2. Open `brave://extensions` in Brave or `chrome://extensions` in Chrome. Enable **Developer mode**, click **Load unpacked**, and choose the [extension](extension/) folder containing `manifest.json`.
3. Open a YouTube video with captions. Click **Subtube** in the Extensions menu and keep the popup open until you see the video title and caption count.
4. Choose **Save SRT** for a video player, **Markdown** for linked timestamps, or **JSON** for structured text.

YouTube displays whole-second start times. SRT cues end when the next cue starts. The last cue lasts up to five seconds when the video duration is available.

If the panel doesn’t open, choose **Show transcript** in the video description, clear any search, select your language, and try again. Videos without transcripts can’t be exported.

[MIT license](LICENSE)
