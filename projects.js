// 포트폴리오 데이터 — 메인 페이지, 프로젝트 상세, PDF가 전부 여기서 읽음.
// 배열 순서 = 화면 순서 (가장 자신 있는 프로젝트를 맨 앞에).
// 이미지는 images/<id>/ 폴더에 넣으면 자동으로 뜸. 없으면 파일명이 적힌 빈칸으로 표시.

// 새로고침하면 보던 자리 대신 맨 위에서 시작 (모든 페이지가 이 파일을 읽음)
history.scrollRestoration = 'manual';
const PROJECTS = [
  {
    id: 'catchmind',
    title: '핸드마인드',
    headline: '**웹캠 손 인식**으로 그림을 그리고 맞히는 **온라인 멀티플레이** 그림 퀴즈 게임', // 프로젝트 한 줄 요약 (**굵게** 가능)
    intent: '마우스 대신 손가락으로 허공에 그림을 그리며 친구들과 함께 노는 그림 퀴즈.',
    tags: ['Unity', 'C#', 'Photon Fusion (Shared)', 'Photon Voice', 'RPC · 상태 동기화', 'Plastic SCM'],
    meta: {
      구분: '산학 캡스톤 프로젝트',
      기간: '2026.11 ~ 진행 중',
      인원: '4명',
      역할: '서버 · 네트워크 전체 — 방 생성 · 매칭, 방장 권한 게임 진행 · 정답 판정, 상태 동기화, 방장 교체 복구, 음성 채팅 (팀 내 최다 커밋)',
      플랫폼: 'PC',
    },
    flow: [
      { src: '01.png', caption: '방 찾기 · 입장', desc: '로비 **방 목록 실시간 갱신** · 비밀번호 방 · **빠른 입장** (사람 많은 방 우선)' },
      { src: '02.svg', caption: '그림 동기화', desc: '출제자 획을 **4바이트 점 묶음**으로 모아 전송 — 늦게 온 사람에겐 **기록 재전송**' },
      { src: '03.png', caption: '서버 판정', desc: '정답 채팅은 **방장에게만** 전송 → 방장이 판정 · 점수 → **결과만 모두에게**' },
    ],
    arch: {
      zones: [[0, 40, 250, 400, '참가자'], [510, 40, 490, 400, '방장 = 서버 역할 (State Authority)', true]],
      nodes: {
        drawer: [125, 125, 'pen', '출제자', 'CatchMindPen', true],
        guess: [125, 325, 'users', '맞히는 사람', '채팅으로 정답', true],
        check: [610, 125, 'shield', '입력 검증', '단계 · 보낸 사람 · 길이', true],
        game: [880, 125, 'server', '진행 · 정답 판정', 'CatchMindGame', true],
        state: [880, 325, 'data', '[Networked] 상태', '단계 · 타이머 · 점수', true],
      },
      edges: [
        ['drawer', 'check', '제시어 선택 · 채팅 RPC'], ['guess', 'check', '정답 · 채팅 RPC'],
        ['check', 'game', '통과한 것만'], ['game', 'state', '결과 반영'],
        ['state', 'guess', '전원에게 자동 동기화', { dash: true }],
        ['game', 'drawer', '제시어는 출제자에게만', { arc: 12 }],
        ['drawer', 'guess', '획은 전원에게 바로'],
      ],
      extra: '모든 통신은 **Photon Cloud** (Shared 모드) 경유 · **CatchMindLauncher** 로비 · 방 비밀번호(해시) · **CatchMindVoice** 음성 · 손 인식(MediaPipe)은 팀원 담당',
      points: [
        ['방장 = 서버 (State Authority)', '진행 · 판정은 **방장 한 곳에서만**, 클라이언트는 **요청만**'],
        ['답 유출 · 치트 방지', '제시어는 **출제자에게만** 전송, 답 흘리는 채팅은 **서버에서 차단**'],
        ['트래픽 줄이기', '점 1개 = **4바이트**, 일정 간격으로 **묶어 전송** · 기록은 **청크로 나눠** 재전송'],
      ],
    },
    // 핵심 구현: 실제 코드에서 필요한 부분만 옮김 (... = 생략)
    features: [
      {
        title: '정답은 방장만 판정',
        goal: '제시어를 **방장 · 출제자 말고는 모르게** 하면서 정답 · 점수 처리',
        how: '채팅을 **방장에게만** RPC로 전송 → 방장이 판정, **순위 + 남은 시간**으로 점수 계산. 답을 아는 사람의 채팅은 **답이 들어 있으면 차단**',
        result: '클라이언트는 **요청만**, 점수는 **방장만** 변경',
        code: `// 모두 → 방장에게만
[Rpc(RpcSources.All, RpcTargets.StateAuthority)]
void RPC_Chat(string text, RpcInfo info = default)
{
    PlayerRef from = info.IsInvokeLocal
        ? Runner.LocalPlayer : info.Source;
    ...
    // 정답: 먼저, 빨리 맞힐수록 높은 점수
    if (from != Drawer && !Solved.Contains(from)
        && Normalize(text) == Normalize(_word))
    {
        AddScore(from,
            Mathf.Max(_minGuessScore, _guessScore - Solved.Count * _rankStep)
            + Mathf.RoundToInt(_timeBonus * timeLeft));
        AddScore(Drawer, _drawerScore);
        Solved.Add(from);
        RPC_Say(from, "정답!", true);
        return;
    }
    // 출제자 · 맞힌 사람이 답 흘리기 차단
    if ((from == Drawer || Solved.Contains(from))
        && Normalize(text).Contains(Normalize(_word))) return;

    RPC_Say(from, text, false);
}`,
      },
      {
        title: '그림을 묶어서 전송',
        goal: '그리는 동안 **RPC를 매 프레임 보내지 않고** 그림 공유',
        how: '점을 **4바이트**(x · y 각 ushort)로 줄이고 가까운 점은 버림 → **일정 간격**으로 묶어 전송. 늦게 들어온 사람에겐 기록을 **400바이트씩** 나눠 전송',
        result: 'RPC 제한 **512바이트** 안에서 전송 · 중간에 들어와도 **같은 그림**',
        code: `// 출제자: 점을 모아 뒀다가 _sendInterval마다 전송
if (_lastSent == null
    || Vector2.Distance(_lastSent.Value, uv) >= _minPointGap)
{
    CatchMindBoard.WritePoint(_outgoing, uv);   // 4바이트
    _lastSent = uv;
}
...
if (_outgoing.Count > 0 && (Time.unscaledTime >= _nextSendTime
    || _outgoing.Count >= ChunkBytes))
{
    RPC_Stroke(_outgoing.ToArray());
    _outgoing.Clear();
    _nextSendTime = Time.unscaledTime + _sendInterval;
}

// 방장: 늦게 들어온 사람에게 기록을 나눠 전송
for (int i = 0; i < _history.Count; i += ChunkBytes)   // 400
{
    RPC_History(info.Source, _history.GetRange(i,
        Mathf.Min(ChunkBytes, _history.Count - i)).ToArray());
}`,
      },
    ],
    troubles: [
      {
        title: '방장이 나가면 게임이 멈추는 문제',
        problem: '방장이 나가도 **판이 이어지게** 구현하려 했지만, 실제로는 판이 **끝나거나 멈춤**',
        cause: '제시어 · 맞힌 순서 · 획 기록을 **옛 방장 메모리에만** 보관',
        solution: '맞힌 순서는 **[Networked] 상태**로 · 획 기록은 **전원 보관** · 새 방장이 출제자에게 **RPC로 제시어 재요청**',
        result: '방장이 바뀌어도 **판이 그대로 이어짐**',
        img: 'trouble-1.svg',
      },
      {
        title: '사라진 방에 들어가면 빈 방이 새로 생기는 문제',
        problem: '목록에서 **고른 방에만 입장**하게 구현하려 했지만, 그새 닫힌 방이면 **같은 이름의 빈 방**이 생김',
        cause: 'Shared 모드는 입장할 세션이 없으면 **새로 만들어 버림**',
        solution: '입장 직후 **내가 방장이면 = 새로 만든 방** → 바로 종료 후 로비 복귀 · 안내',
        result: '**유령 방 생성 없음**',
        img: 'trouble-2.svg',
      },
    ],
  },
  {
    id: 'seniorparty',
    title: 'Senior Party',
    headline: '시니어의 **인지기능 향상**을 돕는 **인지 훈련 미니게임 10종** 모음 게임', // 프로젝트 한 줄 요약 (**굵게** 가능)
    award: '2026 시니어 인지기능 향상 해커톤 우수상',
    tags: ['Unity', 'C#', 'UI Toolkit', '모바일', 'Plastic SCM'],
    github: 'https://github.com/jihwan0223/SeniorParty',
    portrait: true, // 세로 화면 게임 - 이미지 칸을 세로 비율로
    meta: {
      기간: '2026.09 ~ 2026.10 (약 1개월)',
      인원: '3명',
      역할: '미니게임 4종 개발 (물건 분류 · 큐브 깎기 · 순서 기억 · 모양 맞추기), UI 통일, 사운드',
      플랫폼: '모바일 (Android)',
    },
    flow: [
      { src: '01.png', caption: '게임 선택', desc: '**10종 인지 훈련** 중 원하는 게임 선택' },
      { src: '02.png', caption: '큐브 깎기', desc: '보여준 모양을 **기억해** 같은 모양으로 깎기' },
      { src: '03.png', caption: '결과 화면', desc: '라운드별 O/X와 점수, **다음 난이도 반영**' },
    ],
    arch: {
      nodes: {
        menu: [90, 200, 'home', '메인 메뉴', 'MainMenuController'],
        base: [320, 200, 'layers', '공통 부모', 'DifficultyGameController'],
        a: [600, 60, 'game', '물건 분류 · 큐브 깎기', 'ItemSort · CubeCarve', true],
        b: [600, 200, 'game', '순서 기억 · 모양 맞추기', 'Matrix · RotateGrid', true],
        c: [600, 340, 'game', '그 외 6종', '팀원 담당'],
        result: [890, 200, 'check', '결과 문장 피드백', 'ResultMessage', true],
      },
      edges: [
        ['menu', 'base', '게임 선택'],
        ['base', 'a', '상속', { dash: true }], ['base', 'b', '상속', { dash: true }], ['base', 'c', '상속', { dash: true }],
        ['a', 'result'], ['b', 'result', '라운드 결과'], ['c', 'result'],
        ['result', 'menu', '메뉴로 돌아가기', { arc: 440 }],
      ],
      extra: '**SaveManager** JSON 저장 · **SoundManager** 효과음 · **SafeAreaApplier** 노치 대응',
      points: [
        ['추상 클래스로 10종 통일', 'DifficultyGameController 상속 — 새 게임은 **규칙만 구현**'],
        ['게임마다 씬 분리', '**메뉴 → 게임 씬 → 결과 → 메뉴**'],
        ['UI Toolkit 커스텀 요소', '진행 원형 · 도형 격자를 **VisualElement로 재사용**'],
      ],
    },
    // 핵심 구현: 실제 코드에서 필요한 부분만 옮김 (... = 생략)
    features: [
      {
        title: '최소 조작 횟수를 BFS로 계산 — 모양 맞추기',
        goal: '문제마다 **몇 번 만에 풀 수 있는지** 구해 점수에 사용',
        how: '격자 모양을 **비트마스크(int)** 하나로 저장하고, 반전 · 회전 4가지 조작을 **너비 우선 탐색**',
        result: '무작위 문제도 **최소 횟수 자동 계산** → 더 쓴 횟수마다 10점 감점, 안내 문구에도 표시',
        code: `// 시작 모양 → 목표 모양까지 최소 조작 횟수
static int MinMoves(int from, int to, int size)
{
    var distance = new Dictionary<int, int> { [from] = 0 };
    var queue = new Queue<int>();
    queue.Enqueue(from);
    while (queue.Count > 0)
    {
        int shape = queue.Dequeue();
        if (shape == to) return distance[shape];

        // 좌우반전 · 상하반전 · 왼쪽 90도 · 오른쪽 90도
        for (int op = 0; op < OpCount; op++)
        {
            int next = Transform(shape, op, size);
            if (distance.ContainsKey(next)) continue;

            distance[next] = distance[shape] + 1;
            queue.Enqueue(next);
        }
    }
    return -1;
}`,
      },
    ],
    troubles: [
      {
        title: '큐브 테두리 굵기가 들쭉날쭉한 문제',
        problem: '모든 조각에 **같은 굵기의 테두리**를 구현하려 했지만, 위치마다 굵기가 다르고 모서리에서 **끊김**',
        cause: '조각 사이 **틈** + **뒤집은 껍데기**로 외곽선을 그리는 방식',
        solution: '틈 없이 붙이고, **면 가장자리에 테두리를 그리는 셰이더**로 교체',
        result: '어디서나 **같은 굵기** · 조각당 오브젝트 **2개 → 1개**',
        img: 'trouble-1.png',
      },
      {
        title: '나가면 결과 없이 게임이 재시작되는 문제',
        problem: '중간에 나가도 **그때까지의 결과**가 나오게 구현하려 했지만, 결과 없이 빠지거나 다음 라운드가 **저절로 시작**됨',
        cause: '**예약된 라운드 전환 콜백**이 그대로 실행',
        solution: '나갈 때 타이머 · 입력 정지 → 결과 표시, **종료 플래그로 콜백 차단**',
        result: '언제 나가도 **결과 확인** · **3개 게임 공통** 적용',
        img: 'trouble-2.png',
      },
    ],
  },
  {
    id: 'breakthewaxworld',
    title: 'Break The Wax World',
    headline: '왁스로 뒤덮인 오브젝트를 **부수며 성장**하는 **도파민 클리커** 게임', // 프로젝트 한 줄 요약 (**굵게** 가능)
    tags: ['Unity', 'C#', 'Feel'],
    github: 'https://github.com/jihwan0223/BreakTheWaxWorrld',
    meta: { 기간: '2026.08 ~ 2026.11 (커밋 184개)', 인원: '1명 (개인 프로젝트)', 역할: '기획 · 프로그래밍 전체', 플랫폼: 'PC' },
    flow: [
      { src: '01.png', caption: '왁스 부수기', desc: '클릭으로 왁스를 깨고 떨어진 **파편이 재화**' },
      { src: '02.png', caption: '업그레이드 트리', desc: '파편으로 **공격력 · 자동 클릭 · 새 오브젝트** 해금' },
      { src: '03.png', caption: '보스 도전', desc: '**제한 시간** 안에 왁스 책상 부수기 — **보호막** 오브젝트 등장' },
    ],
    // 플레이 흐름 다음 장: 제목별 이미지 묶음
    gallery: [
      ['맵 5종', [
        { src: 'map-1.png', caption: '책상 위' },
        { src: 'map-2.png', caption: '길거리' },
        { src: 'map-3.png', caption: '회사 앞' },
        { src: 'map-4.png', caption: '바다' },
        { src: 'map-5.png', caption: '우주' },
      ]],
      ['환생', [
        { src: 'rebirth-1.png', caption: '환생 — 업그레이드 노드가 소용돌이로 빨려 들어감' },
        { src: 'rebirth-2.png', caption: '별조각으로 찍는 영구 강화 트리' },
      ]],
    ],
    arch: {
      nodes: {
        click: [100, 95, 'click', '타격 · 보상 계산', 'Click · Health', true],
        debris: [370, 95, 'layers', '파편 풀', 'DebrisPool', true],
        money: [640, 95, 'coin', '재화', 'CurrencyManager', true],
        up: [370, 330, 'up', '업그레이드', 'UpgradeManager', true],
        ui: [900, 95, 'screen', '화면 갱신', 'UI', true],
        save: [900, 330, 'data', '저장', 'SaveManager', true],
      },
      edges: [
        ['click', 'debris', '파편 생성'], ['debris', 'money', '조각 회수'],
        ['money', 'up', '재화로 구매'], ['up', 'click', '보상 배율 적용'],
        ['money', 'ui', '변경 이벤트', { dash: true }], ['money', 'save', '변경 이벤트', { dash: true }], ['up', 'save', '변경 이벤트', { dash: true }],
      ],
      extra: '**AutoSweeper** 바닥 파편 자동 수집 · **ObjectManager** 도감 · **WeaponManager** 무기 · **ZoneManager** 구역 해금',
      points: [
        ['싱글턴 매니저 + C# 이벤트', '매니저는 **이벤트만 발행**, UI · 저장은 **구독만**'],
        ['저장은 디바운스로 한 번만', '변경이 몰려도 **1초 뒤 한 번만** JSON 저장'],
        ['보상 계산은 한 곳에서', '기본 보상 × 배율 + 보너스를 **Click 한 곳**에서 계산'],
      ],
    },
    // 핵심 구현: 실제 코드에서 필요한 부분만 옮김 (... = 생략)
    features: [
      {
        title: '때린 자리부터 갈라지는 왁스',
        goal: '정해진 금 그림 대신 **때린 위치 · 세기에 따라** 다르게 갈라지게',
        how: '타격 지점에서 **3~5갈래** 금을 한 칸씩 전진시키며 각도를 흔들고, **8% 확률로 가지** 생성. 남은 체력이 적을수록 **길고 굵게**',
        result: '금 이미지 없이 **때릴 때마다 다른 균열** · 어떤 오브젝트에도 그대로 적용',
        code: `// Hit: 때린 자리에서 3~5갈래
int rays = Random.Range(3, 6);
for (int r = 0; r < rays; r++)
{
    float angle = baseAngle + r * Mathf.PI * 2f / rays
        + Random.Range(-0.4f, 0.4f);
    CrackRay(x, y, angle, length, open, 1);
}

// CrackRay: 한 칸씩 나아가며 금을 그림
for (int step = 1; step <= length; step++)
{
    angle += Random.Range(-0.35f, 0.35f);
    x += Mathf.Cos(angle);
    y += Mathf.Sin(angle);
    ...
    _crack[brush] = (byte)Mathf.Max(_crack[brush], wide ? 2 : 1);
    ...
    // 가끔 절반 길이의 가지를 침
    if (branches > 0 && step > 2 && Random.value < 0.08f)
        CrackRay(x, y, branchAngle, (length - step) / 2,
            false, branches - 1);
}`,
      },
    ],
    troubles: [
      {
        title: '파편이 수천 개로 늘어 프레임이 떨어지는 문제',
        problem: '부술 때마다 **파편이 쏟아지는 재화**를 구현하려 했지만, 후반에 파편이 수천 개로 늘어 **프레임이 떨어짐**',
        cause: '조각마다 **생성 · 파괴**, 화면 **개수 상한 없음**',
        solution: '**Stack 오브젝트 풀** + 50개 초과분은 **파편 하나에 합침** + 바닥 개수 상한',
        result: '파괴량이 늘어도 **오브젝트 수 일정** · 재화 값 보존',
        img: 'trouble-1.png',
      },
    ],
  },
];

