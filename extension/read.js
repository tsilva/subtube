// Runs in the active tab only. All data comes from the displayed YouTube page.
async function readTranscript(expectedId) {
  const clean = text => (text || '').replace(/\s+/g,' ').trim();
  const shown = el => el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const same = () => location.pathname === '/watch' && new URL(location.href).searchParams.get('v') === expectedId;
  const seconds = stamp => stamp.split(':').reduce((n,t)=>n*60+Number(t),0);
  function rows(){
    return Array.from(document.querySelectorAll('transcript-segment-view-model, ytd-transcript-segment-renderer'))
      .filter(shown).map(el=>{
        const time=clean(el.querySelector('.ytwTranscriptSegmentViewModelTimestamp, .segment-timestamp')?.innerText);
        const text=clean(el.querySelector('span.ytAttributedStringHost, .segment-text')?.innerText);
        return {time, start:seconds(time), text};
      });
  }
  let expanded=false, opened=false, previous='', stable=0;
  for(let i=0;i<60;i++){
    if(!same()) return {error:'The video changed. Open the extension again.'};
    const lines=rows();
    if(lines.length){
      const search=document.querySelector('input[placeholder="Search transcript"], input[aria-label="Search transcript"]');
      if(shown(search) && search.value.trim()) return {error:'Clear the transcript search field and try again.'};
      const fingerprint=JSON.stringify(lines);
      stable=previous===fingerprint ? stable+1 : 0;
      previous=fingerprint;
      if(stable>=2){
        if(lines.some((line,j)=>!line.text||!/^\d+(:[0-5]\d){1,2}$/.test(line.time)||(j && line.start<lines[j-1].start)))
          return {error:'The transcript has missing or unordered lines. Reopen the panel and try again.'};
        const title=clean(document.querySelector('h1.ytd-watch-metadata, h1 yt-formatted-string')?.innerText)||expectedId;
        const duration=clean(document.querySelector('.ytp-time-duration')?.innerText);
        const warning=duration && seconds(duration)-lines.at(-1).start>60 ? 'The last caption starts over a minute before the end. Check for an outro or missing text.' : '';
        return {video_id:expectedId,title,url:'https://www.youtube.com/watch?v='+expectedId,duration,segments:lines,warning};
      }
    }else{
      const show=Array.from(document.querySelectorAll('button,[role="button"]')).find(el=>shown(el)&&clean(el.innerText)==='Show transcript');
      if(show&&!opened){show.click();opened=true}
      else if(!expanded&&!opened){
        const expand=document.querySelector('#description-inline-expander #expand, ytd-watch-metadata #expand');
        if(shown(expand)){expand.click();expanded=true}
      }
    }
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  return {error:'Open Show transcript in the video description, clear any search, then try again. Some videos have no captions.'};
}

function markdownFor(video){
  const lines=video.segments.map(s=>'['+s.time+']('+video.url+'&t='+s.start+'s) '+s.text.replace(/[\\`*_{}\[\]<>]/g,'\\$&'));
  return ['# '+video.title.replace(/[<>]/g,''),video.url,video.warning,...lines].filter(Boolean).join('\n\n')+'\n';
}

// YouTube displays whole-second starts. Combine captions that start together.
function srtFor(video) {
  function timestamp(seconds) {
    const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
    return parts.map(part => String(part).padStart(2, '0')).join(':') + ',000';
  }

  const cues = [];
  for (const {start, text} of video.segments) {
    if (cues.at(-1)?.start === start) cues.at(-1).text += ' ' + text;
    else cues.push({start, text});
  }
  const duration = video.duration.split(':').reduce((n, part) => n * 60 + Number(part), 0);
  return cues.map(({start, text}, i) => {
    const lastEnd = duration > start ? Math.min(duration, start + 5) : start + 5;
    const end = cues[i + 1]?.start ?? lastEnd;
    return [i + 1, timestamp(start) + ' --> ' + timestamp(end), text, ''].join('\r\n');
  }).join('\r\n');
}
