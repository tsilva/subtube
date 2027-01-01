const heading = document.querySelector('h1');
const statusText = document.querySelector('p');
const footer = document.querySelector('footer');
const retry = document.querySelector('button');
retry.onclick = () => location.reload();

function download(format, base, content, type) {
  const link = document.getElementById(format);
  link.download = base + '.' + format;
  link.href = URL.createObjectURL(new Blob([content], {type: type + ';charset=utf-8'}));
}

async function loadTranscript() {
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    const url = new URL(tab?.url || 'about:blank');
    const id = url.searchParams.get('v');
    if (!['https://www.youtube.com', 'https://youtube.com'].includes(url.origin) ||
        url.pathname !== '/watch' || !/^[-\w]{11}$/.test(id || '')) {
      throw Error('Open a regular YouTube video and click Subtube.');
    }
    const [{result}] = await chrome.scripting.executeScript({
      target: {tabId: tab.id}, func: readTranscript, args: [id]
    });
    if (!result?.segments?.length) throw Error(result?.error || 'Reload the video and try again.');

    const name = result.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60);
    const base = (name || 'Subtitles') + ' - ' + id;
    heading.textContent = result.title;
    const end = result.segments.at(-1).time + (result.duration ? ' of ' + result.duration : '');
    statusText.textContent = result.segments.length.toLocaleString() + ' captions · Last at ' + end + '. ' + result.warning;
    download('srt', base, srtFor(result), 'application/x-subrip');
    download('md', base, markdownFor(result), 'text/markdown');
    download('json', base, JSON.stringify(result, null, 2) + '\n', 'application/json');
  } catch (error) {
    heading.textContent = 'Couldn’t read this video';
    statusText.textContent = error.message;
    for (const link of footer.querySelectorAll('a')) link.hidden = true;
    retry.hidden = false;
  }
  footer.hidden = false;
}
loadTranscript();