// 프로필 — 메인 페이지 Skills/History 섹션과 PDF 첫 장이 여기서 읽음
const PROFILE = {
  name: '정지환',
  role: '게임 서버 개발자',
  tagline: '함께여도 혼자인 듯, 끊김 없는 플레이를 만듭니다.',
  email: 'jihwan5580@gmail.com',
  github: 'https://github.com/jihwan0223',
  skills: [
    ['서버', ['Firebase Auth', 'Firestore', 'Cloud Functions']],
    ['네트워크', ['Photon Fusion', 'Photon Voice', 'RPC · 상태 동기화', 'API 연동', 'JSON']],
    ['언어', ['C#']],
    ['엔진', ['Unity', 'UI Toolkit', 'uGUI', 'URP', 'Input System', 'ScriptableObject', 'Multiplayer Play Mode']],
    ['AI', ['Unity MCP', 'Claude Code']],
    ['툴', ['Git', 'GitHub', 'Plastic SCM', 'VS Code', 'Notion']],
  ],
  // 이력: [제목, 항목들]. todo: true 인 항목은 흐리게 보이는 자리표시 — 실제 내용으로 바꾸고 todo를 지우면 됨
  history: [
    ['경력 · 학력', [
      { date: '재학 중', name: '경북소프트웨어마이스터고등학교', desc: '게임개발과' },
    ]],
    ['산학 프로젝트', [
      { date: '2026.11 ~ 진행 중', name: '핸드마인드 — 캡스톤 프로젝트', desc: '4인 팀 · 웹캠 손 인식 멀티플레이 그림 퀴즈 · 서버 · 네트워크 담당' },
    ]],
    ['활동 · 수상', [
      { date: '2026.07', name: '교내 해커톤 — 참여', desc: '1학년 · 6인 팀 · 출품작 Writing Grandfather · Firebase 로그인 · 저장 담당' },
      { date: '2026.10', name: '시니어 인지기능 향상 해커톤 — 우수상', desc: '(주)에이아이씨유 주최 · 출품작 Senior Party' },
      { date: '2027', name: '지방기능경기대회 — 출전 예정', desc: '' },
    ]],
  ],
};

