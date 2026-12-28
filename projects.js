// 포트폴리오 데이터 — 메인 페이지, 프로젝트 상세, PDF가 전부 여기서 읽음.
// 배열 순서 = 화면 순서 (가장 자신 있는 프로젝트를 맨 앞에).
// 이미지는 images/<id>/ 폴더에 넣으면 자동으로 뜸. 없으면 파일명이 적힌 빈칸으로 표시.

// 새로고침하면 보던 자리 대신 맨 위에서 시작 (모든 페이지가 이 파일을 읽음)
history.scrollRestoration = 'manual';

// 기획 의도 쪽. refs: [게임, 비슷한 점, 다른 점], goals: [의도, 의도 설명, 구현, 구현 설명] 3개
function planPage({ target, fun, refs, goals }) {
  const y = (i) => 32 + i * 72;
  return {
    at: 'start', title: '기획 의도', label: '기획 의도',
    cells: [
      { type: 'table', rows: [['타깃 플레이어', '핵심 재미'], [target, fun]] },
      { h: '참고 게임', type: 'table', rows: [['게임', '비슷한 점', '다른 점'], ...refs] },
      { h: '의도 → 구현', type: 'flow', w: 1000, ht: 210,
        nodes: Object.fromEntries(goals.flatMap(([a, b, c, d], i) => [[`a${i}`, [230, y(i), 400, 56, `${a}\n${b}`]], [`b${i}`, [750, y(i), 440, 56, `${c}\n${d}`, 'ok']]])),
        edges: goals.map((_, i) => [`a${i}`, `b${i}`]) },
    ],
  };
}

