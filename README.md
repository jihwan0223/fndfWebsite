# fndfWebsite
내 웹사이트

## PDF 다시 만들기

내용이나 사진을 바꾸면 다운로드용 `portfolio.pdf`도 새로 만든다. 이 폴더에서 PowerShell로 실행:

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --no-pdf-header-footer --virtual-time-budget=15000 "--user-data-dir=$env:TEMP\portfolio-pdf" "--print-to-pdf=$PWD\portfolio.pdf" ([uri]"$PWD\pdf.html").AbsoluteUri | Out-Null
```

## 시연 영상 넣기

파일 하나는 25MB 아래여야 배포된다. `videos/<이름>.mp4`를 넣고, 재생 바로 이동할 수 있게 조각도 만든다. (먼저 `videos/<이름>` 폴더를 만든다)

```powershell
ffmpeg -i videos/<이름>.mp4 -c copy -f hls -hls_time 6 -hls_playlist_type vod -hls_segment_filename "videos/<이름>/%02d.ts" videos/<이름>/index.m3u8
```