// 이력 한 항목 (메인 페이지: 왼쪽 이름 · 설명, 오른쪽 날짜)
const historyRow = (h) => `
  <li class="history-row${h.todo ? ' history-todo' : ''}">
    <div><h3 class="history-name">${h.name}</h3><p class="history-desc">${h.desc}</p></div>
    <span class="history-date">${h.date}</span>
  </li>`;

// 데이터 글의 **핵심어** → 강조 표시
const em = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// 코드 → HTML: 꺾쇠를 막고 주석만 색을 다르게
const codeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\/\/.*$/gm, '<i>$&</i>');

// 이미지가 없으면 넣어야 할 경로를 적은 빈칸으로 바꿔 보여줌
function imgSlot(id, file, alt, cls = '') {
  const path = `images/${id}/${file}`;
  return `<div class="img-slot ${cls}" data-path="${path}">` +
    `<img src="${path}" alt="${alt}" onerror="this.remove()">` +
    `</div>`;
}

// 기술 스택 분류 아이콘 (Lucide, ISC 라이선스) — 분류 이름으로 찾음, 없으면 아이콘 없이 표시
const SKILL_ICONS = {
  AI: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z"/>',
  엔진: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.98 3.59C2.6 9.42 2 14.46 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.41-1.41A2 2 0 0 1 9.83 16h4.34a2 2 0 0 1 1.41.59L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.55-.6-6.58-.69-7.26A4 4 0 0 0 17.32 5z"/>',
  언어: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  네트워크: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>',
  서버: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  툴: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
};
const skillIcon = (g) => SKILL_ICONS[g] ? `<svg class="skill-icon" viewBox="0 0 24 24" aria-hidden="true">${SKILL_ICONS[g]}</svg>` : '';

