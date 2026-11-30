# fndfWebsite
내 웹사이트

## PDF 다시 만들기

내용이나 사진을 바꾸면 다운로드용 `portfolio.pdf`도 새로 만든다. 이 폴더에서 PowerShell로 실행:

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --no-pdf-header-footer --virtual-time-budget=15000 "--user-data-dir=$env:TEMP\portfolio-pdf" "--print-to-pdf=$PWD\portfolio.pdf" ([uri]"$PWD\pdf.html").AbsoluteUri | Out-Null
```