const PROJECTS = [
  {
    id: 'catchmind',
    title: '핸드마인드',
    headline: '**웹캠 손 인식**으로 그림을 그리고 맞히는 **온라인 멀티플레이** 그림 퀴즈 게임', // 프로젝트 한 줄 요약 (**굵게** 가능)
    tags: ['Unity', 'C#', 'Photon Fusion (Shared)', 'Photon Voice', 'RPC · 상태 동기화', 'Plastic SCM'],
    // 게임 정보: [아이콘, 이름, 값] — 앞의 3개는 메인 페이지 카드에도 보임
    info: [
      ['game', '장르', '온라인 파티 · 그림 퀴즈'],
      ['users', '인원', '팀 (4명)'],
      ['screen', '플랫폼', 'PC'],
      ['calendar', '기간', '2026.08.26 ~ 2026.12.24'],
      ['user', '플레이', '2 ~ 10명'],
      ['flag', '구분', '산학 캡스톤'],
    ],
    role: '**서버 · 네트워크 전체** — 방 생성 · 입장, 게임 진행 · 정답 판정, 상태 동기화, 방장 교체 복구, 음성 채팅',
    flowTitle: '서버 동작 흐름',
    flow: [
      { src: '01.png', caption: '방 찾기 · 입장', desc: '로비 **방 목록 실시간 갱신** · 비밀번호 방 · **빠른 입장** (사람 많은 방 우선)' },
      { src: '02.svg', caption: '그림 동기화', desc: '출제자 획을 **4바이트 점 묶음**으로 모아 전송 — 늦게 온 사람에겐 **기록 재전송**' },
      { src: '03.png', caption: '서버 판정', desc: '정답 채팅은 **방장에게만** 전송 → 방장이 판정 · 점수 → **결과만 모두에게**' },
    ],
    // video: 시연 영상 (videos/ 안 파일). 사이트는 바로 재생, PDF는 깃허브 영상 링크
    video: '',
    work: {
      title: '서버 구현',
      items: [
        ['server', '방장이 서버 역할', '게임 진행 · 정답 판정 · 점수는 **방장만 변경**, 나머지는 **요청만** 보냄'],
        ['sync', '상태 동기화', '단계 · 출제자 · 타이머 · 점수를 **공유 상태**로 두어 **전원 자동 동기화**'],
        ['shield', '요청 검증', '**보낸 사람 · 단계 · 길이** 확인 — 출제자가 아닌 사람의 그리기는 **무시**'],
        ['plug', '나감 · 끊김 처리', '나간 사람 차례는 **건너뛰고 계속 진행** · 연결이 끊기면 **로비로 자동 재접속**'],
      ],
    },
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
    pages: [
      planPage({
        target: '친구끼리 **음성으로 떠들며** 노는 2 ~ 10명',
        fun: '손으로 그린 **서툰 그림**을 보고 웃으며 맞히기 · 먼저 맞히려는 **순위 경쟁**',
        refs: [['캐치마인드', '제시어를 그리고 채팅으로 맞히는 규칙', '마우스 대신 **웹캠 손 인식**으로 그리기 · **음성 채팅**']],
        goals: [
          ['공정한 순위 경쟁', '먼저 맞힌 사람이 더 높은 점수', '정답 판정은 방장만', '동시 정답에도 순위 중복 없음'],
          ['그리는 과정까지 보여 주기', '완성 전에 맞히는 재미', '획을 0.05초마다 묶어 전송', '그리는 즉시 모두의 화면에 표시'],
          ['누가 나가도 이어지는 판', '여러 명이 함께하는 파티 게임', '방장 교체 복구 · 차례 건너뛰기', '남은 사람끼리 계속 진행'],
        ],
      }),
      {
        at: 'start', title: '전체 게임 흐름 (초록: 네트워크 구간)', label: '전체 게임 흐름',
        cells: [
          { type: 'flow', w: 1000, ht: 200,
            nodes: {
              start: [62, 85, 110, 62, '시작\n닉네임 입력'], lobby: [200, 85, 130, 62, '① 로비\n방 목록', 'ok'], room: [345, 85, 130, 62, '② 대기실\n2 ~ 10명', 'ok'],
              choose: [490, 85, 130, 62, '③ 제시어 고르기\n10초', 'ok'], draw: [635, 85, 130, 62, '④ 그리기 · 정답\n80초', 'ok'], result: [775, 85, 120, 62, '⑤ 결과\n4초', 'ok'], over: [915, 85, 120, 62, '⑤ 게임 종료\n8초', 'ok'],
            },
            edges: [['start', 'lobby'], ['lobby', 'room'], ['room', 'choose'], ['choose', 'draw'], ['draw', 'result'], ['result', 'over'],
              ['result', 'choose', '다음 출제자', { a: 'b', b: 'b', via: 160 }], ['over', 'room', '다시 대기실로', { a: 't', b: 't', via: 18 }]] },
          { h: '네트워크 구간 구현', type: 'table', rows: [
            ['구간', '구현'],
            ['① 로비', 'Photon Cloud에서 **방 목록을 실시간 수신** · 방마다 **고유 이름(GUID)** · 비밀번호는 **해시로 비교**'],
            ['② 대기실', '입장 시 **음성 방 자동 입장** · 2명 이상 시 방장이 시작'],
            ['③ 제시어', '제시어 후보는 **출제자에게만** RPC 전송 · 다른 사람은 정답 확인 불가'],
            ['④ 그리기 · 정답', '획은 **0.05초 단위로 묶어** 전송 · 정답 채팅은 **방장에게만** 전송 · 방장이 판정'],
            ['⑤ 결과 · 종료', '단계 · 타이머 · 점수를 **[Networked] 상태**로 관리 · 전원 화면 동시 전환'],
            ['언제든', '방장 퇴장 시 **새 방장이 이어받음** · 연결 끊김 시 **로비 자동 재접속**'],
          ] },
        ],
      },
      {
        at: 'arch', title: '서버 기술 선택 이유', label: '기술 선택 이유',
        cells: [
          { type: 'table', rows: [
            ['기술', '필요한 기능', '선택 이유', '다른 방법과 차이'],
            ['Photon Fusion (Shared)', '2 ~ 10명 방 · 상태 동기화', '서버를 직접 운영하지 않고 **방 목록 · 상태 동기화 · 방장 교체** 사용', '전용 서버는 **매 틱 판정하는 FPS**에 적합 — 그림 퀴즈는 전송이 **초당 최대 20번**이라 릴레이로 충분'],
            ['[Networked] 상태 + RPC', '늦게 들어와도 같은 화면', '남아 있어야 하는 단계 · 점수는 **[Networked]**, 한 번만 알릴 정답 · 획은 **RPC**', '전부 RPC로 보내면 **늦게 들어온 사람**은 현재 단계 · 점수를 알 수 없음'],
            ['Photon Voice', '방 안에서 음성 대화', '게임 방과 **같은 Photon**이라 입장할 때 **음성 방도 함께 연결**', '다른 음성 서비스는 **방 입장 · 퇴장을 따로** 맞춰야 함'],
          ] },
        ],
      },
      {
        at: 'arch', title: '핵심 로직 — 정답 판정', label: '핵심 로직 1',
        cells: [
          { h: '정답 판정 — 방장만 실행', type: 'flow', w: 1000, ht: 240,
            nodes: {
              chat: [75, 70, 130, 58, '채팅 입력\n모든 참가자'], host: [250, 70, 130, 58, '방장에게만\n전송', 'ok'],
              q1: [450, 70, 180, 100, '제시어와\n같은가?', 'ask'], q2: [690, 70, 200, 110, '답을 아는 사람이\n답을 썼나?', 'ask'],
              pass: [920, 70, 140, 58, '채팅 전달\n모두에게'], score: [450, 206, 230, 58, '점수 계산\n순위 + 남은 시간', 'ok'], block: [690, 206, 140, 58, '차단\n전달 안 함', 'no'],
            },
            edges: [['chat', 'host'], ['host', 'q1'], ['q1', 'q2', '아니오'], ['q2', 'pass', '아니오'], ['q1', 'score', '예'], ['q2', 'block', '예']],
          },
          { h: '방장 판정 효과', type: 'table', rows: [
            ['방식', '효과'],
            ['제시어를 **방장 · 출제자만** 앎', '다른 사람 화면 · 패킷에 **정답 없음** · 훔쳐보기 차단'],
            ['점수를 **방장만** 바꿈', '동시 정답에도 **순위 중복 없음**'],
            ['출제자 · 맞힌 사람이 **정답을 쓰면 차단**', '채팅으로 **정답을 흘리는 것 방지**'],
          ] },
        ],
      },
      {
        at: 'arch', title: '핵심 로직 — 그림 전송 최적화', label: '핵심 로직 2', cols: '1fr 1fr',
        cells: [
          { h: '그림 전송', span: true, type: 'flow', w: 1000, ht: 170,
            nodes: {
              hand: [75, 40, 130, 58, '손끝 위치\n출제자'], pack: [255, 40, 150, 58, '점 하나 4바이트\n가까운 점 버림'], batch: [445, 40, 150, 58, '0.05초 모으기\n묶어서 전송', 'ok'],
              check: [645, 40, 160, 58, '보낸 사람 검사\n출제자만 허용', 'ok'], board: [880, 40, 190, 58, '모두의 그림판\n그리고 기록 보관'],
              late: [645, 138, 160, 46, '늦게 들어온 사람', 'no'], restore: [880, 138, 190, 46, '기록 400바이트씩 전송'],
            },
            edges: [['hand', 'pack'], ['pack', 'batch'], ['batch', 'check'], ['check', 'board'], ['board', 'restore'], ['restore', 'late']],
          },
          { h: '점 하나의 크기', type: 'bars', items: [['float 2개', 8, '8바이트'], ['ushort 2개 (적용)', 4, '4바이트', true]], note: '좌표를 정수로 바꿔 **절반**' },
          { h: '1초당 전송 횟수', type: 'bars', items: [['매 프레임', 60, '60번'], ['묶음 전송 (적용)', 20, '최대 20번', true]], note: '60프레임 기준 계산값 · **1/3**' },
        ],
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
    id: 'dungeondash',
    title: 'Dungeon Dash',
    headline: '**슬라임을 새총처럼 쏘아** 던전을 오르는 모바일 게임 — **실시간 1:1 대결** · 랭킹',
    tags: ['Unity', 'C#', 'Firebase Auth', 'Firestore', 'WebRTC (P2P)', 'Plastic SCM'],
    portrait: true,
    info: [
      ['game', '장르', '세로 로그라이크 플랫포머'],
      ['users', '인원', '팀 (2명)'],
      ['phone', '플랫폼', '모바일 · 웹'],
      ['calendar', '기간', '2026.12.10 ~ 12.23'],
      ['user', '대결', '1:1 실시간'],
      ['server', '서버', 'Firebase'],
    ],
    role: '**서버 · 네트워크** — 로그인, 매칭 · 방, 실시간 대결, 랭킹, 클라우드 저장, 보안 규칙',
    video: '',
    flowTitle: '대결 흐름',
    flow: [
      { src: '01.png', caption: '매칭', desc: '**랜덤 매칭** 또는 **4자리 방 코드** · 유니티 앱과 웹이 **같은 대기열** 사용' },
      { src: '02.png', caption: '실시간 대결', desc: '**같은 맵**에서 용암을 피해 오르기 · 상대 위치를 **초당 30번** 직접 수신' },
      { src: '03.png', caption: '결과 확정', desc: '더 높이 오른 사람이 승리 · **서버에 저장된 결과**로 랭킹 점수 반영' },
    ],
    work: {
      title: '서버 구현',
      items: [
        ['door', '매칭 · 방', '랜덤 매칭 · 방 코드 — 입장을 **트랜잭션**으로 처리해 **한 방에 두 명까지만** 입장'],
        ['send', '실시간 위치 전송', '두 기기를 **WebRTC로 직접 연결** · 연결이 안 되면 **Firestore로 자동 전환**'],
        ['shield', '결과 · 기록 검증', '**보안 규칙**이 두 사람의 높이 · 탈락을 확인 — 맞지 않는 결과는 **저장 거부**'],
        ['data', '클라우드 저장', '저장마다 **버전 번호** 부여 — 다른 기기가 먼저 저장했으면 **덮어쓰기 차단**'],
      ],
    },
    arch: {
      zones: [[0, 20, 250, 380, '플레이어 1 (유니티 · 웹)'], [345, 20, 310, 380, 'Firebase', true], [750, 20, 250, 380, '플레이어 2 (유니티 · 웹)']],
      nodes: {
        g1: [125, 110, 'game', '대결 진행', 'Game.Duel', true], n1: [125, 295, 'send', '통신', 'DuelNet', true],
        auth: [500, 110, 'user', 'Firebase Auth', '게스트 · 구글 · 이메일'], store: [500, 295, 'data', 'Firestore', '방 · 결과 · 랭킹 · 보안 규칙', true],
        g2: [875, 110, 'game', '대결 진행', 'Game.Duel', true], n2: [875, 295, 'send', '통신', 'DuelNet', true],
      },
      edges: [
        ['g1', 'auth', '로그인'], ['g2', 'auth', '로그인'], ['g1', 'n1'], ['g2', 'n2'],
        ['n1', 'store', '방 · 결과', { both: true }], ['n2', 'store', '방 · 결과', { both: true }],
        ['n1', 'n2', 'WebRTC 직접 연결 — 위치 초당 30번', { both: true, arc: 430 }],
      ],
      extra: '연결 정보(SDP)도 **Firestore 방 문서**로 교환 · 전용 게임 서버 없음',
      points: [
        ['위치는 직접, 결과는 서버', '늦으면 버려도 되는 위치는 **P2P**, 꼭 남아야 하는 방 · 결과는 **Firestore**'],
        ['맵은 전송하지 않음', '방에 저장된 **시드**로 두 기기가 **똑같은 맵**을 각자 생성'],
        ['유니티 · 웹 같은 서버', '같은 문서 구조를 사용해 **앱과 웹이 함께 매칭**'],
      ],
    },
    pages: [
      planPage({
        target: '짧은 틈에 한 판씩 즐기는 **모바일 유저**',
        fun: '당기는 동안 시간이 느려져 조준은 여유롭지만 **게이지는 한정** — 한 번에 세게 갈지, 나눠 갈지 **매번 판단**',
        refs: [
          ['Doodle Jump', '세로로 끝없이 오르는 구조', '자동 점프 대신 **직접 당겨서 발사**'],
          ['Downwell', '짧은 한 판 · 긴장감', '내려가는 대신 **위로 오르기** · 실시간 대결'],
        ],
        goals: [
          ['친구와 바로 겨루기', '한 판이 짧은 1:1 승부', '랜덤 매칭 · 4자리 방 코드', '같은 시드 = 같은 맵에서 대결'],
          ['매일 다시 접속하기', '하루 한 번 새로운 목표', '일일 던전', '전원 같은 맵 · 하루 3번 · 그날의 순위'],
          ['실력이 보이는 목표', '이길수록 올라가는 등급', '랭킹전 시즌 · 티어', '월 단위 시즌 · 점수 차이에 따른 증감'],
        ],
      }),
      {
        at: 'start', title: '전체 게임 흐름 (초록: 서버 구간)', label: '전체 게임 흐름',
        cells: [
          { type: 'flow', w: 1000, ht: 215,
            nodes: {
              login: [85, 85, 140, 62, '① 로그인\n게스트 · 구글 · 이메일', 'ok'], lobby: [265, 85, 120, 62, '로비\n모드 선택'], match: [445, 85, 140, 62, '② 매칭\n랜덤 · 방 코드', 'ok'],
              duel: [630, 85, 140, 62, '③ 실시간 대결\n위치 전송', 'ok'], result: [805, 85, 120, 62, '④ 결과 확정\n규칙 검사', 'ok'], rank: [935, 85, 100, 62, '⑤ 랭킹\n시즌 점수', 'ok'],
              daily: [445, 175, 140, 54, '일일 던전\n혼자 도전', 'ok'],
            },
            edges: [['login', 'lobby'], ['lobby', 'match'], ['match', 'duel'], ['duel', 'result'], ['result', 'rank'], ['result', 'match', '재대결', { a: 't', b: 't', via: 22 }],
              ['lobby', 'daily', '', { a: 'b', b: 'l' }], ['daily', 'rank', '그날의 순위', { a: 'r', b: 'b' }]] },
          { h: '서버 구간 구현', type: 'table', rows: [
            ['구간', '구현'],
            ['① 로그인', '게스트로 바로 시작 · 계정 연결 시 **기기 · 계정 저장 중 선택**'],
            ['② 매칭', '4초마다 열린 방 검색 · **트랜잭션**으로 입장 · 방장이 10초마다 **대기 중 표시 갱신**'],
            ['③ 실시간 대결', '위치는 **WebRTC 직접 연결** · **6초간 소식이 없으면** 나간 것으로 처리'],
            ['④ 결과 확정', '보안 규칙 통과 시 **한 번만 저장** · 서버 응답이 없으면 **점수 변동 없음**'],
            ['⑤ 랭킹', '시즌 · 날짜별 순위 분리 · 일일 기록은 **시작 후 오를 수 있는 높이까지만** 허용'],
          ] },
        ],
      },
      {
        at: 'arch', title: '서버 기술 선택 이유', label: '기술 선택 이유',
        cells: [
          { type: 'table', rows: [
            ['기술', '필요한 기능', '선택 이유', '다른 방법과 차이'],
            ['Firebase Auth · Firestore', '로그인 · 매칭 · 랭킹 · 저장', '서버를 직접 운영하지 않고 **로그인 · DB · 실시간 수신**을 한 번에 사용 · **유니티와 웹**이 같은 데이터 공유', 'API 서버와 DB를 직접 만들면 **서버 운영 · 인증 구현**까지 필요 — 2명이 짧은 기간에 만들기엔 부담'],
            ['WebRTC (P2P)', '상대 위치를 초당 30번 전송', '두 기기가 직접 주고받아 **서버를 거치는 지연 없음** · 늦은 위치는 버리는 설정 가능', 'Firestore는 **쓰기 횟수마다 과금** — 위치까지 보내면 전송 횟수를 **초당 3번**으로 줄여야 함'],
            ['Firestore 보안 규칙', '조작된 결과 · 기록 차단', '저장 직전에 **Firebase 서버가 검사** · 앱을 고쳐도 규칙은 그대로 적용', 'Cloud Functions는 복잡한 검증이 가능하지만 **서버 코드 배포 · 유료 요금제** 필요'],
          ] },
        ],
      },
      {
        at: 'arch', title: '핵심 로직 — 매칭 · 결과 확정', label: '핵심 로직 1',
        cells: [
          { h: '랜덤 매칭 — 동시 입장 차단', type: 'flow', w: 1000, ht: 215,
            nodes: {
              find: [75, 60, 130, 58, '열린 방 검색\nFirestore'], q: [270, 60, 160, 96, '대기 중인\n방 있나?', 'ask'], tx: [480, 60, 170, 58, '입장 트랜잭션\n빈자리 다시 확인', 'ok'],
              q2: [690, 60, 160, 96, '아직\n비어 있나?', 'ask'], play: [905, 60, 150, 58, '대결 시작\n같은 시드로 맵 생성', 'ok'], host: [270, 180, 200, 50, '방 만들고 대기', 'no'], next: [690, 180, 170, 50, '다른 방 검색', 'no'],
            },
            edges: [['find', 'q'], ['q', 'tx', '예'], ['tx', 'q2'], ['q2', 'play', '예'], ['q', 'host', '아니오'], ['q2', 'next', '아니오'], ['host', 'find', '4초마다 재검색', { a: 'l', b: 'b' }]] },
          { h: '결과 확정 — 보안 규칙 검사', type: 'flow', w: 1000, ht: 195,
            nodes: {
              end: [85, 60, 150, 58, '승부 결정\n각자 높이 · 탈락 저장'], ask: [285, 60, 150, 58, '결과 저장 요청\n트랜잭션'], q: [500, 60, 190, 104, '두 사람 기록과\n맞는 결과인가?', 'ask'],
              ok: [735, 60, 160, 58, '한 번만 저장\n이후 수정 불가', 'ok'], both: [920, 60, 130, 58, '양쪽 화면\n같은 결과', 'ok'], no: [500, 168, 150, 46, '저장 거부', 'no'],
            },
            edges: [['end', 'ask'], ['ask', 'q'], ['q', 'ok', '예'], ['ok', 'both'], ['q', 'no', '아니오']] },
        ],
      },
      {
        at: 'arch', title: '핵심 로직 — 실시간 위치 전송', label: '핵심 로직 2', cols: '1fr 1fr',
        cells: [
          { h: '위치 전송', span: true, type: 'flow', w: 1000, ht: 185,
            nodes: {
              pos: [80, 60, 140, 58, '내 위치 · 속도\n보낸 시각 포함'], q: [285, 60, 170, 100, '직접\n연결됐나?', 'ask'], p2p: [505, 60, 170, 58, 'WebRTC 데이터 채널\n초당 30번', 'ok'],
              late: [715, 60, 160, 58, '늦은 패킷 버림\n보낸 시각 비교', 'ok'], draw: [915, 60, 150, 58, '상대 슬라임 표시\n두 위치 사이 보간'], fs: [505, 152, 170, 50, 'Firestore\n초당 3번', 'no'],
            },
            edges: [['pos', 'q'], ['q', 'p2p', '예'], ['p2p', 'late'], ['late', 'draw'], ['q', 'fs', '아니오', { a: 'b', b: 'l' }], ['fs', 'late', '', { a: 'r', b: 'b' }]] },
          { h: '1초당 위치 전송', type: 'bars', items: [['Firestore만', 3, '3번'], ['직접 연결 (적용)', 30, '30번', true]], note: '순서 보장 · 재전송을 꺼서 **늦은 패킷이 뒤를 막지 않음**' },
          { h: '1초당 Firestore 쓰기 (1인)', type: 'bars', items: [['Firestore만', 3, '3번'], ['직접 연결 (적용)', 1, '1번', true]], note: '직접 연결 중에는 **백업용 1번만** 저장 · 코드 설정값 기준' },
        ],
      },
    ],
    troubles: [
      {
        title: '상대 움직임이 뚝뚝 끊겨 보이는 문제',
        problem: '상대 슬라임이 **부드럽게 움직이게** 구현하려 했지만, 네트워크가 불안정하면 **위치가 튐**',
        cause: '정보가 올 때마다 **그 위치로 바로 맞춤** — 늦거나 몰려 오면 그대로 튐',
        solution: '상대를 **약 0.1초 늦게** 그리고, 받은 두 위치 사이를 **게임 물리로 보간** · 지연은 네트워크에 맞춰 자동 조절',
        result: '불안정한 와이파이 조건에서 10초당 튐 **29.4번 → 1.1번** (네트워크를 흉내 낸 측정)',
        img: 'trouble-1.svg',
      },
      {
        title: '두 사람의 용암 높이가 달라지는 문제',
        problem: '두 화면에서 **용암이 똑같이 차오르게** 구현하려 했지만, 한쪽만 **용암이 느리게** 올라옴',
        cause: '용암이 **게임 시간**으로 움직임 — 조준 중 슬로모션이 걸린 쪽만 느려짐',
        solution: '용암을 **실제 시간**으로 계산 · 속도는 **둘 중 더 높은 기록**처럼 양쪽이 아는 값만 사용',
        result: '한쪽이 조준 중이어도 **같은 속도**로 상승',
        img: 'trouble-2.svg',
      },
    ],
  },
  {
    id: 'breakthewaxworld',
    title: 'Break The Wax World',
    headline: '왁스로 뒤덮인 오브젝트를 **부수며 성장**하는 **도파민 클리커** 게임', // 프로젝트 한 줄 요약 (**굵게** 가능)
    tags: ['Unity', 'C#', 'Feel', 'Claude Code', 'Unity MCP'],
    github: 'https://github.com/jihwan0223/BreakTheWaxWorrld',
    // 게임 정보: [아이콘, 이름, 값] — 앞의 3개는 메인 페이지 카드에도 보임
    info: [
      ['game', '장르', '액티브 클리커 (2D 픽셀)'],
      ['user', '인원', '개인 (1명)'],
      ['screen', '플랫폼', 'PC · Steam 출시 예정'],
      ['calendar', '기간', '2026.08 ~ 2026.11'],
      ['clock', '플레이', '2시간 이상'],
      ['data', '커밋', '184개'],
    ],
    role: '**기획 · 프로그래밍 전체**',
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
    aiNote: 'Claude Code · Unity MCP · **AI 코드 리뷰**로 **오버플로 · 세이브 누락** 버그 수정',
    video: 'videos/breakthewaxworld.mp4',
    work: {
      title: '개발 내용',
      items: [
        ['hammer', '왁스 균열', '때린 자리에서 **3~5갈래** 금이 뻗음 — 이미지 없이 **때릴 때마다 다른 모양**'],
        ['coin', '파편 재화', '파편을 **커서로 줍거나 빗자루로 자동 수집** · 개수가 늘어도 **오브젝트 풀**로 유지'],
        ['data', '안전한 저장', '변경을 모아 **1초 뒤 한 번**, 구매는 **즉시** · **불러오기 전 덮어쓰기 차단**'],
      ],
    },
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
    pages: [
      planPage({
        target: '짧게 켜서 **부수는 맛**을 즐기는 클리커 유저',
        fun: '왁스가 **깨지는 손맛** · 달걀에서 지구까지 **점점 커지는 파괴 규모**',
        refs: [
          ['Space Rock Breaker', '재화로 노드를 찍어 강해지는 **업그레이드 트리 구조**', '우주 암석 대신 **왁스로 뒤덮인 물건** 부수기'],
        ],
        goals: [
          ['때리는 손맛', '왁스 깨기 숏폼의 재미를 게임으로', '때린 자리에서 뻗는 균열', '때릴 때마다 다른 모양'],
          ['모으는 재미', '부순 만큼 눈에 보이는 보상', '바닥에 쏟아지는 파편', '커서로 줍거나 빗자루로 자동 수집'],
          ['계속할 다음 목표', '더 크고 단단한 대상', '업그레이드 트리 · 보스 · 환생', '맵 5종을 차례로 해금'],
        ],
      }),
      {
        at: 'flow', title: '게임 구조', cols: '1fr 1.25fr',
        cells: [
          { h: '코어 루프', type: 'flow', w: 440, ht: 400,
            nodes: {
              a: [220, 45, 150, 62, '1  부수기\n왁스를 클릭', 'ok'], b: [350, 200, 150, 62, '2  파편 줍기\n조각 획득'], c: [220, 355, 150, 62, '3  업그레이드\n무기 · 노드'], d: [90, 200, 150, 62, '4  해금\n더 큰 오브젝트'],
            },
            edges: [['a', 'b', '', { a: 'r', b: 't', curve: true }], ['b', 'c', '', { a: 'b', b: 'r', curve: true }], ['c', 'd', '', { a: 'l', b: 'b', curve: true }], ['d', 'a', '', { a: 't', b: 'l', curve: true }]],
            note: '맵의 마지막 오브젝트가 **보스** — **30초** 안에 부수면 다음 맵, 실패해도 손실 없음',
          },
          { h: '재화', type: 'table', rows: [['', '얻는 법', '쓰는 곳'], ['조각', '파편 줍기 · 보스 처치', '해금 · 노드 · 무기'], ['결정', '파괴 시 5% · 보스 처치 3개', '편의 · 자동화 노드'], ['별조각', '환생', '영구 강화 트리']],
            extra: { h: '체감 난이도 (기획)', type: 'line', w: 560, ht: 190, x: [0.5, 25.5], y: [0, 1], xTicks: [5, 10, 15, 20, 25], xText: ['책상', '도로', '회사', '배', '지구'], yTicks: [], bands: ['맵 1', '맵 2', '맵 3', '맵 4', '맵 5'],
              series: [{ name: '', pts: [0.08, 0.12, 0.16, 0.2, 0.42, 0.24, 0.28, 0.31, 0.34, 0.55, 0.36, 0.4, 0.43, 0.47, 0.7, 0.48, 0.52, 0.55, 0.59, 0.8, 0.6, 0.65, 0.7, 0.75, 0.96].map((v, i) => [i + 1, v]), hot: true, dots: true }] },
            note: '보스에서 **급상승**, 새 맵에서 **다시 하락**' },
        ],
      },
      {
        at: 'work', title: 'AI 활용', label: 'AI 활용',
        cells: [
          { h: '작업 순서', type: 'flow', w: 1000, ht: 175,
            nodes: {
              ask: [100, 70, 160, 62, '요청\n기능 · 수정 (나)'], edit: [370, 70, 190, 62, '계획 · 코드 수정\nClaude Code', 'ok'],
              check: [640, 70, 200, 62, '컴파일 · 콘솔 오류 확인\nUnity MCP', 'ok'], play: [900, 70, 170, 62, '플레이 확인\n커밋 (나)'],
            },
            edges: [['ask', 'edit'], ['edit', 'check'], ['check', 'play', '오류 없음'], ['check', 'edit', '오류 시 재수정', { a: 'b', b: 'b', via: 140 }]] },
          { h: 'AI 코드 리뷰 버그 수정', type: 'table', rows: [
            ['버그', '수정'],
            ['맵 배율 곱셈 시 결정 개수 **int 오버플로**', '계산 위치 통합 · **long** 계산'],
            ['관문 연출 기록 **세이브 누락**', '연출 후 **저장 표시** 추가'],
            ['트리 닫을 때 **꺼진 노드에서 연출 실행 오류**', '닫을 때 연출 · 흔들림 **중지 · 원상 복구**'],
          ] },
        ],
        note: '커밋 186개 중 **55개 AI 공동 작성** · AI 오류 확인 · 리뷰 후 **직접 플레이로 최종 확인**',
      },
      {
        at: 'arch', title: '핵심 로직 — 파편 처리 · 무기 성장', label: '핵심 로직', cols: '1fr 1fr',
        cells: [
          { h: '파편 처리 — 재화 유지 · 오브젝트 수 제한', span: true, type: 'flow', w: 1000, ht: 175,
            nodes: {
              hit: [75, 50, 130, 58, '파괴\n보상 계산'], cap: [255, 50, 160, 58, '최대 50개로 제한\n값을 나눠 담음', 'ok'], q: [475, 50, 180, 92, '바닥에\n자리 있나?', 'ask'],
              pool: [695, 50, 160, 58, '풀에서 꺼내 배치\n기본 400개까지', 'ok'], pick: [910, 50, 150, 58, '줍기\n풀에 반납'], merge: [475, 150, 220, 44, '기존 파편에 값을 합침', 'no'],
            },
            edges: [['hit', 'cap'], ['cap', 'q'], ['q', 'pool', '예'], ['pool', 'pick'], ['q', 'merge', '아니오'], ['merge', 'pick', '', { a: 'r', b: 'b' }]],
          },
          { h: '한 번 부술 때 생기는 파편 수', type: 'line', w: 480, ht: 210, x: [0, 200], y: [0, 200], xTicks: [0, 50, 100, 150, 200], yTicks: [0, 50, 100, 150, 200], xName: '보상(조각)',
            series: [{ name: '제한 없음', pts: [[0, 0], [200, 200]] }, { name: '적용 (최대 50)', pts: [[0, 0], [50, 50], [200, 50]], hot: true }] },
          { h: '무기 공격력 — 다음 = 이전 × 2 + 4', type: 'bars', vertical: true, log: true, items: [['맨손', 1], ['프라이팬', 6], ['방망이', 16], ['표지판', 36], ['곡괭이', 76], ['다이너\n마이트', 156], ['작살', 316], ['닻', 636], ['미사일', 1276], ['블랙홀', 2556, '2556', true]], note: '막대 높이는 로그 눈금' },
        ],
      },
    ],
    troubles: [
      {
        title: '파편이 수천 개로 늘어 프레임이 떨어지는 문제',
        problem: '부술 때마다 **파편이 쏟아지는 재화**를 구현하려 했지만, 후반에 파편이 수천 개로 늘어 **프레임이 떨어짐**',
        cause: '조각마다 **생성 · 파괴**, 화면 **개수 상한 없음**',
        solution: '**Stack 오브젝트 풀** + 최대 50개에 **값을 나눠 담기** + 바닥 개수 상한',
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
  // 기술 스택: [분류, [[로고, 이름], ...], 세부사항]. 로고는 TECH_ICONS 이름
  skills: [
    ['엔진', [['unity', 'Unity 6']], ['UI Toolkit', 'uGUI', 'URP', 'Input System', 'ScriptableObject', 'Multiplayer Play Mode']],
    ['네트워크', [['photon', 'Photon']], ['Fusion', 'Voice', 'RPC · 상태 동기화']],
    ['서버', [['firebase', 'Firebase']], ['Auth', 'Firestore', 'Cloud Functions']],
    ['언어', [['csharp', 'C#']], ['API 연동', 'JSON']],
    ['AI', [['claude', 'Claude Code'], ['unity', 'Unity MCP']], []],
    ['툴', [['git', 'Git'], ['github', 'GitHub'], ['plastic', 'Plastic SCM'], ['vscode', 'VS Code'], ['notion', 'Notion']], []],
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
      { date: '2025', name: '루키 챌린저스 3기 — 출전', desc: '' },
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

// 아이콘 (ARCH_ICONS 이름)
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ARCH_ICONS[name]}</svg>`;

// 데이터 글의 **핵심어** → 강조 표시
const em = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// 이미지가 없으면 넣어야 할 경로를 적은 빈칸으로 바꿔 보여줌
function imgSlot(id, file, alt, cls = '') {
  const path = `images/${id}/${file}`;
  return `<div class="img-slot ${cls}" data-path="${path}">` +
    `<img src="${path}" alt="${alt}" onerror="this.remove()">` +
    `</div>`;
}

// 기술 스택 로고 (simple-icons CDN). C# · VS Code 로고는 13판에서 빠져서 12판 사용, 로고가 없는 것은 ARCH_ICONS 아이콘
const TECH_ICONS = {
  ...Object.fromEntries(['unity', 'photon', 'firebase', 'claude', 'git', 'github', 'notion'].map((n) => [n, `13.21.0/icons/${n}`])),
  csharp: '12.0.0/icons/csharp',
  vscode: '12.0.0/icons/visualstudiocode',
};
const techIcon = (n) => (TECH_ICONS[n] ? `<img class="tech-icon" src="https://cdn.jsdelivr.net/npm/simple-icons@${TECH_ICONS[n]}.svg" alt="">` : icon('layers'));

// 기술 스택 카드: 분류 → 로고 + 이름 → (선) → 세부사항
const skillCards = () => PROFILE.skills.map(([g, mains, subs]) => `
  <div class="skill-card">
    <h3>${g}</h3>
    <ul>${mains.map(([ic, t]) => `<li>${techIcon(ic)}${t}</li>`).join('')}</ul>
    ${subs.length ? `<p>${subs.map((t) => `<span>${t}</span>`).join('')}</p>` : ''}
  </div>`).join('');

const tagList = (tags) => `<div class="tags">${tags.map((t) => `<span>${t}</span>`).join('')}</div>`;

// ===== 아키텍처 그림 (SVG, 가로 1000 기준 좌표) =====
// zones: [x, y, 너비, 높이, 이름, 강조?]   nodes: id: [x, y, 아이콘, 이름, 설명, 직접 구현?]
// edges: [시작, 끝, 설명, { dash: 점선, both: 양방향, off: 나란한 두 줄일 때 간격, arc: 돌아가는 선의 높이(y) }]
// 아이콘은 Lucide (ISC 라이선스) 바탕
const ARCH_ICONS = {
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<rect width="12" height="20" x="6" y="2" rx="2"/><path d="M11 18h2"/>',
  flag: '<path d="M5 22V4a1 1 0 0 1 1-1h13l-3 5 3 5H5"/>',
  mic: '<rect width="6" height="12" x="9" y="2" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>',
  door: '<path d="M14 3h5v18h-5M3 12h11M10 8l4 4-4 4"/>',
  exit: '<path d="M10 3H5v18h5M21 12H9M17 8l4 4-4 4"/>',
  send: '<path d="m21 3-7 18-4-8-8-4zM21 3 10 13"/>',
  plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M3 21v-5h5"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  grid: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  sound: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/>',
  hammer: '<path d="m15 12-8.4 8.4a2 2 0 0 1-3-3L12 9M17.6 15 22 10.6M20 12.5 11 3.6l-3 .6 2.5 2.4v2.8l2 2h2.8l2.5 2.5z"/>',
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

function archSvg({ zones = [], nodes, edges, w = 1000, ht = 460 }) {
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

  return `<svg class="arch" viewBox="0 0 ${w} ${ht}" role="img" aria-label="아키텍처 그림">
    <defs><marker id="a-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker></defs>
    ${zones.map(([x, y, w, h, name, hot]) => `<g class="a-zone${hot ? ' hot' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/><text x="${x + 16}" y="${y + 26}">${name}</text></g>`).join('')}
    ${edges.map(line).join('')}
    ${Object.values(nodes).map(node).join('')}
  </svg>`;
}

// ===== 순서도 · 그래프 (SVG) =====
const vText = (x, y, lines, lh = 19) => lines.map((t, i) => `<text class="${i ? 'v-sub' : 'v-name'}" x="${x}" y="${y + (i - (lines.length - 1) / 2) * lh + 5}">${t}</text>`).join('');
const V_HEAD = '<defs><marker id="v-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker></defs>';
// 가로로 긴 그림(wide)은 좁은 화면에서 줄이지 않고 옆으로 밀어 봄
const vSvg = (w, ht, label, body) => `<svg class="vis${w >= 800 ? ' wide' : ''}" viewBox="0 0 ${w} ${ht}" role="img" aria-label="${label}">${V_HEAD}${body}</svg>`;

// 순서도. nodes: id: [가운데 x, y, 너비, 높이, '제목\n설명', 'ok' 강조 | 'no' 흐림 | 'ask' 마름모]
// edges: [시작, 끝, 설명, { a, b: 나가고 들어오는 면(l r t b), via: 돌아가는 선의 y, curve: 둥글게 }]
function flowSvg({ h, w, ht, nodes, edges }) {
  const side = ([x, y, nw, nh], s) => ({ l: [x - nw / 2 - 4, y], r: [x + nw / 2 + 4, y], t: [x, y - nh / 2 - 4], b: [x, y + nh / 2 + 4] })[s];
  const line = ([from, to, label, { a, b, via, curve } = {}]) => {
    const n = nodes[from], m = nodes[to], flat = Math.abs(n[1] - m[1]) < 20;
    a ??= flat ? (n[0] < m[0] ? 'r' : 'l') : (n[1] < m[1] ? 'b' : 't');
    b ??= flat ? (n[0] < m[0] ? 'l' : 'r') : (n[1] < m[1] ? 't' : 'b');
    const [x1, y1] = side(n, a), [x2, y2] = side(m, b);
    const corner = 'lr'.includes(a) ? [x2, y1] : [x1, y2];
    const d = via !== undefined ? `M${x1} ${y1}V${via}H${x2}V${y2}`
      : curve ? `M${x1} ${y1}Q${corner} ${x2} ${y2}`
      : x1 === x2 || y1 === y2 ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}L${corner}L${x2} ${y2}`;
    const vertical = x1 === x2 && via === undefined;
    const lx = (x1 + x2) / 2 + (vertical ? 8 : 0), ly = via !== undefined ? via + 4 : vertical ? (y1 + y2) / 2 + 5 : ('lr'.includes(a) ? y1 : y2) - 8;
    return `<path class="v-line" d="${d}" marker-end="url(#v-head)"/>` + (label ? `<text class="v-label${vertical ? ' left' : ''}" x="${lx}" y="${ly}">${label}</text>` : '');
  };
  const node = ([x, y, nw, nh, text, kind = '']) => `<g class="v-node ${kind}">${kind === 'ask'
    ? `<path d="M${x} ${y - nh / 2}L${x + nw / 2} ${y}L${x} ${y + nh / 2}L${x - nw / 2} ${y}Z"/>`
    : `<rect x="${x - nw / 2}" y="${y - nh / 2}" width="${nw}" height="${nh}" rx="10"/>`}${vText(x, y, text.split('\n'))}</g>`;
  return vSvg(w, ht, h, edges.map(line).join('') + Object.values(nodes).map(node).join(''));
}

// 꺾은선. x · y: [처음, 끝], series: [{ name, pts: [[x, y]], hot: 강조, dots: 점 표시 }], bands: 배경 구역 이름
function lineSvg({ h, w, ht, x, y, xTicks, xText, yTicks, xName, series, bands }) {
  const L = yTicks.length ? 34 : 8, R = series.some((r) => r.name) ? 92 : 14, T = bands ? 26 : 12, B = xName ? 44 : 26;
  const px = (v) => L + ((v - x[0]) / (x[1] - x[0])) * (w - L - R), py = (v) => ht - B - ((v - y[0]) / (y[1] - y[0])) * (ht - T - B);
  const bw = (w - L - R) / (bands || [1]).length;
  return vSvg(w, ht, h,
    (bands || []).map((t, i) => `<rect class="v-band" x="${L + bw * i}" y="${T}" width="${bw - 3}" height="${ht - T - B}"/><text class="v-sub" x="${L + bw * (i + 0.5)}" y="16">${t}</text>`).join('') +
    yTicks.map((v) => `<path class="v-grid" d="M${L} ${py(v)}H${w - R}"/><text class="v-tick end" x="${L - 8}" y="${py(v) + 4}">${v}</text>`).join('') +
    `<path class="v-axis" d="M${L} ${ht - B}H${w - R}"/>` +
    xTicks.map((v, i) => `<text class="v-tick" x="${px(v)}" y="${ht - B + 18}">${xText ? xText[i] : v}</text>`).join('') +
    (xName ? `<text class="v-tick" x="${(L + w - R) / 2}" y="${ht - 6}">${xName}</text>` : '') +
    series.map((r) => `<g class="v-series${r.hot ? ' hot' : ''}"><path d="M${r.pts.map((p) => `${px(p[0])} ${py(p[1])}`).join('L')}"/>` +
      (r.dots ? r.pts.map((p) => `<circle cx="${px(p[0])}" cy="${py(p[1])}" r="4"><title>${p[1]}</title></circle>`).join('') : '') +
      (r.name ? `<text class="v-end" x="${px(r.pts.at(-1)[0]) + 8}" y="${py(r.pts.at(-1)[1]) + 5}">${r.name}</text>` : '') + '</g>').join(''));
}

// 막대. items: [이름, 값, 표시 글, 강조], vertical: 세로 막대, log: 로그 눈금
function barsHtml({ items, vertical, log }) {
  const scale = (v) => (log ? Math.log10(v) + 0.25 : v);
  const max = Math.max(...items.map((i) => scale(i[1])));
  return `<ul class="v-bars${vertical ? ' vertical' : ''}">${items.map(([name, v, show, hot]) => `
    <li class="${hot ? 'hot' : ''}"><span>${name.replace('\n', '<br>')}</span><i style="--v: ${((scale(v) / max) * 100).toFixed(1)}%"></i><b>${show || v}</b></li>`).join('')}</ul>`;
}

const tableHtml = ({ rows, extra }) => `<table class="v-table">${rows.map((r, i) => `<tr>${r.map((c, j) => (i && j ? `<td>${em(c)}</td>` : `<th>${em(c)}</th>`)).join('')}</tr>`).join('')}</table>` +
  (extra ? `<h3>${extra.h}</h3>${VIS[extra.type](extra)}` : '');

const VIS = { flow: flowSvg, line: lineSvg, bars: barsHtml, table: tableHtml };

// ===== PDF식 페이지 (한 장에 블록 최대 3개) =====
// 구성: 소개 1장 + 프로젝트마다 [표지, 플레이 흐름, 개발 내용, 아키텍처, 핵심 로직, 트러블슈팅]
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
          ${PROFILE.history.map(([title, items]) => `
            <h2 class="pg-h">${title}</h2>
            ${items.map((a) => `<div class="pg-award${a.todo ? ' history-todo' : ''}"><p class="accent">${a.date}</p><p class="pg-award-name">${a.name}</p>${a.desc ? `<p class="dim">${a.desc}</p>` : ''}</div>`).join('')}`).join('')}
        </div>
      </div>`,
  }, {
    project: null,
    label: '기술 스택',
    body: `<h2 class="pg-h">기술 스택</h2><div class="skills">${skillCards()}</div>`,
  }, { project: null, label: '목차', body: '' }];

  // 그래프 · 순서도 페이지
  const pushPage = (g, project) => deck.push({
    project,
    label: project ? `${project.title} · ${g.label || g.title}` : g.label,
    body: `
      <h2 class="pg-h">${g.title}</h2>
      <div class="pg-vis" style="--cols: ${g.cols || '1fr'}">${g.cells.map((c) => `
        <section class="${c.span ? 'span' : ''}">
          ${c.h ? `<h3>${c.h}</h3>` : ''}
          ${VIS[c.type](c)}
          ${c.note ? `<p class="dim">${em(c.note)}</p>` : ''}
        </section>`).join('')}
      </div>
      ${g.note ? `<p class="pg-verdict">${icon('check')}<span>${em(g.note)}</span></p>` : ''}`,
  });

  for (const p of PROJECTS) {
    // pages: 그래프 · 순서도 페이지. at = 'start'(표지 뒤) | 'flow'(플레이 흐름 뒤) | 'work'(개발 내용 뒤) | 'arch'(아키텍처 뒤)
    const pushPages = (at) => (p.pages || []).filter((g) => g.at === at).forEach((g) => pushPage(g, p));

    deck.push({
      project: p,
      label: p.title,
      body: `
        <div class="pg-cover">
          ${p.video ? `<div class="pg-video">
            <video src="${p.video}" poster="images/${p.id}/thumb.png" controls muted playsinline preload="metadata"></video>
            <a href="${PROFILE.github}/fndfWebsite/blob/main/${p.video}" target="_blank" rel="noopener">${imgSlot(p.id, 'thumb.png', `${p.title} 시연 영상`)}<span>▶ 시연 영상 보기</span></a>
          </div>` : imgSlot(p.id, 'thumb.png', `${p.title} 대표 이미지`)}
          <div>
            ${p.award ? `<p class="pg-badge">★ ${p.award}</p>` : ''}
            <h1 class="pg-title">${p.title}</h1>
            <p class="pg-headline">${em(p.headline)}</p>
            ${tagList(p.tags)}
            <dl class="pg-info">${p.info.map(([ic, k, v]) => `<div>${icon(ic)}<dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
            <p class="pg-role"><b>맡은 일</b> ${em(p.role)}</p>
            ${p.aiNote ? `<p class="pg-role pg-ai-note">${techIcon('claude')}<b>AI 활용</b> ${em(p.aiNote)}</p>` : ''}
            ${p.github ? `<p class="pg-link"><a href="${p.github}" target="_blank" rel="noopener">${p.github.replace('https://', '')}</a></p>` : ''}
          </div>
        </div>`,
    });

    pushPages('start');

    if (p.flow) deck.push({
      project: p,
      label: `${p.title} · ${p.flowTitle || '플레이 흐름'}`,
      body: `
        <h2 class="pg-h">${p.flowTitle || '플레이 흐름'}</h2>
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

    pushPages('flow');

    // work: 한 장에 항목 카드, [아이콘, 제목, 설명].
    if (p.work) deck.push({
      project: p,
      label: `${p.title} · ${p.work.title}`,
      body: `
        <h2 class="pg-h">${p.work.title}</h2>
        <ul class="pg-work">${p.work.items.map(([ic, t, d]) => `<li>${icon(ic)}<div><b>${t}</b><p>${em(d)}</p></div></li>`).join('')}</ul>`,
    });

    pushPages('work');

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

    pushPages('arch');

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
  // 목차: 프로젝트 순서 = 목차 순서, 누르면 그 쪽으로 이동
  deck[2].body = `<h2 class="pg-h">목차</h2><ol class="pg-toc">${PROJECTS.map((p, i) => {
    const no = deck.findIndex((pg) => pg.project === p) + 1;
    return `<li><a href="#page-${no}"><span class="accent">${String(i + 1).padStart(2, '0')}</span><div><b>${p.title}</b><p>${p.info.slice(0, 3).map((r) => r[2]).join(' · ')}</p><p class="dim">${em(p.headline)}</p></div><em>p.${no}</em></a></li>`;
  }).join('')}</ol>`;
  return deck;
}

// filter: 특정 프로젝트만 보여줄 때 (페이지 번호는 전체 기준 유지)
function renderDeck(filter) {
  const deck = buildDeck();
  return deck.map((pg, i) => ({ pg, no: i + 1 }))
    .filter(({ pg }) => !filter || filter(pg))
    .map(({ pg, no }) => `
      <section class="page${pg.project?.portrait ? ' portrait' : ''}" id="page-${no}">
        <header class="pg-head"><span>${pg.label}</span><span>${String(no).padStart(2, '0')} / ${deck.length}</span></header>
        <div class="pg-body">${pg.body}</div>
      </section>`).join('');
}

// Cloudflare는 영상 구간 요청(Range)을 지원하지 않아 재생 바로 이동할 수 없음 → 영상을 통째로 받아 바꿔 끼움
async function makeSeekable({ target: v }) {
  if (v.tagName !== 'VIDEO' || v.dataset.full || (v.seekable.length && v.seekable.end(0) > 0)) return;
  v.dataset.full = '1';
  try {
    const res = await fetch(v.src);
    if (!res.ok) throw new Error(res.status);
    const url = URL.createObjectURL(await res.blob());
    const { currentTime, paused } = v;
    v.src = url;
    v.currentTime = currentTime;
    if (!paused) v.play();
  } catch { delete v.dataset.full; }
}
['play', 'pointerover'].forEach((e) => document.addEventListener(e, makeSeekable, true));