const tagList = (tags) => `<div class="tags">${tags.map((t) => `<span>${t}</span>`).join('')}</div>`;

// ===== 아키텍처 그림 (SVG, 가로 1000 기준 좌표) =====
// zones: [x, y, 너비, 높이, 이름, 강조?]   nodes: id: [x, y, 아이콘, 이름, 설명, 직접 구현?]
// edges: [시작, 끝, 설명, { dash: 점선, both: 양방향, off: 나란한 두 줄일 때 간격, arc: 돌아가는 선의 높이(y) }]
// 아이콘은 Lucide (ISC 라이선스) 바탕
const ARCH_ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 21v-8h6v8"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  game: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="4"/>',
  check: '<rect width="16" height="18" x="4" y="3" rx="2"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  click: '<path d="m9 9 5 12 1.8-5.2L21 14zM7.2 2.2 8 5.1M5.1 8l-2.9-.8M14 4.1 12 6M6 12l-1.9 2"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5 16.5 12 12 16.5 7.5 12z"/>',
  up: '<circle cx="12" cy="12" r="9"/><path d="m8 12 4-4 4 4M12 16V8"/>',
  screen: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  data: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5zM15 5l4 4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4.2a4 4 0 0 1 0 7.6M22 21a7 7 0 0 0-5-6.7"/>',
  shield: '<path d="M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10z"/><path d="m8.5 11.5 2.5 2.5 4.5-4.5"/>',
  server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  ai: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.13 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  trophy: '<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H3v2a3 3 0 0 0 3 3M18 5h3v2a3 3 0 0 1-3 3M12 15v6M8 21h8"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>',
};

