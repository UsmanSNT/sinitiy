// 고객센터 hujjatlari. Maxfiylik siyosati va foydalanish shartlari - shablon matn:
// ishga tushirishdan oldin yuridik tekshiruvdan o'tkazilib, haqiqiy operator ma'lumotlari bilan almashtirilishi kerak.
export type SupportDocKind = "faq" | "guide" | "privacy" | "terms" | "account-deletion";

export type DocSection = { heading?: string; body: string };

export const supportDocs: Record<SupportDocKind, { title: string; sections: DocSection[] }> = {
  faq: {
    title: "자주 묻는 질문",
    sections: [
      { heading: "회원가입은 꼭 해야 하나요?", body: "아니요. 공고와 소식은 가입 없이 볼 수 있습니다. 커뮤니티 글쓰기, 댓글, 좋아요, 문의하기는 로그인이 필요합니다." },
      { heading: "공고의 '신청하기'는 어떻게 하나요?", body: "공고 상세 화면의 '신청하기'를 누르면 신청 방법이 안내됩니다. 신청 페이지가 등록된 공고는 해당 페이지로 이동하고, 그렇지 않으면 안내된 방법이나 문의 전화로 신청합니다." },
      { heading: "기관 회원은 무엇이 다른가요?", body: "기관 회원은 공고와 배너 광고를 등록할 수 있습니다. 등록한 내용은 관리자 승인 후 게시됩니다." },
      { heading: "등록한 공고를 수정할 수 있나요?", body: "마이페이지 > 내 공고 관리에서 '수정'을 누르세요. 승인된 공고를 수정하면 다시 승인을 받아야 게시됩니다." },
      { heading: "공고가 반려되었어요.", body: "내 공고 관리(또는 광고 신청 관리)에서 반려 안내를 확인하고 내용을 수정하면 다시 심사를 받을 수 있습니다." },
      { heading: "부적절한 게시글을 발견했어요.", body: "게시글 상세 화면의 '신고하기'를 눌러 사유를 남겨주세요. 관리자가 확인 후 처리합니다." },
      { heading: "알림을 끄고 싶어요.", body: "마이페이지 > 알림 설정에서 알림 종류별로 켜고 끌 수 있습니다." },
    ],
  },
  guide: {
    title: "앱 이용 가이드",
    sections: [
      { heading: "1. 홈", body: "일자리·복지, 건강·의료, 커뮤니티, 파트너 정보로 바로 이동하고, 오늘의 알림에서 새 소식을 확인합니다. 오른쪽 위 종 모양 버튼에서 알림 전체를 볼 수 있습니다." },
      { heading: "2. 서비스", body: "일자리·복지, 건강·의료, 교육·문화, 생활편의, 커뮤니티, 파트너 정보를 한곳에서 찾습니다. 지역과 카테고리로 좁혀 보고, 검색으로 원하는 공고를 찾을 수 있습니다." },
      { heading: "3. 커뮤니티", body: "동네소식, 자유게시판, 취미생활에서 이웃과 소통합니다. 로그인 후 글쓰기(+)로 사진과 함께 글을 올리고, 댓글과 좋아요를 남길 수 있습니다." },
      { heading: "4. 마이페이지", body: "관심정보와 알림 설정, 내 활동(작성한 글·댓글·좋아요), 고객센터를 이용합니다. 기관 회원은 공고와 광고를 관리합니다." },
      { heading: "5. 도움이 필요할 때", body: "마이페이지 > 고객센터에서 자주 묻는 질문을 확인하거나 1:1 문의를 남겨주세요. 전화 문의도 가능합니다." },
    ],
  },
  privacy: {
    title: "개인정보 처리방침",
    sections: [
      { heading: "1. 수집하는 개인정보", body: "회원가입 시 이메일, 비밀번호(암호화 저장), 이름, 연락처를 수집합니다. 기관 회원은 사업자등록번호와 기관 정보를 추가로 수집합니다. 알림 수신 동의 시 기기 알림 토큰을 저장합니다." },
      { heading: "2. 이용 목적", body: "회원 식별과 로그인, 커뮤니티·공고 서비스 제공, 문의 응대, 공지 및 알림 발송, 부정 이용 방지에 이용합니다." },
      { heading: "3. 보유 및 이용 기간", body: "회원 탈퇴 시 지체 없이 파기합니다. 다만 관계 법령에서 보관을 요구하는 정보는 해당 기간 동안 보관합니다." },
      { heading: "4. 제3자 제공 및 위탁", body: "법령에 근거가 있는 경우를 제외하고 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 알림 발송을 위해 푸시 알림 서비스를 이용합니다." },
      { heading: "5. 이용자의 권리", body: "이용자는 언제든지 자신의 개인정보를 조회·수정하거나 삭제를 요청할 수 있으며, 고객센터 1:1 문의로 요청할 수 있습니다." },
    ],
  },
  terms: {
    title: "이용약관",
    sections: [
      { heading: "제1조 (목적)", body: "이 약관은 시니티(이하 '서비스')가 제공하는 시니어 정보·커뮤니티 서비스의 이용 조건과 절차, 이용자와 운영자의 권리·의무를 정함을 목적으로 합니다." },
      { heading: "제2조 (회원)", body: "회원은 개인 회원과 기관 회원으로 구분합니다. 회원은 정확한 정보를 제공해야 하며, 계정 관리의 책임은 회원에게 있습니다." },
      { heading: "제3조 (게시물)", body: "회원이 작성한 게시물의 책임은 작성자에게 있습니다. 타인의 권리를 침해하거나 법령·공공질서에 반하는 게시물은 신고 및 관리자 검토를 거쳐 숨김 또는 삭제될 수 있습니다." },
      { heading: "제4조 (기관 공고·광고)", body: "기관 회원이 등록한 공고와 광고는 관리자의 승인 후 게시되며, 내용이 사실과 다르거나 부적절한 경우 반려 또는 게시 중단될 수 있습니다." },
      { heading: "제5조 (이용 제한)", body: "운영을 방해하거나 약관을 위반한 회원은 이용이 정지될 수 있습니다." },
      { heading: "제6조 (약관의 변경)", body: "약관이 변경되는 경우 서비스 내 공지를 통해 안내합니다." },
    ],
  },
  "account-deletion": {
    title: "회원탈퇴 안내",
    sections: [
      { body: "시니티 앱과 웹에서 직접 회원탈퇴를 할 수 있습니다." },
      { heading: "1. 탈퇴 방법", body: "로그인 → 마이페이지 → 화면 맨 아래 '회원탈퇴' → '탈퇴하기'를 누르면 즉시 처리됩니다." },
      { heading: "2. 삭제되는 정보", body: "계정 정보(이메일, 비밀번호, 이름, 연락처), 기관 정보, 작성한 글·사진·댓글·좋아요, 등록한 공고와 광고, 1:1 문의, 신고 내역, 알림과 기기 알림 토큰이 삭제됩니다." },
      { heading: "3. 유의사항", body: "삭제된 정보는 복구할 수 없습니다. 관계 법령에서 보관을 요구하는 정보는 해당 기간 동안 보관합니다." },
    ],
  },
};

// Admin tahrirlaydigan oddiy matn: bo'limlar bo'sh qator bilan ajraladi, bo'limning birinchi qatori - sarlavha.
export function sectionsToText(sections: DocSection[]) {
  return sections.map((s) => (s.heading ? `${s.heading}\n${s.body}` : s.body)).join("\n\n");
}

export function textToSections(text: string): DocSection[] {
  return text
    .trim()
    .split(/\r?\n\s*\n/)
    .map((block) => {
      const [first, ...rest] = block.trim().split(/\r?\n/);
      return rest.length ? { heading: first, body: rest.join("\n") } : { body: first };
    });
}
