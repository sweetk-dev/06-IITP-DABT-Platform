/** 자료마다 다른 열 이름을 사람이 읽는 말로 바꾼다. 여기에 없는 열은 원래 이름으로 보인다. */
const FIELD_NAMES: Record<string, string> = {
  // 공통
  name: '이름', title: '이름', summary: '소개', year: '연도', region: '지역', region_name: '지역', category: '분류', type: '유형',
  sido: '시도', sigun_name: '시군', sigun_nm: '시군', sgg_name: '시군구', sigungu_name: '시군구', gu_name: '구', emd_name: '읍면동', eupmyeondong_name: '읍면동',
  address: '주소', addr: '주소', addr_road: '도로명 주소', address_road: '도로명 주소', address_detail: '상세 주소', addr_jibun: '지번 주소',
  tel: '전화', phone_number: '전화', officeTel: '전화', homepage: '누리집', note: '참고', source_name: '출처', base_dt: '기준일', srcBaseDt: '기준일', checked_dt: '확인일',
  open_time: '개방 시간', open_time_detail: '개방 시간 상세', open_hours: '운영 시간', location: '장소', corp_name: '운영 법인', managing_org: '관리 기관', owner_type: '소유 구분',
  // 시설
  facility_type_name: '시설 종류', facl_name: '건물 이름', facl_type: '건물 종류', fclt_name: '시설 이름', support_type_name: '지원 종류', sub_type: '세부 종류', install_desc: '설치 위치',
  install_dt: '설치 시기', install_report_dt: '설치 신고일', estb_date: '준공일', remodeled_dt: '고친 시기', capacity_cnt: '정원', current_cnt: '현재 인원', staff_capacity_cnt: '직원 정원', staff_current_cnt: '현재 직원',
  elevator_yn: '승강기', toilet_yn: '화장실', dis_toilet_yn: '장애인 화장실', gen_toilet_yn: '일반 화장실', dis_parking_yn: '장애인 주차', parking_yn: '주차장', slope_yn: '경사로', dis_slope_yn: '경사로',
  entrance_ramp_yn: '출입구 경사로', entrance_door_yn: '출입문', approach_road_yn: '접근로', guide_facility_yn: '안내 시설', accessible_room_yn: '장애인 객실', eval_info: '갖춘 시설',
  subway_yn: '지하철', bus_stop_yn: '버스 정류장', wheelchair_rent_yn: '휠체어 대여', stroller_rent_yn: '유모차 대여', tactile_map_yn: '촉지도', audio_guide_yn: '음성 안내', nursing_room_yn: '수유실', info_center_yn: '안내소',
  // 화장실
  toilet_name: '화장실 이름', toilet_type: '종류', basis: '설치 근거', m_toilet_count: '남자 대변기', m_urinal_count: '남자 소변기', m_dis_toilet_count: '남자 장애인 대변기', m_dis_urinal_count: '남자 장애인 소변기',
  m_child_toilet_count: '남자 어린이 대변기', m_child_urinal_count: '남자 어린이 소변기', f_toilet_count: '여자 대변기', f_dis_toilet_count: '여자 장애인 대변기', f_child_toilet_count: '여자 어린이 대변기',
  waste_process_type: '처리 방식', safety_target_yn: '안전 관리 대상', emg_bell_yn: '비상벨', emg_bell_location: '비상벨 위치', cctv_yn: 'CCTV', diaper_table_yn: '기저귀 교환대', diaper_table_location: '기저귀 교환대 위치',
  // 지하철, 철도, 버스
  station_name: '역', stn_name: '역', line_name: '노선', node_type_name: '위치 종류', elevator_cnt: '승강기', escalator_cnt: '에스컬레이터', wheelchair_lift_cnt: '휠체어 리프트',
  route_name: '노선 번호', route_type_name: '버스 종류', admin_name: '관할', start_station_name: '기점', end_station_name: '종점', company_name: '운수 회사', company_tel: '전화', low_bus_yn: '저상버스',
  up_first_time: '기점 첫차', up_last_time: '기점 막차', down_first_time: '종점 첫차', down_last_time: '종점 막차',
  // 등록 장애인
  dis_type: '장애유형', tot_cnt: '전체', male_cnt: '남', female_cnt: '여', sev_cnt: '심한 장애', sev_male_cnt: '심한 장애, 남', sev_female_cnt: '심한 장애, 여',
  nsev_cnt: '심하지 않은 장애', nsev_male_cnt: '심하지 않은 장애, 남', nsev_female_cnt: '심하지 않은 장애, 여',
  // 고용
  disabilityType: '장애유형', severity: '장애 정도', ageGroup: '나이', count: '인원', trainOrg: '훈련센터', userCount: '이용자', employedCount: '취업자', orgName: '기관', workplaceCount: '사업체', workerCount: '근로자',
  disabledCount: '장애인 근로자', severeCount: '중증 장애인', empRate: '고용률', companyName: '회사', companyCount: '사업체', obligationCount: '의무고용 인원', severe2xCount: '장애인 수 (중증 2배수)', severe2xRate: '고용률 (중증 2배수)',
  fulfilledCount: '의무 이행 사업체', receiveDate: '접수일', businessType: '사업체 종류', regionalOffice: '담당 지사', applyDate: '신청일', recruitPeriod: '모집 기간', jobType: '직종', empType: '고용 형태',
  salaryType: '임금 형태', salaryAmount: '임금', hireType: '입사 형태', experience: '경력', education: '학력', major: '전공', license: '자격증', companyType: '기업 형태', office: '담당 지사', regDate: '등록일',
  facilityType: '시설 종류', workItem: '하는 일', courseType: '과정 종류', courseName: '과정', courseContent: '내용', method: '교육 방법', startDate: '시작일', endDate: '종료일', recruitCount: '모집 인원',
  applyStartDate: '신청 시작', applyEndDate: '신청 마감', applyMethod: '신청 방법', target: '대상', onlineType: '진행 방식', hours: '시간', applyCount: '신청 인원', completeCount: '수료 인원',
  branch: '담당 지사', ceo: '대표자', certDate: '인증일', businessItem: '업종', industry: '산업', amount: '지급액 (원)', paidPerson: '지급 인원', paidYearPerson: '지급 연인원', orgType: '기관 종류', total: '전체',
  // 발달장애인 지원 기관
  dayActivity: '주간활동', afterschool: '방과후활동', indivPlan: '개인별 지원계획', parentEdu: '부모 교육', familyRest: '가족 휴식', parentCounsel: '부모 상담', rightsRelief: '권리 구제', publicGuardian: '공공후견',
  childFamilySup: '아동 가족 지원', emergencyCare: '긴급돌봄', severeIntegratedCare: '최중증 통합돌봄',
  // 장애유형별 고용
  limbSevere: '지체, 중증', limbMild: '지체, 경증', brainSevere: '뇌병변, 중증', brainMild: '뇌병변, 경증', visionSevere: '시각, 중증', visionMild: '시각, 경증', hearingSevere: '청각, 중증', hearingMild: '청각, 경증',
  speechSevere: '언어, 중증', speechMild: '언어, 경증', intellectual: '지적', mentalSevere: '정신, 중증', mentalMild: '정신, 경증', autism: '자폐성', kidneySevere: '신장, 중증', kidneyMild: '신장, 경증',
  heartSevere: '심장, 중증', heartMild: '심장, 경증', lungSevere: '호흡기, 중증', lungMild: '호흡기, 경증', liverSevere: '간, 중증', liverMild: '간, 경증', faceSevere: '안면, 중증', faceMild: '안면, 경증',
  stomaSevere: '장루·요루, 중증', stomaMild: '장루·요루, 경증', epilepsySevere: '뇌전증, 중증', epilepsyMild: '뇌전증, 경증', veteran: '국가유공자'
};

/** 시스템이 쓰는 번호, 코드, 좌표와 관리용 시각 */
const HIDDEN_FIELD = /(^|_)(id|cd|code|wkt|json)$|_alloc$|^(latitude|longitude|zip_code|node_link_type|facility_type|support_type|basic_info|countText|seqNo|diagnosisNo|certNo|businessNo|low_bus_base_dt|createdAt|updatedAt|createdBy|updatedBy)$/;

export const isHiddenField = (key: string) => HIDDEN_FIELD.test(key);

export const getFieldName = (key: string) => FIELD_NAMES[key] ?? key;