function archSvg({ zones = [], nodes, edges }) {
  const R = 30;
  const textBottom = (n) => n[1] + R + (n[4] ? 50 : 30); // 아이콘 아래 이름 · 설명까지

  // 동그라미 테두리에서 시작해 테두리에서 끝남. 아래로 나가는 선은 아이콘 밑 글을 피해 시작
  const line = ([from, to, label, { dash, both, off = 0, arc } = {}]) => {
    const a = nodes[from], b = nodes[to];
    let d, lx = (a[0] + b[0]) / 2, ly;
    if (arc !== undefined) {
      const below = arc > a[1], k = below ? -14 : 14, dir = Math.sign(b[0] - a[0]) * 14;
      const ya = below ? textBottom(a) : a[1] - R - 5, yb = below ? textBottom(b) : b[1] - R - 8;
      d = `M${a[0]} ${ya}V${arc + k}Q${a[0]} ${arc} ${a[0] + dir} ${arc}H${b[0] - dir}Q${b[0]} ${arc} ${b[0]} ${arc + k}V${yb}`;
      ly = arc + 4;
    } else if (a[0] === b[0]) {
      const y1 = textBottom(a), y2 = b[1] - R - 8;
      d = `M${a[0]} ${y1}V${y2}`;
      ly = (y1 + y2) / 2 + 4;
    } else {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      d = `M${a[0] + ux * (R + 7)} ${a[1] + uy * (R + 7) + off}L${b[0] - ux * (R + 10)} ${b[1] - uy * (R + 10) + off}`;
      ly = (a[1] + b[1]) / 2 + (off > 0 ? off + 18 : Math.abs(uy) < 0.1 ? off - 8 : 4);
    }
    return `<path class="a-line${dash ? ' dash' : ''}" d="${d}" marker-end="url(#a-head)"${both ? ' marker-start="url(#a-head)"' : ''}/>` +
      (label ? `<text class="a-label" x="${lx}" y="${ly}">${label}</text>` : '');
  };

  const node = ([x, y, icon, name, desc, mine]) => `
    <g class="a-node${mine ? ' mine' : ''}">
      <circle cx="${x}" cy="${y}" r="${R}"/>
      <svg x="${x - 14}" y="${y - 14}" width="28" height="28" viewBox="0 0 24 24">${ARCH_ICONS[icon]}</svg>
      <text class="a-name" x="${x}" y="${y + R + 22}">${name}</text>
      ${desc ? `<text class="a-desc" x="${x}" y="${y + R + 40}">${desc}</text>` : ''}
    </g>`;

  return `<svg class="arch" viewBox="0 0 1000 460" role="img" aria-label="아키텍처 그림">
    <defs><marker id="a-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker></defs>
    ${zones.map(([x, y, w, h, name, hot]) => `<g class="a-zone${hot ? ' hot' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/><text x="${x + 16}" y="${y + 26}">${name}</text></g>`).join('')}
    ${edges.map(line).join('')}
    ${Object.values(nodes).map(node).join('')}
  </svg>`;
}

// ===== PDF식 페이지 (한 장에 블록 최대 3개) =====
// 구성: 소개 1장 + 프로젝트마다 [표지, 플레이 흐름, 트러블슈팅 1건당 1장]
function buildDeck() {
  const deck = [{
    project: null,
    label: '프로필',
    body: `
      <div class="pg-cols">
        <div class="pg-col">
          <p class="pg-kicker">${PROFILE.role}</p>
          <h1 class="pg-name">${PROFILE.name}</h1>
          <p class="pg-lead">${PROFILE.tagline}</p>
          <dl class="pg-contact">
            <div><dt>이메일</dt><dd>${PROFILE.email}</dd></div>
            <div><dt>깃허브</dt><dd>${PROFILE.github.replace('https://', '')}</dd></div>
          </dl>
        </div>
        <div class="pg-col">
          <h2 class="pg-h">기술 스택</h2>
          <dl class="pg-skills">${PROFILE.skills.map(([g, items]) => `<div><dt>${skillIcon(g)}${g}</dt><dd>${items.join(' · ')}</dd></div>`).join('')}</dl>
        </div>
        <div class="pg-col">
          ${PROFILE.history.map(([title, items]) => `
            <h2 class="pg-h">${title}</h2>
            ${items.map((a) => `<div class="pg-award${a.todo ? ' history-todo' : ''}"><p class="accent">${a.date}</p><p class="pg-award-name">${a.name}</p><p class="dim">${a.desc}</p></div>`).join('')}`).join('')}
        </div>
      </div>`,
  }];

  for (const p of PROJECTS) {
    const meta = Object.entries(p.meta).filter(([, v]) => v)
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    deck.push({
      project: p,
      label: p.title,
      body: `
        <div class="pg-cover">
          ${imgSlot(p.id, 'thumb.png', `${p.title} 대표 이미지`)}
          <div>
            ${p.award ? `<p class="pg-badge">★ ${p.award}</p>` : ''}
            <h1 class="pg-title">${p.title}</h1>
            <p class="pg-headline">${em(p.headline)}</p>
            ${p.intent ? `<p class="pg-intent"><b>기획 의도</b> ${p.intent}</p>` : ''}
            ${tagList(p.tags)}
            ${meta ? `<dl class="pg-meta">${meta}</dl>` : ''}
            ${p.github ? `<p class="pg-link"><a href="${p.github}" target="_blank" rel="noopener">${p.github.replace('https://', '')}</a></p>` : ''}
          </div>
        </div>`,
    });

    deck.push({
      project: p,
      label: `${p.title} · 플레이 흐름`,
      body: `
        <h2 class="pg-h">플레이 흐름</h2>
        <ol class="pg-flow">${p.flow.map((f, i) => `
          <li>
            ${imgSlot(p.id, f.src, f.caption)}
            <p class="pg-step"><span class="accent">${String(i + 1).padStart(2, '0')}</span> ${f.caption}</p>
            <p class="dim">${em(f.desc)}</p>
          </li>`).join('')}
        </ol>`,
    });

    if (p.gallery) deck.push({
      project: p,
      label: `${p.title} · ${p.gallery.map(([title]) => title).join(' · ')}`,
      body: p.gallery.map(([title, items]) => `
        <h2 class="pg-h">${title}</h2>
        <ol class="pg-gallery" style="--cols: ${items.length}">${items.map((it) => `
          <li>${imgSlot(p.id, it.src, it.caption)}<p class="pg-cap">${it.caption}</p></li>`).join('')}
        </ol>`).join(''),
    });

    if (p.arch) deck.push({
      project: p,
      label: `${p.title} · 아키텍처`,
      body: `
        <h2 class="pg-h">아키텍처</h2>
        <div class="pg-arch">
          <div class="arch-scroll">${archSvg(p.arch)}</div>
          <div class="arch-notes">
            <p class="arch-legend">
              ${Object.values(p.arch.nodes).every((n) => n[5]) ? '' : '<span><i></i>직접 구현</span>'}
              ${p.arch.extra ? `<span>${em(p.arch.extra)}</span>` : ''}
            </p>
            <ol class="arch-points">${p.arch.points.map(([t, d]) => `<li><b>${t}</b>${em(d)}</li>`).join('')}</ol>
          </div>
        </div>`,
    });

    (p.features || []).forEach((f) => deck.push({
      project: p,
      label: `${p.title} · 핵심 구현`,
      body: `
        <h2 class="pg-trouble-title">${f.title}</h2>
        <div class="pg-trouble">
          <pre class="pg-code"><code>${codeHtml(f.code)}</code></pre>
          <dl class="pg-steps">
            <div class="st-problem"><dt>목표</dt><dd>${em(f.goal)}</dd></div>
            <div class="st-solution"><dt>방법</dt><dd>${em(f.how)}</dd></div>
            <div class="st-result"><dt>결과</dt><dd>${em(f.result)}</dd></div>
          </dl>
        </div>`,
    }));

    p.troubles.forEach((t, i) => deck.push({
      project: p,
      label: `${p.title} · 트러블슈팅 ${i + 1}`,
      body: `
        <h2 class="pg-trouble-title"><span class="accent">#${i + 1}</span> ${t.title}</h2>
        <div class="pg-trouble">
          ${imgSlot(p.id, t.img, `${t.title} 해결 전후`)}
          <dl class="pg-steps">
            <div class="st-problem"><dt>문제</dt><dd>${em(t.problem)}</dd></div>
            <div class="st-cause"><dt>원인</dt><dd>${em(t.cause)}</dd></div>
            <div class="st-solution"><dt>해결</dt><dd>${em(t.solution)}</dd></div>
            <div class="st-result"><dt>결과</dt><dd>${em(t.result)}</dd></div>
          </dl>
        </div>`,
    }));
  }
  return deck;
}

// filter: 특정 프로젝트만 보여줄 때 (페이지 번호는 전체 기준 유지)
function renderDeck(filter) {
  const deck = buildDeck();
  return deck.map((pg, i) => ({ pg, no: i + 1 }))
    .filter(({ pg }) => !filter || filter(pg))
    .map(({ pg, no }) => `
      <section class="page${pg.project?.portrait ? ' portrait' : ''}">
        <header class="pg-head"><span>${pg.label}</span><span>${String(no).padStart(2, '0')} / ${deck.length}</span></header>
        <div class="pg-body">${pg.body}</div>
      </section>`).join('');
}
